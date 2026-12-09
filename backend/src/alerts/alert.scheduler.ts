import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { SchedulerRegistry } from '@nestjs/schedule';
import { ConfigService } from '../config/config.service';
import { EffectiveCostService } from '../effective-cost/effective-cost.service';
import { AlertService, shouldTrigger } from './alert.service';

/**
 * Periodically evaluates active price alerts against the current effective
 * premium at each alert's size, flipping crossed ones to "triggered".
 *
 * Estimate calls are deduped per (symbol, notional) so many alerts on the same
 * pair cost one quote. Only runs when persistence is enabled; no-ops otherwise.
 *
 * NOTE: notification delivery (email) is not wired yet — a triggered alert is
 * persisted and logged. Sending is the next step (see AlertModule).
 */
@Injectable()
export class AlertScheduler implements OnModuleInit {
  private readonly logger = new Logger(AlertScheduler.name);

  constructor(
    private readonly config: ConfigService,
    private readonly alerts: AlertService,
    private readonly cost: EffectiveCostService,
    private readonly registry: SchedulerRegistry,
  ) {}

  onModuleInit(): void {
    if (!this.config.persistenceEnabled) return;
    const ms = Math.max(30, this.config.env.POLL_INTERVAL_SECONDS) * 1000;
    const interval = setInterval(() => void this.evaluate(), ms);
    this.registry.addInterval('price-alerts', interval);
    // First pass shortly after boot (once providers are warm).
    setTimeout(() => void this.evaluate(), 8000);
    this.logger.log(`Alert evaluator every ${ms / 1000}s`);
  }

  async evaluate(): Promise<void> {
    if (!this.alerts.enabled) return;
    const active = await this.alerts.findActive();
    if (active.length === 0) return;

    const effByPair = new Map<string, number>();
    let triggered = 0;

    for (const alert of active) {
      const pair = `${alert.symbol}:${alert.notionalUsd}`;
      let eff = effByPair.get(pair);
      if (eff === undefined) {
        try {
          const est = await this.cost.estimate(alert.symbol, alert.notionalUsd);
          // Can't evaluate an effective-premium alert without a reference.
          if (est.effectivePremiumPct == null) {
            this.logger.warn(
              `Alert eval skipped ${pair}: effective premium unavailable (no reference)`,
            );
            continue;
          }
          eff = est.effectivePremiumPct;
          effByPair.set(pair, eff);
        } catch (e) {
          this.logger.warn(
            `Alert eval skipped ${pair}: ${(e as Error).message}`,
          );
          continue;
        }
      }

      if (shouldTrigger(alert.direction, alert.thresholdPct, eff)) {
        await this.alerts.markTriggered(alert.token, eff);
        triggered++;
        this.logger.log(
          `Alert ${alert.token} (${alert.email}) triggered: ${alert.symbol} effective ${eff}% ${alert.direction} ${alert.thresholdPct}% — delivery not yet wired`,
        );
      } else {
        await this.alerts.recordObserved(alert.token, eff);
      }
    }

    if (triggered > 0) {
      this.logger.log(`${triggered} alert(s) triggered this pass`);
    }
  }
}

import {
  Body,
  Controller,
  Delete,
  Get,
  NotFoundException,
  Param,
  Post,
  Query,
  ServiceUnavailableException,
} from '@nestjs/common';
import { AlertService } from './alert.service';
import { ZodValidationPipe } from '../common/zod-validation.pipe';
import {
  AlertListQuerySchema,
  CreateAlertSchema,
  type AlertListQuery,
  type CreateAlert,
  type PriceAlert,
} from '../contract/schemas';

@Controller('alerts')
export class AlertController {
  constructor(private readonly alerts: AlertService) {}

  @Post()
  async create(
    @Body(new ZodValidationPipe(CreateAlertSchema)) body: CreateAlert,
  ): Promise<PriceAlert> {
    if (!this.alerts.enabled) {
      throw new ServiceUnavailableException(
        'Alerts are not available: persistence (DATABASE_URL) is not configured.',
      );
    }
    return this.alerts.create(body);
  }

  @Get()
  list(
    @Query(new ZodValidationPipe(AlertListQuerySchema)) query: AlertListQuery,
  ): Promise<PriceAlert[]> {
    return this.alerts.listByEmail(query.email);
  }

  @Get(':token')
  async get(@Param('token') token: string): Promise<PriceAlert> {
    const alert = await this.alerts.getByToken(token);
    if (!alert) throw new NotFoundException('Alert not found');
    return alert;
  }

  @Delete(':token')
  async cancel(
    @Param('token') token: string,
  ): Promise<{ token: string; status: 'canceled' }> {
    const ok = await this.alerts.cancel(token);
    if (!ok) throw new NotFoundException('Alert not found or already canceled');
    return { token, status: 'canceled' };
  }
}

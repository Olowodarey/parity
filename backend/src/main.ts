import { setDefaultResultOrder } from 'node:dns';
import { NestFactory } from '@nestjs/core';
import { Logger } from '@nestjs/common';
import type { Request, Response, NextFunction } from 'express';
import { AppModule } from './app.module';
import { ConfigService } from './config/config.service';

// Solana mainnet CAIP-2 id, advertised on every Action response.
const SOLANA_MAINNET = 'solana:5eykt4UsFv8P8NJdTREpY1vzqKqZKvdp';

/**
 * Solana Actions (Blinks) must be CORS-open to any origin and expose the Action
 * headers — unlike the rest of the API, which is locked to the frontend. Scope
 * this to /actions and /actions.json, before the restricted global CORS.
 */
function actionsCors(req: Request, res: Response, next: NextFunction) {
  if (req.path === '/actions.json' || req.path.startsWith('/actions/')) {
    res.header('Access-Control-Allow-Origin', '*');
    res.header('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
    res.header(
      'Access-Control-Allow-Headers',
      'Content-Type, Authorization, Content-Encoding, Accept-Encoding, X-Accept-Action-Version, X-Accept-Blockchain-Ids',
    );
    res.header(
      'Access-Control-Expose-Headers',
      'X-Action-Version, X-Blockchain-Ids',
    );
    res.header('X-Action-Version', '2.4');
    res.header('X-Blockchain-Ids', SOLANA_MAINNET);
    if (req.method === 'OPTIONS') {
      res.sendStatus(204);
      return;
    }
  }
  next();
}

// Prefer IPv4 for upstream calls. Node/undici otherwise tries IPv6 first, which
// black-holes on some networks and surfaces as `fetch failed` (ETIMEDOUT) even
// though curl (which falls back to IPv4) works against the same host.
setDefaultResultOrder('ipv4first');

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const config = app.get(ConfigService);

  // Blink/Action routes are open to all origins; must run before global CORS.
  app.use(actionsCors);

  app.enableCors({
    origin: config.corsOrigins,
    methods: ['GET', 'POST', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['content-type', 'accept'],
  });

  await app.listen(config.env.PORT);
  new Logger('Bootstrap').log(
    `parity-api listening on http://localhost:${config.env.PORT}`,
  );
}
void bootstrap();

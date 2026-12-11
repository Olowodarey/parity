import { setDefaultResultOrder } from 'node:dns';
import { NestFactory } from '@nestjs/core';
import { Logger } from '@nestjs/common';
import { AppModule } from './app.module';
import { ConfigService } from './config/config.service';

// Prefer IPv4 for upstream calls. Node/undici otherwise tries IPv6 first, which
// black-holes on some networks and surfaces as `fetch failed` (ETIMEDOUT) even
// though curl (which falls back to IPv4) works against the same host.
setDefaultResultOrder('ipv4first');

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const config = app.get(ConfigService);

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

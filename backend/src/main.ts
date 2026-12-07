import { NestFactory } from '@nestjs/core';
import { Logger } from '@nestjs/common';
import { AppModule } from './app.module';
import { ConfigService } from './config/config.service';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const config = app.get(ConfigService);

  app.enableCors({
    origin: config.corsOrigins,
    methods: ['GET'],
  });

  await app.listen(config.env.PORT);
  new Logger('Bootstrap').log(
    `parity-api listening on http://localhost:${config.env.PORT}`,
  );
}
void bootstrap();

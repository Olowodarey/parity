import { Module } from '@nestjs/common';
import { ProvidersModule } from '../providers/providers.module';
import { TokenService } from './token.service';
import { TokenController } from './token.controller';

@Module({
  imports: [ProvidersModule],
  controllers: [TokenController],
  providers: [TokenService],
})
export class TokenModule {}

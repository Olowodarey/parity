import { Controller, Get, Param } from '@nestjs/common';
import { TokenService } from './token.service';
import type { TokenIntel } from '../contract/schemas';

@Controller('token')
export class TokenController {
  constructor(private readonly token: TokenService) {}

  @Get(':mint')
  intel(@Param('mint') mint: string): Promise<TokenIntel> {
    return this.token.getIntel(mint);
  }
}

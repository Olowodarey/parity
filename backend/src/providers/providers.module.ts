import { Module } from '@nestjs/common';
import { CoinGeckoService } from './coingecko.service';
import { SolanaService } from './solana.service';
import { ReferenceService } from './reference.service';
import { IssuerService } from './issuer.service';
import { JupiterService } from './jupiter.service';

@Module({
  providers: [
    CoinGeckoService,
    SolanaService,
    ReferenceService,
    IssuerService,
    JupiterService,
  ],
  exports: [
    CoinGeckoService,
    SolanaService,
    ReferenceService,
    IssuerService,
    JupiterService,
  ],
})
export class ProvidersModule {}

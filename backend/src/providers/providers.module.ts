import { Module } from '@nestjs/common';
import { CoinGeckoService } from './coingecko.service';
import { SolanaService } from './solana.service';
import { ReferenceService } from './reference.service';
import { IssuerService } from './issuer.service';
import { JupiterService } from './jupiter.service';
import { AssetRegistryService } from '../assets/asset-registry.service';

@Module({
  providers: [
    CoinGeckoService,
    SolanaService,
    ReferenceService,
    IssuerService,
    JupiterService,
    AssetRegistryService,
  ],
  exports: [
    CoinGeckoService,
    SolanaService,
    ReferenceService,
    IssuerService,
    JupiterService,
    AssetRegistryService,
  ],
})
export class ProvidersModule {}

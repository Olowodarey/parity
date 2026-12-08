import { Injectable } from '@nestjs/common';

@Injectable()
export class AppService {
  getInfo() {
    return {
      service: 'parity-api',
      status: 'ok',
      endpoints: [
        'GET /market/assets',
        'GET /market/ticker',
        'GET /market/overview',
        'GET /premium/:symbol',
        'GET /historical/:symbol',
        'GET /effective-cost/estimate?symbol=&notional=',
        'GET /corporate-actions/:symbol',
        'GET /solana/asset/:mint',
        'GET /explanation/:symbol',
      ],
    };
  }
}

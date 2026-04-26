import { Controller, Sse, MessageEvent, Get } from '@nestjs/common';
import { Observable, map } from 'rxjs';
import { CryptoService } from './crypto.service';

@Controller('crypto')
export class CryptoController {
  constructor(private readonly cryptoService: CryptoService) {}

  @Sse('stream')
  streamPrices(): Observable<MessageEvent> {
    return this.cryptoService
      .getBitcoinPriceStream()
      .pipe(map((data) => ({ data })));
  }

  @Get('history')
  async getHistory() {
    return await this.cryptoService.getHistory();
  }
}

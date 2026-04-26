import { Injectable } from '@nestjs/common';
import { filter, interval, map, throttleTime } from 'rxjs';

@Injectable()
export class CryptoService {
  getBitcoinPriceStream() {
    return interval(100).pipe(
      map(() => 40000 + Math.random() * 1000), // TO DO: Call the External API to get Bitcoin price
      filter((price) => price > 40500),
      throttleTime(2000), // Lets a value pass then ignores source values for the next 2 seconds... (Throtling)
      map((price) => `Precio de Alerta: $${price.toFixed(2)}`),
    );
  }
}

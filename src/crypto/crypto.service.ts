import { Injectable, Logger } from '@nestjs/common';
import {
  Observable,
  map,
  filter,
  throttleTime,
  tap,
  share,
  Subject,
  bufferCount,
  distinctUntilChanged,
  retry,
  timer,
  catchError,
  EMPTY,
} from 'rxjs';
import { RawData, WebSocket } from 'ws';
import { BinanceResponseDto } from './dtos/binance.response.dto';
import { PriceDto } from './dtos/price.dto';
import { plainToInstance } from 'class-transformer';
import { InjectRepository } from '@nestjs/typeorm';
import { PriceEntity } from './entities/price.entity';
import { Repository } from 'typeorm';

@Injectable()
export class CryptoService {
  private logger = new Logger(CryptoService.name);

  private readonly dbQueue$ = new Subject<PriceDto>();

  constructor(
    @InjectRepository(PriceEntity)
    private priceRepository: Repository<PriceEntity>,
  ) {
    this.dbQueue$
      .pipe(
        bufferCount(10),
        // eslint-disable-next-line @typescript-eslint/no-misused-promises
        tap(async (batch) => {
          await this.priceRepository.save(batch);
          this.logger.debug(
            `💾 Inserción masiva de ${batch.length} registros completada.`,
          );
        }),
      )
      .subscribe();
  }

  private readonly BINANCE_WS_URL =
    'wss://stream.binance.com:9443/ws/btcusdt@trade';

  private readonly priceStream$ = new Observable<PriceDto>((subscriber) => {
    this.logger.log('Conectando con el WebSocket de Binance...');
    const socket = new WebSocket(this.BINANCE_WS_URL);

    socket.on('open', () =>
      this.logger.debug('✅ Conexión establecida con Binance'),
    );

    socket.on('message', (data: RawData) => {
      const parsed = JSON.parse(data.toString()) as BinanceResponseDto;
      const price = plainToInstance(PriceDto, {
        price: parseFloat(parsed.p),
        description: parsed.s,
        createdTimestamp: parsed.T,
      });
      subscriber.next(price);
    });

    socket.on('error', (err) => {
      this.logger.error('❌ Error en el Socket:', err);
      subscriber.error(err);
    });

    socket.on('close', () => {
      this.logger.warn('⚠️ Socket de Binance cerrado');
      subscriber.complete();
    });

    return () => {
      this.logger.log('🧹 Limpiando recursos: Cerrando conexión...');
      socket.close();
    };
  }).pipe(
    retry({
      delay: (error) => {
        this.logger.error(error);
        this.logger.warn('🔄 Conexión perdida. Reintentando en 5 segundos...');
        return timer(5000);
      },
    }),
    distinctUntilChanged(
      (prev, current) => prev.price.toFixed(5) !== current.price.toFixed(5),
    ),
    filter((priceDto) => priceDto.price > 100),
    throttleTime(1000), // Throtling one price per second
    tap({
      // eslint-disable-next-line @typescript-eslint/no-misused-promises
      next: (priceDto) => {
        this.logger.verbose(`📤 Emitiendo hacia el cliente: ${priceDto.price}`);
        // try {
        //   await this.priceRepository.save({
        //     description: priceDto.description,
        //     price: priceDto.price,
        //     createdTimestamp: priceDto.createdTimestamp,
        //   });
        //   this.logger.debug(`💾 Guardado en MySQL: ${priceDto.price}`);
        // } catch (err) {
        //   this.logger.error('❌ Error al persistir en MySQL', err);
        // }
      },
      error: (err) => this.logger.error(`🔥 Fallo en el pipeline: ${err}`),
      complete: () => this.logger.log('🏁 Flujo completado'),
    }),
    tap((priceDto) => this.dbQueue$.next(priceDto)), // Enviar precio al subject para persistencia en bd
    map((dto) => dto.toJsonString()),
    share(),
    catchError((err) => {
      this.logger.error('💥 Error crítico en el pipeline:', err);
      // Retornamos EMPTY para que el flujo se complete silenciosamente 
      // en lugar de romper la aplicación.
      return EMPTY;
    }),
  );

  getBitcoinPriceStream(): Observable<string> {
    return this.priceStream$;
  }

  async getHistory(): Promise<PriceEntity[]> {
    this.logger.log('Consultando histórico de precios...');
    return await this.priceRepository.find({
      order: { id: 'DESC' },
      take: 50,
    });
  }
}

import { Controller, Get, Param } from '@nestjs/common';
import { FraudService } from './fraud.service';
import { Observable } from 'rxjs';

@Controller('fraud')
export class FraudController {
  constructor(private readonly fraudService: FraudService) {}

  // Condición de carrera
  /**
   * Escenario: ¿Cómo evitarías que una respuesta tardía de un servicio externo afecte la experiencia del usuario?
   * Descripción: Se consultan dos motores de fraude
   * Paralelismo: No espero a uno para llamar al otro.
   * Operador race: Implemento una estrategia de "First One Wins".
   * Cancelación: RxJS es eficiente; al usar race, en cuanto el ganador emite, el Observable perdedor es "desuscrito" (unsubscribed), lo que libera recursos y evita procesar datos que ya no necesitamos. */
  @Get('check/:id')
  verify(@Param('id') id: string): Observable<string> {
    return this.fraudService.checkTransaction(id);
  }
}

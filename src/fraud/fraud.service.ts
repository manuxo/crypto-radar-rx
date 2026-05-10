import { Injectable } from '@nestjs/common';
import { map, Observable, race, tap, timer } from 'rxjs';

@Injectable()
export class FraudService {
  checkTransaction(transactionId: string): Observable<string> {
    // Simulamos Motor A: tarda entre 100ms y 1000ms
    const motorA$ = timer(Math.random() * 900 + 100).pipe(
      map(() => `Motor A: Transacción ${transactionId} - LIMPIA`),
      tap(() => console.log('Motor A llegó primero 🏎️'))
    );

    // Simulamos Motor B: tarda entre 100ms y 1000ms
    const motorB$ = timer(Math.random() * 900 + 100).pipe(
      map(() => `Motor B: Transacción ${transactionId} - SEGURA`),
      tap(() => console.log('Motor B llegó primero 🏎️'))
    );

    // RACE: El primero que emita "gana" y RxJS cancela automáticamente la otra suscripción
    return race(motorA$, motorB$);
  }
}

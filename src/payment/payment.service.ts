import { BadRequestException, Injectable } from '@nestjs/common';
import { delay, finalize, Observable, of, tap, throwError } from 'rxjs';

@Injectable()
export class PaymentService {
  // TO DO: En un contexto más real con muchos servidores, se usaría
  // un servicio de caché como Redis con un TTL para que el bloqueo sea global
  // este es un caso de Pessimistic Locking
  private activeLocks = new Set<string>();

  processPayment(paymentId: string, amount: number): Observable<any> {
    // 1. VERIFICAR SI YA HAY UNA CARRERA EN CURSO
    if (this.activeLocks.has(paymentId)) {
      return throwError(
        () => new BadRequestException('Pago en proceso. ¡No envíe duplicados!'),
      );
    }

    // 2. ACTIVAR EL LOCK
    this.activeLocks.add(paymentId);
    console.log(`🔒 Bloqueando paymentId: ${paymentId}`);

    return of({
      success: true,
      amount,
      transactionId: 'TX-' + Math.random(),
    }).pipe(
      delay(5000), // Simulamos que el banco tarda 2 segundos
      tap(() => console.log(`✅ Pago ${paymentId} completado con éxito.`)),
      // 3. LIBERAR EL LOCK (Pase lo que pase: éxito o error)
      finalize(() => {
        this.activeLocks.delete(paymentId);
        console.log(`🔓 Liberando lock: ${paymentId}`);
      }),
    );
  }
}

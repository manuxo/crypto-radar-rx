import { Injectable, ConflictException } from '@nestjs/common';

@Injectable()
export class WalletService {
  /**
   * El Optimistic Locking (Bloqueo Optimista) es una técnica para manejar conflictos de concurrencia en la base de datos
   * sin necesidad de bloquear las filas (lo que sería un bloqueo pesimista).
   * se utiliza un atributo versión para saber que valor leiste originalmente
   * esto debe aplicarse para escenarios donde el rendimiento es prioridad y los conflictos
   * son poco probables, como actualizar el perfil de un usuario
   */
  private database = { id: 1, saldo: 100, version: 1 };

  async updateBalance(amount: number) {
    // 1. LEER: Obtenemos el estado actual y la versión
    const recordAtStart = { ...this.database };
    console.log(
      `Leído: Saldo ${recordAtStart.saldo}, Version ${recordAtStart.version}`,
    );

    // 2. PROCESAR: Calculamos el nuevo valor
    const nuevoSaldo: number = await new Promise((resolve) => {
      setTimeout(() => {
        const saldo = recordAtStart.saldo + amount;
        resolve(saldo);
      }, 1000);
    });

    // SIMULACIÓN DE RACE CONDITION:
    // Imagina que justo aquí, otra transacción entra y cambia la version a 2.

    // 3. ESCRIBIR (con validación de versión)
    if (this.database.version !== recordAtStart.version) {
      // Si la versión cambió, alguien ganó la carrera
      throw new ConflictException(
        'Error de concurrencia: El saldo fue modificado por otro proceso.',
      );
    }

    // Si coinciden, actualizamos e incrementamos versión
    this.database.saldo = nuevoSaldo;
    this.database.version++;

    return { message: 'Pago exitoso', nuevoSaldo: this.database.saldo };
  }
}

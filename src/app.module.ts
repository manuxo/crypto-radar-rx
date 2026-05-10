import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { CryptoModule } from './crypto/crypto.module';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PriceEntity } from './crypto/entities/price.entity';
import { FraudModule } from './fraud/fraud.module';
import { PaymentModule } from './payment/payment.module';
import { WalletModule } from './wallet/wallet.module';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'mysql',
      host: 'localhost',
      port: 3306,
      username: 'root',
      password: 'root',
      database: 'crypto_db',
      entities: [PriceEntity],
      synchronize: true, // ¡Solo para desarrollo! Crea las tablas automáticamente
    }),
    CryptoModule,
    FraudModule,
    PaymentModule,
    WalletModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}

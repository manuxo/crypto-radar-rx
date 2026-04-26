import { Module } from '@nestjs/common';
import { CryptoService } from './crypto.service';
import { CryptoController } from './crypto.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PriceEntity } from './entities/price.entity';

@Module({
  imports: [TypeOrmModule.forFeature([PriceEntity])],
  controllers: [CryptoController],
  providers: [CryptoService],
})
export class CryptoModule {}

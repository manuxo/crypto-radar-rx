import { Body, Controller, Post } from '@nestjs/common';
import { WalletService } from './wallet.service';

@Controller('wallet')
export class WalletController {
  constructor(private readonly walletService: WalletService) {}

  @Post()
  updateBalance(@Body() payload: { amount: number }): any {
    return this.walletService.updateBalance(payload.amount);
  }
}

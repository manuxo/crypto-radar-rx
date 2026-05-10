import { Body, Controller, Post } from '@nestjs/common';
import { PaymentService } from './payment.service';
import { Observable } from 'rxjs';

@Controller('payment')
export class PaymentController {
  constructor(private readonly paymentService: PaymentService) {}

  @Post()
  postPayment(
    @Body() payload: { paymentId: string; amount: number },
  ): Observable<any> {
    return this.paymentService.processPayment(
      payload.paymentId,
      payload.amount,
    );
  }
}

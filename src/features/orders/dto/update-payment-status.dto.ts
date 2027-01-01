import { IsEnum } from 'class-validator';
import { PaymentStatus } from './order.types';

export class UpdatePaymentStatusDto {
  @IsEnum(PaymentStatus)
  status: PaymentStatus;
}

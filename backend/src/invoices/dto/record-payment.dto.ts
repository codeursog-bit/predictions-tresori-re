// ============================================================================
// 3. DTO PAYMENT - src/invoices/dto/record-payment.dto.ts
// ============================================================================

import { IsNumber, IsString, IsOptional, Min } from 'class-validator';

export class RecordPaymentDto {
  @IsNumber()
  @Min(0.01)
  amount: number;

  @IsString()
  @IsOptional()
  method?: string;

  @IsString()
  @IsOptional()
  reference?: string;
}
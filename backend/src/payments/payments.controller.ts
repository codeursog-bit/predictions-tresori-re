import { Controller, Get } from '@nestjs/common';
import { PaymentsService } from './payments.service';

@Controller('payments')
export class PaymentsController {
  constructor(private readonly paymentsService: PaymentsService) {}

  private readonly PLACEHOLDER_COMPANY_ID = 'b47ca6ba-75ac-40c8-ad47-1f92de33a920';

  @Get()
  async findAll() {
    return this.paymentsService.findAll(this.PLACEHOLDER_COMPANY_ID);
  }
}
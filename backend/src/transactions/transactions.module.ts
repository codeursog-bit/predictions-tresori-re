// ============================================================================
// backend/src/transactions/transactions.module.ts
// ============================================================================

import { Module } from '@nestjs/common';
import { TransactionsService } from './transactions.service';
import { TransactionsController } from './transactions.controller';
import { PrismaModule } from '../prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  controllers: [TransactionsController],
  providers: [TransactionsService],
  // Exportez le service si d'autres modules (comme Dashboard) en ont besoin
  exports: [TransactionsService], 
})
export class TransactionsModule {}
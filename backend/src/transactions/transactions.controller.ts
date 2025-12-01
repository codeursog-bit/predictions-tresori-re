// ============================================================================
// backend/src/transactions/transactions.controller.ts
// Correction pour le TS4053 : Importation explicite du type Transaction
// ============================================================================

import { Controller, Get, UseGuards, Query, ParseIntPipe } from '@nestjs/common';
import { TransactionsService } from './transactions.service';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { AuthGuard } from '@nestjs/passport';

// 💡 C'EST LA LIGNE CRUCIALE : On importe le type 'Transaction' explicitement
// depuis le fichier d'interface (que tu dois avoir créé)
import { Transaction } from './transaction.interface'; 

@ApiTags('transactions')
@ApiBearerAuth()
@UseGuards(AuthGuard('jwt')) // Protège toutes les routes du contrôleur
@Controller('transactions') // La route finale sera /api/transactions
export class TransactionsController {
  constructor(private readonly transactionsService: TransactionsService) {}

  // Route: GET /api/transactions?companyId=1
  @Get()
  // 💡 DEUXIÈME CHANGEMENT CRUCIAL : On ajoute le type de retour explicite
  async findAll(@Query('companyId', ParseIntPipe) companyId: number): Promise<Transaction[]> {
    // Le front-end a besoin de cette route pour les KPIs
    return this.transactionsService.findAll(companyId);
  }
}
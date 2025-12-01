import { Module } from '@nestjs/common';
import { ProductsService } from './products.service';
import { ProductsController } from './products.controller';
import { PrismaService } from '../prisma/prisma.service'; // Assurez-vous d'importer PrismaService si nécessaire

@Module({
  controllers: [ProductsController],
  providers: [ProductsService, PrismaService], // Ajout de PrismaService ici
  exports: [ProductsService], // Pour utilisation dans les modules Factures/Transactions
})
export class ProductsModule {}
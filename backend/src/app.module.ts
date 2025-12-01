import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { CompaniesModule } from './companies/companies.module';
import { PredictionsModule } from './predictions/predictions.module';
import { DashboardModule } from './dashboard/dashboard.module';
import { TransactionsModule } from './transactions/transactions.module';

// ⭐ NOUVEAU : Import des modules Clients et Produits
import { CustomersModule } from './customers/customers.module';
import { ProductsModule } from './products/products.module';
import { InvoicesModule } from './invoices/invoices.module'; // ⭐ AJOUTÉ ICI
import { PaymentsModule } from './payments/payments.module'; // ⭐ AJOUTER

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    PrismaModule,
    AuthModule,
    CompaniesModule,
    PredictionsModule,
    DashboardModule,
    TransactionsModule,

    // ⭐ AJOUT : Les deux modules essentiels
    CustomersModule,
    ProductsModule,
    
    // ⭐ LE MODULE DES FACTURES QUI LIE LE SERVICE ET LE CONTRÔLEUR
    InvoicesModule, // Le nouveau module est enregistré ici !
        PaymentsModule, // ⭐ AJOUTER
  ],
})
export class AppModule {}
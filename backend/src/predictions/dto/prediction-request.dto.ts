// // backend/src/predictions/dto/prediction-request.dto.ts

// import { IsNumber, IsArray, IsOptional, ValidateNested, Min, Max } from 'class-validator';
// import { Type } from 'class-transformer';
// import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

// export class HistoricalDataDto {
//   @ApiProperty({ example: '2024-11-15', description: 'Date au format YYYY-MM-DD' })
//   date: string;

//   @ApiProperty({ example: 500000, description: 'Montant du flux (positif = entrée, négatif = sortie)' })
//   @IsNumber()
//   amount: number;

//   @ApiPropertyOptional({ example: 'sale', description: 'Type de transaction' })
//   @IsOptional()
//   type?: string;

//   @ApiPropertyOptional({ example: 'Vente boutique', description: 'Description' })
//   @IsOptional()
//   description?: string;
// }

// export class UnpaidInvoiceDto {
//   @ApiProperty({ example: 'INV-001' })
//   invoice_id: string;

//   @ApiProperty({ example: 'Restaurant Le Baobab' })
//   client_name: string;

//   @ApiProperty({ example: 800000 })
//   @IsNumber()
//   amount: number;

//   @ApiProperty({ example: '2024-11-25' })
//   due_date: string;

//   @ApiPropertyOptional({ example: 0 })
//   @IsOptional()
//   @IsNumber()
//   days_overdue?: number;

//   @ApiPropertyOptional({ example: 0.85, description: 'Probabilité de paiement (0-1)' })
//   @IsOptional()
//   @IsNumber()
//   @Min(0)
//   @Max(1)
//   probability?: number;

//   @ApiPropertyOptional()
//   @IsOptional()
//   description?: string;
// }

// export class UpcomingPaymentDto {
//   @ApiProperty({ example: 'PAY-001' })
//   payment_id: string;

//   @ApiProperty({ example: 'Fournisseur Général SARL' })
//   supplier_name: string;

//   @ApiProperty({ example: 950000 })
//   @IsNumber()
//   amount: number;

//   @ApiProperty({ example: '2024-11-27' })
//   due_date: string;

//   @ApiPropertyOptional({ example: 'inventory' })
//   @IsOptional()
//   category?: string;

//   @ApiPropertyOptional({ example: true })
//   @IsOptional()
//   is_flexible?: boolean;

//   @ApiPropertyOptional()
//   @IsOptional()
//   description?: string;
// }

// export class PredictionRequestDto {
//   @ApiProperty({ 
//     type: [HistoricalDataDto],
//     description: 'Historique des flux de trésorerie (min 14 jours)'
//   })
//   @IsArray()
//   @ValidateNested({ each: true })
//   @Type(() => HistoricalDataDto)
//   historical_data: HistoricalDataDto[];

//   @ApiProperty({ 
//     example: 2500000,
//     description: 'Solde bancaire actuel en GNF'
//   })
//   @IsNumber()
//   current_balance: number;

//   @ApiPropertyOptional({ 
//     example: 30,
//     description: 'Nombre de jours à prédire (défaut: 30)'
//   })
//   @IsOptional()
//   @IsNumber()
//   @Min(7)
//   @Max(90)
//   prediction_days?: number;

//   @ApiPropertyOptional({ 
//     type: [UnpaidInvoiceDto],
//     description: 'Factures impayées'
//   })
//   @IsOptional()
//   @IsArray()
//   @ValidateNested({ each: true })
//   @Type(() => UnpaidInvoiceDto)
//   unpaid_invoices?: UnpaidInvoiceDto[];

//   @ApiPropertyOptional({ 
//     type: [UpcomingPaymentDto],
//     description: 'Paiements à venir'
//   })
//   @IsOptional()
//   @IsArray()
//   @ValidateNested({ each: true })
//   @Type(() => UpcomingPaymentDto)
//   upcoming_payments?: UpcomingPaymentDto[];
// }



// // backend/src/predictions/dto/prediction-request.dto.ts

// import {
//   IsArray,
//   IsBoolean,
//   IsNumber,
//   IsObject,
//   IsOptional,
//   IsString,
//   Min,
//   ValidateNested,
// } from 'class-validator';
// import { Type } from 'class-transformer';

// // ====================================================================
// // DTO : Données Historiques
// // ====================================================================

// export class HistoricalDataDto {
//   @IsString()
//   date: string; // Format: "YYYY-MM-DD"

//   @IsNumber()
//   amount: number;

//   @IsOptional()
//   @IsString()
//   type?: string; // 'inflow' | 'outflow'

//   @IsOptional()
//   @IsString()
//   description?: string;
// }

// // ====================================================================
// // DTO : Facture Impayée
// // ====================================================================

// export class UnpaidInvoiceDto {
//   @IsString()
//   id: string;  // ✅ CORRIGÉ (était invoice_id)

//   @IsString()
//   clientId: string;

//   @IsString()
//   client_name: string;

//   @IsNumber()
//   amount: number;

//   @IsString()
//   due_date: string;

//   @IsOptional()
//   @IsNumber()
//   days_overdue?: number;

//   @IsOptional()
//   @IsNumber()
//   probability?: number;

//   @IsOptional()
//   @IsString()
//   description?: string;
// }

// // ====================================================================
// // DTO : Paiement À Venir
// // ====================================================================

// export class UpcomingPaymentDto {
//   @IsString()
//   id: string;  // ✅ CORRIGÉ (était payment_id)

//   @IsString()
//   supplier_name: string;

//   @IsNumber()
//   amount: number;

//   @IsString()
//   date: string;  // ✅ CORRIGÉ (était due_date)

//   @IsOptional()
//   @IsString()
//   category?: string;

//   @IsOptional()
//   @IsBoolean()
//   is_flexible?: boolean;

//   @IsOptional()
//   @IsString()
//   description?: string;
// }

// // ====================================================================
// // DTO PRINCIPAL : Requête de Prédiction
// // ====================================================================

// export class PredictionRequestDto {
//   @IsArray()
//   @ValidateNested({ each: true })
//   @Type(() => HistoricalDataDto)
//   historical_data: HistoricalDataDto[];

//   @IsNumber()
//   @Min(0)
//   current_balance: number;

//   @IsOptional()
//   @IsNumber()
//   @Min(1)
//   prediction_days?: number;

//   @IsOptional()
//   @IsString()
//   country?: string;  // ✅ AJOUTÉ

//   @IsOptional()
//   @IsArray()
//   @ValidateNested({ each: true })
//   @Type(() => UnpaidInvoiceDto)
//   unpaid_invoices?: UnpaidInvoiceDto[];

//   @IsOptional()
//   @IsArray()
//   @ValidateNested({ each: true })
//   @Type(() => UpcomingPaymentDto)
//   upcoming_payments?: UpcomingPaymentDto[];

//   @IsOptional()
//   @IsObject()
//   customer_stats?: Record<string, any>;  // ✅ AJOUTÉ
// }







// backend/src/predictions/dto/prediction-request.dto.ts

import { IsNumber, IsArray, IsOptional, ValidateNested, Min, Max, IsString, IsObject } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class HistoricalDataDto {
  @ApiProperty({ example: '2024-11-15', description: 'Date au format YYYY-MM-DD' })
  @IsString()
  date: string;

  @ApiProperty({ example: 500000, description: 'Montant du flux (positif = entrée, négatif = sortie)' })
  @IsNumber()
  amount: number;

  @ApiPropertyOptional({ example: 'sale', description: 'Type de transaction' })
  @IsOptional()
  @IsString()
  type?: string;

  @ApiPropertyOptional({ example: 'Vente boutique', description: 'Description' })
  @IsOptional()
  @IsString()
  description?: string;
}

export class UnpaidInvoiceDto {
  @ApiProperty({ example: 'INV-001' })
  @IsString()
  id: string;

  @ApiPropertyOptional({ example: 'client-123' })
  @IsOptional()
  @IsString()
  clientId?: string;

  @ApiProperty({ example: 'Restaurant Le Baobab' })
  @IsString()
  client_name: string;

  @ApiProperty({ example: 800000 })
  @IsNumber()
  amount: number;

  @ApiProperty({ example: '2024-11-25' })
  @IsString()
  due_date: string;

  @ApiPropertyOptional({ example: 0 })
  @IsOptional()
  @IsNumber()
  days_overdue?: number;

  @ApiPropertyOptional({ example: 0.85, description: 'Probabilité de paiement (0-1)' })
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(1)
  probability?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  description?: string;
}

export class UpcomingPaymentDto {
  @ApiProperty({ example: 'PAY-001' })
  @IsString()
  id: string;

  @ApiProperty({ example: 'Fournisseur Général SARL' })
  @IsString()
  supplier_name: string;

  @ApiProperty({ example: 950000 })
  @IsNumber()
  amount: number;

  @ApiProperty({ example: '2024-11-27' })
  @IsString()
  date: string;

  @ApiPropertyOptional({ example: 'inventory' })
  @IsOptional()
  @IsString()
  category?: string;

  @ApiPropertyOptional({ example: true })
  @IsOptional()
  is_flexible?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  description?: string;
}

export class ClientStatsDto {
  @ApiPropertyOptional({ example: 7 })
  @IsOptional()
  @IsNumber()
  averageDelayDays?: number;

  @ApiPropertyOptional({ example: 0.85 })
  @IsOptional()
  @IsNumber()
  reliabilityScore?: number;

  @ApiPropertyOptional({ example: 15 })
  @IsOptional()
  @IsNumber()
  totalInvoices?: number;

  @ApiPropertyOptional({ example: 12 })
  @IsOptional()
  @IsNumber()
  paidOnTime?: number;
}

export class PredictionRequestDto {
  @ApiProperty({ 
    type: [HistoricalDataDto],
    description: 'Historique des flux de trésorerie (min 14 jours)'
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => HistoricalDataDto)
  historical_data: HistoricalDataDto[];

  @ApiProperty({ 
    example: 2500000,
    description: 'Solde bancaire actuel en GNF'
  })
  @IsNumber()
  current_balance: number;

  @ApiPropertyOptional({ 
    example: 30,
    description: 'Nombre de jours à prédire (défaut: 30)'
  })
  @IsOptional()
  @IsNumber()
  @Min(7)
  @Max(90)
  prediction_days?: number;

  @ApiPropertyOptional({ 
    example: 'CI',
    description: 'Code pays (CI, GN, etc.)'
  })
  @IsOptional()
  @IsString()
  country?: string;

  @ApiPropertyOptional({ 
    type: [UnpaidInvoiceDto],
    description: 'Factures impayées'
  })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => UnpaidInvoiceDto)
  unpaid_invoices?: UnpaidInvoiceDto[];

  @ApiPropertyOptional({ 
    type: [UpcomingPaymentDto],
    description: 'Paiements à venir'
  })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => UpcomingPaymentDto)
  upcoming_payments?: UpcomingPaymentDto[];

  @ApiPropertyOptional({ 
    description: 'Statistiques clients (map clientId -> stats)',
    example: {
      'client-123': {
        averageDelayDays: 7,
        reliabilityScore: 0.85,
        totalInvoices: 15,
        paidOnTime: 12
      }
    }
  })
  @IsOptional()
  @IsObject()
  customer_stats?: Record<string, ClientStatsDto>;
}
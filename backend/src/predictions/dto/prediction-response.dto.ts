// // backend/src/predictions/dto/prediction-response.dto.ts

// import { ApiProperty } from '@nestjs/swagger';

// export class PredictionDayDto {
//   @ApiProperty({ example: '2024-11-21' })
//   date: string;

//   @ApiProperty({ example: 180000, description: 'Flux prédit pour ce jour' })
//   predicted_flow: number;

//   @ApiProperty({ example: 2680000, description: 'Solde cumulé prévu' })
//   cumulative_balance: number;

//   @ApiProperty({ example: 2500000, description: 'Borne inférieure (pessimiste)' })
//   balance_lower: number;

//   @ApiProperty({ example: 2850000, description: 'Borne supérieure (optimiste)' })
//   balance_upper: number;

//   @ApiProperty({ example: 1, description: 'Nombre de jours à partir de maintenant' })
//   days_from_now: number;
// }

// export class AlertDto {
//   @ApiProperty({ example: 'critical', enum: ['critical', 'warning', 'info'] })
//   severity: 'critical' | 'warning' | 'info';

//   @ApiProperty({ example: '🔴' })
//   icon: string;

//   @ApiProperty({ example: 1 })
//   priority: number;

//   @ApiProperty({ example: '2024-11-25' })
//   date: string;

//   @ApiProperty({ example: 4 })
//   days_until: number;

//   @ApiProperty({ example: -350000 })
//   balance: number;

//   @ApiProperty({ example: 'DÉFICIT de 350,000 GNF prévu le 25/11/2024' })
//   message: string;

//   @ApiProperty({ example: true })
//   action_required: boolean;
// }

// export class RecommendationDto {
//   @ApiProperty({ example: 1 })
//   priority: number;

//   @ApiProperty({ example: 'collection', enum: ['collection', 'negotiation', 'financing', 'positive'] })
//   type: string;

//   @ApiProperty({ example: '📞' })
//   icon: string;

//   @ApiProperty({ example: 'URGENT : Relancer vos clients' })
//   title: string;

//   @ApiProperty({ example: 'Contactez IMMÉDIATEMENT vos 3 plus gros clients...' })
//   description: string;

//   @ApiProperty({ example: "Permet d'éviter le déficit de 350,000 GNF" })
//   impact: string;

//   @ApiProperty({ 
//     example: ['Appeler Client A - 800,000 GNF', 'Appeler Client B - 1,200,000 GNF'],
//     type: [String]
//   })
//   actions: string[];
// }

// export class TrendDto {
//   @ApiProperty({ example: 'negative', enum: ['positive', 'negative', 'neutral'] })
//   trend: 'positive' | 'negative' | 'neutral';

//   @ApiProperty({ example: '📉' })
//   icon: string;

//   @ApiProperty({ example: 'Tendance négative : vigilance requise' })
//   message: string;

//   @ApiProperty({ example: -50000, description: 'Variation quotidienne moyenne' })
//   daily_change: number;
// }

// export class PaymentPatternsDto {
//   @ApiProperty({ example: 7, description: 'Retard moyen en jours' })
//   average_delay: number;

//   @ApiProperty({ example: 75, description: 'Taux de paiement à temps (%)' })
//   on_time_rate: number;

//   @ApiProperty({ example: 15, description: 'Nombre total de paiements entrants' })
//   total_inflows: number;
// }

// export class ModelInfoDto {
//   @ApiProperty({ example: 30 })
//   training_days: number;

//   @ApiProperty({ example: 15 })
//   prediction_days: number;

//   @ApiProperty({ example: 80, description: 'Niveau de confiance (%)' })
//   confidence_level: number;
// }

// export class PredictionResponseDto {
//   @ApiProperty({ example: true })
//   success: boolean;

//   @ApiProperty({ example: '2024-11-20T23:48:32.617235' })
//   timestamp: string;

//   @ApiProperty({ example: 2500000 })
//   current_balance: number;

//   @ApiProperty({ type: [PredictionDayDto] })
//   predictions: PredictionDayDto[];

//   @ApiProperty({ type: [AlertDto] })
//   alerts: AlertDto[];

//   @ApiProperty({ type: [RecommendationDto] })
//   recommendations: RecommendationDto[];

//   @ApiProperty({ type: TrendDto })
//   trend: TrendDto;

//   @ApiProperty({ type: PaymentPatternsDto })
//   payment_patterns: PaymentPatternsDto;

//   @ApiProperty({ type: ModelInfoDto })
//   model_info: ModelInfoDto;
// }

// export class PredictionErrorDto {
//   @ApiProperty({ example: false })
//   success: boolean;

//   @ApiProperty({ example: 'Minimum 14 jours requis' })
//   error: string;

//   @ApiProperty({ example: 'ValueError' })
//   error_type: string;

//   @ApiProperty({ example: '2024-11-20T23:48:32.617235' })
//   timestamp: string;
// }

// backend/src/predictions/dto/prediction-response.dto.ts

// ====================================================================
// DTO : Événement Prévu (Facture ou Paiement)
// ====================================================================

// export class PredictionEventDto {
//   type: string; // 'invoice' | 'payment' | 'other'
//   description: string;
//   amount: number;
//   probability: number;
// }

// // ====================================================================
// // DTO : Prédiction d'un Jour
// // ====================================================================

// export class PredictionDayDto {
//   date: string; // Format: "YYYY-MM-DD"

//   balance_mean: number;  // ✅ AJOUTÉ
//   balance_upper: number;
//   balance_lower: number;

//   net_flow: number;
//   inflows: number;
//   outflows: number;

//   events: PredictionEventDto[];
// }

// // ====================================================================
// // DTO : Alerte
// // ====================================================================

// export class AlertDto {
//   severity: string; // 'INFO' | 'WARNING' | 'CRITICAL'
//   date: string;
//   days_until: number;
//   balance: number;
//   message: string;
//   title: string;
//   type: string;
// }

// // ====================================================================
// // DTO : Recommandation
// // ====================================================================

// export class RecommendationDto {
//   priority: number;
//   category: string;
//   title: string;
//   description: string;
//   estimated_impact: number;
//   actionable_items?: string[];
// }

// // ====================================================================
// // DTO : Tendance
// // ====================================================================

// export class TrendDto {
//   trend: string; // 'positive' | 'negative' | 'neutral'
//   average_daily_balance: number;
//   volatility: string; // 'low' | 'medium' | 'high'
// }

// // ====================================================================
// // DTO PRINCIPAL : Réponse de Prédiction
// // ====================================================================

// export class PredictionResponseDto {
//   success: boolean;

//   predictions: PredictionDayDto[];
//   alerts: AlertDto[];
//   recommendations: RecommendationDto[];
//   trend: TrendDto;

//   meta?: {  // ✅ AJOUTÉ
//     events_used: number;
//     model_version: string;
//   };
// }

// // ====================================================================
// // DTO : Erreur
// // ====================================================================

// export class PredictionErrorDto {
//   success: false;
//   error: string;
//   error_type: string;
//   details?: any;
// }






// backend/src/predictions/dto/prediction-response.dto.ts

import { ApiProperty } from '@nestjs/swagger';

export class PredictionDayDto {
  @ApiProperty({ example: '2024-11-21' })
  date: string;

  @ApiProperty({ example: 180000, description: 'Flux prédit pour ce jour' })
  predicted_flow: number;

  @ApiProperty({ example: 2680000, description: 'Solde cumulé prévu' })
  cumulative_balance: number;

  @ApiProperty({ example: 2680000, description: 'Solde moyen prédit' })
  balance_mean: number;

  @ApiProperty({ example: 2500000, description: 'Borne inférieure (pessimiste)' })
  balance_lower: number;

  @ApiProperty({ example: 2850000, description: 'Borne supérieure (optimiste)' })
  balance_upper: number;

  @ApiProperty({ example: 1, description: 'Nombre de jours à partir de maintenant' })
  days_from_now: number;
}

export class AlertDto {
  @ApiProperty({ example: 'critical', enum: ['critical', 'warning', 'info'] })
  severity: 'critical' | 'warning' | 'info';

  @ApiProperty({ example: '🔴' })
  icon: string;

  @ApiProperty({ example: 1 })
  priority: number;

  @ApiProperty({ example: '2024-11-25' })
  date: string;

  @ApiProperty({ example: 4 })
  days_until: number;

  @ApiProperty({ example: -350000 })
  balance: number;

  @ApiProperty({ example: 'DÉFICIT de 350,000 GNF prévu le 25/11/2024' })
  message: string;

  @ApiProperty({ example: true })
  action_required: boolean;
}

export class RecommendationDto {
  @ApiProperty({ example: 1 })
  priority: number;

  @ApiProperty({ example: 'collection', enum: ['collection', 'negotiation', 'financing', 'positive'] })
  type: string;

  @ApiProperty({ example: '📞' })
  icon: string;

  @ApiProperty({ example: 'URGENT : Relancer vos clients' })
  title: string;

  @ApiProperty({ example: 'Contactez IMMÉDIATEMENT vos 3 plus gros clients...' })
  description: string;

  @ApiProperty({ example: "Permet d'éviter le déficit de 350,000 GNF" })
  impact: string;

  @ApiProperty({ 
    example: ['Appeler Client A - 800,000 GNF', 'Appeler Client B - 1,200,000 GNF'],
    type: [String]
  })
  actions: string[];
}

export class TrendDto {
  @ApiProperty({ example: 'negative', enum: ['positive', 'negative', 'neutral'] })
  trend: 'positive' | 'negative' | 'neutral';

  @ApiProperty({ example: '📉' })
  icon: string;

  @ApiProperty({ example: 'Tendance négative : vigilance requise' })
  message: string;

  @ApiProperty({ example: -50000, description: 'Variation quotidienne moyenne' })
  daily_change: number;
}

export class PaymentPatternsDto {
  @ApiProperty({ example: 7, description: 'Retard moyen en jours' })
  average_delay: number;

  @ApiProperty({ example: 75, description: 'Taux de paiement à temps (%)' })
  on_time_rate: number;

  @ApiProperty({ example: 15, description: 'Nombre total de paiements entrants' })
  total_inflows: number;
}

export class ModelInfoDto {
  @ApiProperty({ example: 30 })
  training_days: number;

  @ApiProperty({ example: 15 })
  prediction_days: number;

  @ApiProperty({ example: 80, description: 'Niveau de confiance (%)' })
  confidence_level: number;
}

export class MetaDto {
  @ApiProperty({ example: 45, description: 'Nombre d\'événements utilisés' })
  events_used: number;

  @ApiProperty({ example: '2.0', description: 'Version du modèle' })
  model_version: string;

  @ApiProperty({ example: 'prophet', description: 'Algorithme utilisé' })
  algorithm?: string;
}

export class PredictionResponseDto {
  @ApiProperty({ example: true })
  success: boolean;

  @ApiProperty({ example: '2024-11-20T23:48:32.617235' })
  timestamp: string;

  @ApiProperty({ example: 2500000 })
  current_balance: number;

  @ApiProperty({ type: [PredictionDayDto] })
  predictions: PredictionDayDto[];

  @ApiProperty({ type: [AlertDto] })
  alerts: AlertDto[];

  @ApiProperty({ type: [RecommendationDto] })
  recommendations: RecommendationDto[];

  @ApiProperty({ type: TrendDto })
  trend: TrendDto;

  @ApiProperty({ type: PaymentPatternsDto })
  payment_patterns: PaymentPatternsDto;

  @ApiProperty({ type: ModelInfoDto })
  model_info: ModelInfoDto;

  @ApiProperty({ type: MetaDto })
  meta: MetaDto;
}

export class PredictionErrorDto {
  @ApiProperty({ example: false })
  success: boolean;

  @ApiProperty({ example: 'Minimum 14 jours requis' })
  error: string;

  @ApiProperty({ example: 'ValueError' })
  error_type: string;

  @ApiProperty({ example: '2024-11-20T23:48:32.617235' })
  timestamp: string;
}
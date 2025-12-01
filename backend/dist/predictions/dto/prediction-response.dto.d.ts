export declare class PredictionDayDto {
    date: string;
    predicted_flow: number;
    cumulative_balance: number;
    balance_mean: number;
    balance_lower: number;
    balance_upper: number;
    days_from_now: number;
}
export declare class AlertDto {
    severity: 'critical' | 'warning' | 'info';
    icon: string;
    priority: number;
    date: string;
    days_until: number;
    balance: number;
    message: string;
    action_required: boolean;
}
export declare class RecommendationDto {
    priority: number;
    type: string;
    icon: string;
    title: string;
    description: string;
    impact: string;
    actions: string[];
}
export declare class TrendDto {
    trend: 'positive' | 'negative' | 'neutral';
    icon: string;
    message: string;
    daily_change: number;
}
export declare class PaymentPatternsDto {
    average_delay: number;
    on_time_rate: number;
    total_inflows: number;
}
export declare class ModelInfoDto {
    training_days: number;
    prediction_days: number;
    confidence_level: number;
}
export declare class MetaDto {
    events_used: number;
    model_version: string;
    algorithm?: string;
}
export declare class PredictionResponseDto {
    success: boolean;
    timestamp: string;
    current_balance: number;
    predictions: PredictionDayDto[];
    alerts: AlertDto[];
    recommendations: RecommendationDto[];
    trend: TrendDto;
    payment_patterns: PaymentPatternsDto;
    model_info: ModelInfoDto;
    meta: MetaDto;
}
export declare class PredictionErrorDto {
    success: boolean;
    error: string;
    error_type: string;
    timestamp: string;
}

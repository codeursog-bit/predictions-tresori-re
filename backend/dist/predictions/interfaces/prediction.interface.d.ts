export interface IHistoricalData {
    date: string;
    amount: number;
    type?: string;
    description?: string;
}
export interface IUnpaidInvoice {
    invoice_id: string;
    client_name: string;
    amount: number;
    due_date: string;
    days_overdue?: number;
    probability?: number;
    description?: string;
}
export interface IUpcomingPayment {
    payment_id: string;
    supplier_name: string;
    amount: number;
    due_date: string;
    category?: string;
    is_flexible?: boolean;
    description?: string;
}
export interface IPredictionDay {
    date: string;
    predicted_flow: number;
    cumulative_balance: number;
    balance_lower: number;
    balance_upper: number;
    days_from_now: number;
}
export interface IAlert {
    severity: 'critical' | 'warning' | 'info';
    icon: string;
    priority: number;
    date: string;
    days_until: number;
    balance: number;
    message: string;
    action_required: boolean;
}
export interface IRecommendation {
    priority: number;
    type: 'collection' | 'negotiation' | 'financing' | 'positive';
    icon: string;
    title: string;
    description: string;
    impact: string;
    actions: string[];
}
export interface ITrend {
    trend: 'positive' | 'negative' | 'neutral';
    icon: string;
    message: string;
    daily_change: number;
}
export interface IPaymentPatterns {
    average_delay: number;
    on_time_rate: number;
    total_inflows: number;
}
export interface IModelInfo {
    training_days: number;
    prediction_days: number;
    confidence_level: number;
}
export interface IPredictionResult {
    success: boolean;
    timestamp: string;
    current_balance: number;
    predictions: IPredictionDay[];
    alerts: IAlert[];
    recommendations: IRecommendation[];
    trend: ITrend;
    payment_patterns: IPaymentPatterns;
    model_info: IModelInfo;
}
export interface IPredictionError {
    success: false;
    error: string;
    error_type: string;
    timestamp: string;
}
export type PredictionResponse = IPredictionResult | IPredictionError;

export declare class HistoricalDataDto {
    date: string;
    amount: number;
    type?: string;
    description?: string;
}
export declare class UnpaidInvoiceDto {
    id: string;
    clientId?: string;
    client_name: string;
    amount: number;
    due_date: string;
    days_overdue?: number;
    probability?: number;
    description?: string;
}
export declare class UpcomingPaymentDto {
    id: string;
    supplier_name: string;
    amount: number;
    date: string;
    category?: string;
    is_flexible?: boolean;
    description?: string;
}
export declare class ClientStatsDto {
    averageDelayDays?: number;
    reliabilityScore?: number;
    totalInvoices?: number;
    paidOnTime?: number;
}
export declare class PredictionRequestDto {
    historical_data: HistoricalDataDto[];
    current_balance: number;
    prediction_days?: number;
    country?: string;
    unpaid_invoices?: UnpaidInvoiceDto[];
    upcoming_payments?: UpcomingPaymentDto[];
    customer_stats?: Record<string, ClientStatsDto>;
}

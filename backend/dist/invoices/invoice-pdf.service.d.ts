export declare class InvoicePdfService {
    generate(invoice: any): Promise<{
        success: boolean;
        data: {
            header: {
                logo: any;
                companyName: any;
                companyAddress: any;
                companyPhone: any;
                companyEmail: any;
            };
            invoice: {
                number: any;
                issueDate: any;
                dueDate: any;
                status: any;
                paymentTerms: string;
            };
            customer: {
                name: any;
                email: any;
                phone: any;
                address: any;
            };
            items: any;
            totals: {
                subtotalHT: any;
                discountTotal: any;
                taxTotal: any;
                totalTTC: any;
                amountPaid: any;
                amountDue: any;
            };
            payments: any;
            footer: {
                description: any;
                notes: any;
                terms: any;
            };
            metadata: {
                currency: any;
                isPaid: any;
                generatedAt: string;
            };
        };
        message: string;
    }>;
    private formatInvoiceForPdf;
}

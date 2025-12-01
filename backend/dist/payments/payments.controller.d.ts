import { PaymentsService } from './payments.service';
export declare class PaymentsController {
    private readonly paymentsService;
    constructor(paymentsService: PaymentsService);
    private readonly PLACEHOLDER_COMPANY_ID;
    findAll(): Promise<{
        id: string;
        companyId: string;
        createdAt: Date;
        updatedAt: Date;
        description: string | null;
        amount: number;
        category: string | null;
        dueDate: Date;
        paidDate: Date | null;
        isPaid: boolean;
        paymentNumber: string;
        supplierName: string;
        isFlexible: boolean;
    }[]>;
}

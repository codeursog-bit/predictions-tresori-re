import { TransactionsService } from './transactions.service';
import { Transaction } from './transaction.interface';
export declare class TransactionsController {
    private readonly transactionsService;
    constructor(transactionsService: TransactionsService);
    findAll(companyId: number): Promise<Transaction[]>;
}

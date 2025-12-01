"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var PredictionsService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.PredictionsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const child_process_1 = require("child_process");
const path = __importStar(require("path"));
const fs = __importStar(require("fs"));
let PredictionsService = PredictionsService_1 = class PredictionsService {
    constructor(prisma) {
        this.prisma = prisma;
        this.logger = new common_1.Logger(PredictionsService_1.name);
        this.pythonScriptPath = path.join(process.cwd(), 'python', 'predict.py');
        const isWindows = process.platform === 'win32';
        const venvPath = path.join(process.cwd(), 'python', 'venv');
        const pythonBinary = isWindows ? 'python.exe' : 'python';
        const venvBinaryFolder = isWindows ? 'Scripts' : 'bin';
        const determinedPythonPath = path.join(venvPath, venvBinaryFolder, pythonBinary);
        if (!fs.existsSync(this.pythonScriptPath)) {
            this.logger.error(`❌ Script Python introuvable : ${this.pythonScriptPath}`);
        }
        else {
            this.logger.log(`✅ Script Python trouvé : ${this.pythonScriptPath}`);
        }
        if (!fs.existsSync(determinedPythonPath)) {
            this.logger.error(`❌ Python venv introuvable : ${determinedPythonPath}`);
            throw new Error('Python venv introuvable. Assurez-vous que le venv est créé et que les modules sont installés.');
        }
        this.pythonExecutable = determinedPythonPath;
        this.logger.log(`🐍 Exécutable Python sélectionné : ${this.pythonExecutable}`);
    }
    async generatePrediction(data) {
        try {
            this.logger.log('🔮 Génération de prédiction demandée');
            const countHistory = data.historical_data?.length || 0;
            this.logger.debug(`📊 Données reçues: ${countHistory} jours d'historique, Solde: ${data.current_balance}`);
            if (countHistory < 14) {
                throw new common_1.BadRequestException('Minimum 14 jours d\'historique requis pour la prédiction');
            }
            const inputJson = JSON.stringify({
                historical_data: data.historical_data,
                current_balance: data.current_balance,
                prediction_days: data.prediction_days ?? 30,
                country: data.country ?? 'CI',
                unpaid_invoices: data.unpaid_invoices ?? [],
                upcoming_payments: data.upcoming_payments ?? [],
                customer_stats: data.customer_stats ?? {},
            });
            const result = await this.executePythonScript(inputJson);
            if (!result.success) {
                const errorResult = result;
                this.logger.error(`❌ Erreur logique renvoyée par Python : ${errorResult.error}`);
                return errorResult;
            }
            this.logger.log('✅ Prédiction générée avec succès par Python');
            return result;
        }
        catch (error) {
            this.logger.error(`❌ Erreur lors de la génération : ${error.message}`, error.stack);
            if (error instanceof common_1.BadRequestException || error instanceof common_1.InternalServerErrorException) {
                throw error;
            }
            throw new common_1.InternalServerErrorException(`Erreur interne du moteur de prédiction : ${error.message}`);
        }
    }
    executePythonScript(inputJson) {
        return new Promise((resolve, reject) => {
            this.logger.debug(`🚀 Lancement de : ${this.pythonExecutable} ${this.pythonScriptPath}`);
            const pythonProcess = (0, child_process_1.spawn)(this.pythonExecutable, [this.pythonScriptPath]);
            let stdoutData = '';
            let stderrData = '';
            pythonProcess.stdout.on('data', (data) => stdoutData += data.toString());
            pythonProcess.stderr.on('data', (data) => {
                const chunk = data.toString();
                stderrData += chunk;
                if (chunk.includes('✅') || chunk.includes('INFO')) {
                    this.logger.debug(`[Python Log] ${chunk.trim()}`);
                }
            });
            pythonProcess.on('close', (code) => {
                if (code !== 0) {
                    this.logger.error(`❌ Le script Python a planté (Code ${code})`);
                    reject(new Error(`Script Python failed (Code ${code}). Logs: ${stderrData.substring(0, 1000)}`));
                    return;
                }
                try {
                    const result = this.parsePythonOutput(stdoutData);
                    resolve(result);
                }
                catch (error) {
                    this.logger.error(`❌ Impossible de lire la réponse JSON de Python.`);
                    this.logger.debug(`Contenu reçu (Raw Output) : ${stdoutData.substring(0, 500)}...`);
                    reject(new common_1.InternalServerErrorException(`Réponse Python invalide : ${error.message}`));
                }
            });
            pythonProcess.on('error', (error) => {
                this.logger.error(`❌ Erreur système (spawn) : ${error.message}`);
                reject(new common_1.InternalServerErrorException(`Impossible de démarrer Python. Vérifiez l'installation.`));
            });
            pythonProcess.stdin.write(inputJson);
            pythonProcess.stdin.end();
        });
    }
    parsePythonOutput(stdout) {
        const firstBraceIndex = stdout.indexOf('{');
        const lastBraceIndex = stdout.lastIndexOf('}');
        if (firstBraceIndex === -1 || lastBraceIndex === -1 || lastBraceIndex <= firstBraceIndex) {
            throw new Error('Aucune structure JSON détectée dans la sortie Python.');
        }
        const jsonString = stdout.substring(firstBraceIndex, lastBraceIndex + 1);
        const result = JSON.parse(jsonString);
        if (!('success' in result)) {
            throw new Error('Le JSON reçu ne respecte pas le format { success: boolean, ... }');
        }
        return result;
    }
    async getHistoricalData(companyId, days = 60) {
        try {
            const transactions = await this.prisma.transaction.findMany({
                where: { companyId },
                orderBy: { date: 'desc' },
                take: days,
            });
            return transactions.map(t => ({
                date: t.date.toISOString().split('T')[0],
                amount: t.amount,
                type: t.type,
                description: t.description,
            }));
        }
        catch (error) {
            this.logger.error(`❌ Erreur DB (Historique): ${error.message}`);
            return [];
        }
    }
    async getCurrentBalance(companyId) {
        try {
            const company = await this.prisma.company.findUnique({ where: { id: companyId } });
            return company?.currentBalance || 0;
        }
        catch (error) {
            this.logger.error(`❌ Erreur DB (Solde): ${error.message}`);
            return 0;
        }
    }
    async getUnpaidInvoices(companyId) {
        try {
            const invoices = await this.prisma.invoice.findMany({
                where: { companyId, isPaid: false },
                orderBy: { amount: 'desc' },
                take: 50,
                include: { customer: true },
            });
            return invoices.map(inv => ({
                id: inv.id,
                clientId: inv.customerId,
                client_name: inv.customer?.name || 'Client Inconnu',
                amount: inv.amount,
                due_date: inv.dueDate.toISOString().split('T')[0],
                probability: inv.probability,
                description: inv.description,
            }));
        }
        catch (error) {
            this.logger.error(`❌ Erreur DB (Factures): ${error.message}`);
            return [];
        }
    }
    async getUpcomingPayments(companyId) {
        try {
            const payments = await this.prisma.payment.findMany({
                where: { companyId, isPaid: false },
                orderBy: { dueDate: 'asc' },
                take: 50,
            });
            return payments.map(pay => ({
                id: pay.id,
                supplier_name: pay.supplierName,
                amount: pay.amount,
                date: pay.dueDate.toISOString().split('T')[0],
                category: pay.category,
                is_flexible: pay.isFlexible,
                description: pay.description,
            }));
        }
        catch (error) {
            this.logger.error(`❌ Erreur DB (Paiements): ${error.message}`);
            return [];
        }
    }
    async getClientStats(companyId) {
        try {
            const stats = await this.prisma.clientStats.findMany({ where: { companyId } });
            const statsMap = {};
            stats.forEach(stat => {
                statsMap[stat.clientId] = {
                    averageDelayDays: stat.averageDelayDays,
                    reliabilityScore: stat.reliabilityScore,
                };
            });
            return statsMap;
        }
        catch (error) {
            this.logger.warn(`⚠️ Impossible de charger les stats clients: ${error.message}`);
            return {};
        }
    }
    async generatePredictionForCompany(companyId, predictionDays = 30) {
        try {
            this.logger.log(`🏢 Démarrage du processus pour l'entreprise ${companyId}`);
            const [historical, balance, invoices, payments, clientStats] = await Promise.all([
                this.getHistoricalData(companyId, 90),
                this.getCurrentBalance(companyId),
                this.getUnpaidInvoices(companyId),
                this.getUpcomingPayments(companyId),
                this.getClientStats(companyId),
            ]);
            const result = await this.generatePrediction({
                historical_data: historical,
                current_balance: balance,
                prediction_days: predictionDays,
                country: 'CI',
                unpaid_invoices: invoices,
                upcoming_payments: payments,
                customer_stats: clientStats,
            });
            if (result.success) {
                await this.savePrediction(companyId, result, predictionDays);
            }
            return result;
        }
        catch (error) {
            this.logger.error(`❌ Erreur critique orchestration : ${error.message}`);
            throw error;
        }
    }
    async savePrediction(companyId, result, predictionDays) {
        try {
            await this.prisma.prediction.create({
                data: {
                    companyId,
                    predictionDays,
                    currentBalance: result.predictions?.[0]?.balance_mean ?? 0,
                    alertsCount: result.alerts?.length ?? 0,
                    trend: result.trend?.trend ?? 'neutral',
                    result: JSON.stringify(result),
                    modelVersion: '2.0',
                },
            });
            this.logger.log('💾 Résultat sauvegardé en base de données.');
        }
        catch (error) {
            this.logger.error(`❌ Erreur sauvegarde BDD: ${error.message}`);
        }
    }
    async healthCheck() {
        try {
            const proc = (0, child_process_1.spawn)(this.pythonExecutable, ['--version']);
            return new Promise((resolve) => {
                proc.on('close', (code) => resolve({ status: code === 0 ? 'ok' : 'error', python: true }));
                proc.on('error', () => resolve({ status: 'error', python: false }));
            });
        }
        catch (e) {
            return { status: 'error', python: false };
        }
    }
    async getLatestPrediction(companyId) {
        try {
            const prediction = await this.prisma.prediction.findFirst({
                where: { companyId },
                orderBy: { createdAt: 'desc' },
            });
            if (!prediction)
                return null;
            const result = typeof prediction.result === 'string'
                ? JSON.parse(prediction.result)
                : prediction.result;
            return result;
        }
        catch (error) {
            this.logger.error(`❌ Erreur récupération prédiction: ${error.message}`);
            return null;
        }
    }
    async countThisMonth(companyId, startDate) {
        return this.prisma.prediction.count({
            where: {
                companyId,
                createdAt: { gte: startDate },
            },
        });
    }
};
exports.PredictionsService = PredictionsService;
exports.PredictionsService = PredictionsService = PredictionsService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], PredictionsService);
//# sourceMappingURL=predictions.service.js.map
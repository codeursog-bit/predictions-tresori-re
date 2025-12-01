
// import { Injectable, Logger, BadRequestException, InternalServerErrorException } from '@nestjs/common';
// import { PrismaService } from '../prisma/prisma.service';
// import { spawn } from 'child_process';
// import * as path from 'path';
// import * as fs from 'fs';
// import { PredictionRequestDto } from './dto/prediction-request.dto';
// import { PredictionResponseDto, PredictionErrorDto } from './dto/prediction-response.dto';

// // Définition des types de retour possibles
// type PredictionResult = PredictionResponseDto | PredictionErrorDto;

// @Injectable()
// export class PredictionsService {
//   private readonly logger = new Logger(PredictionsService.name);
//   private readonly pythonScriptPath: string;
//   private readonly pythonExecutable: string;

//   constructor(
//     private readonly prisma: PrismaService,
//   ) {
//     // 1. Définir le chemin vers le script predict.py
//     this.pythonScriptPath = path.join(process.cwd(), 'python', 'predict.py');
    
//     // 2. Déterminer l'exécutable Python (VENV)
//     const isWindows = process.platform === 'win32';
//     const venvPath = path.join(process.cwd(), 'python', 'venv');
    
//     // CORRECTION CRITIQUE: Sur Windows, il faut 'python.exe' dans le dossier 'Scripts'
//     const pythonBinary = isWindows ? 'python.exe' : 'python';
//     const venvBinaryFolder = isWindows ? 'Scripts' : 'bin';
    
//     let determinedPythonPath = path.join(venvPath, venvBinaryFolder, pythonBinary);

//     // 3. Vérifications des fichiers au démarrage
//     if (!fs.existsSync(this.pythonScriptPath)) {
//       this.logger.error(`❌ Script Python introuvable : ${this.pythonScriptPath}`);
//     } else {
//       this.logger.log(`✅ Script Python trouvé : ${this.pythonScriptPath}`);
//     }

//     // Vérifier si l'exécutable du venv existe, sinon fallback sur le global
//     if (!fs.existsSync(determinedPythonPath)) {
//         this.logger.warn(`⚠️ Python venv introuvable ici : ${determinedPythonPath}`);
//         this.logger.warn(`🔄 Tentative d'utilisation de la commande globale 'python'`);
//         determinedPythonPath = 'python'; // Fallback système
//     }
    
//     this.pythonExecutable = determinedPythonPath;
//     this.logger.log(`🐍 Exécutable Python sélectionné : ${this.pythonExecutable}`);
//   }

//   /**
//    * Point d'entrée : Génère une prédiction de trésorerie
//    */
//   async generatePrediction(
//     data: PredictionRequestDto,
//   ): Promise<PredictionResult> {
//     try {
//       this.logger.log('🔮 Génération de prédiction demandée');
      
//       const countHistory = data.historical_data?.length || 0;
//       this.logger.debug(`📊 Données reçues: ${countHistory} jours d'historique, Solde: ${data.current_balance}`);

//       if (countHistory < 14) {
//         throw new BadRequestException('Minimum 14 jours d\'historique requis pour la prédiction');
//       }

//       const inputJson = JSON.stringify({
//         historical_data: data.historical_data,
//         current_balance: data.current_balance,
//         prediction_days: data.prediction_days ?? 30,
//         country: data.country ?? 'CI',
//         unpaid_invoices: data.unpaid_invoices ?? [],
//         upcoming_payments: data.upcoming_payments ?? [],
//         customer_stats: data.customer_stats ?? {},
//       });

//       const result = await this.executePythonScript(inputJson);

//       if (!result.success) {
//         const errorResult = result as PredictionErrorDto;
//         this.logger.error(`❌ Erreur logique renvoyée par Python : ${errorResult.error}`);
//         return errorResult;
//       }

//       this.logger.log('✅ Prédiction générée avec succès par Python');
//       return result as PredictionResponseDto;

//     } catch (error) {
//       this.logger.error(`❌ Erreur lors de la génération : ${error.message}`, error.stack);
      
//       if (error instanceof BadRequestException || error instanceof InternalServerErrorException) {
//         throw error;
//       }

//       throw new InternalServerErrorException(
//         `Erreur interne du moteur de prédiction : ${error.message}`,
//       );
//     }
//   }

//   /**
//    * Exécute le script Python avec spawn (stdin/stdout)
//    */
//   private executePythonScript(inputJson: string): Promise<PredictionResult> {
//     return new Promise((resolve, reject) => {
//       this.logger.debug(`🚀 Lancement de : ${this.pythonExecutable} ${this.pythonScriptPath}`);
      
//       const pythonProcess = spawn(this.pythonExecutable, [this.pythonScriptPath]);

//       let stdoutData = '';
//       let stderrData = '';

//       pythonProcess.stdout.on('data', (data) => {
//         stdoutData += data.toString();
//       });

//       pythonProcess.stderr.on('data', (data) => {
//         const chunk = data.toString();
//         stderrData += chunk;
//         if (chunk.includes('✅') || chunk.includes('événements') || chunk.includes('INFO')) {
//           this.logger.debug(`[Python Log] ${chunk.trim()}`);
//         }
//       });

//       pythonProcess.on('close', (code) => {
//         if (code !== 0) {
//           this.logger.error(`❌ Le script Python a planté (Code ${code})`);
//           reject(new Error(`Script Python failed (Code ${code}). Logs: ${stderrData.substring(0, 1000)}`));
//           return;
//         }

//         if (stderrData && !stderrData.includes('✅') && !stderrData.includes('événements')) {
//            this.logger.warn(`⚠️ Logs Python (stderr) : ${stderrData.substring(0, 300)}...`);
//         }

//         try {
//           const result = this.parsePythonOutput(stdoutData);
//           resolve(result);
//         } catch (error) {
//           this.logger.error(`❌ Impossible de lire la réponse JSON de Python.`);
//           this.logger.debug(`Contenu reçu (Raw Output) : ${stdoutData.substring(0, 500)}...`);
//           reject(new InternalServerErrorException(`Réponse Python invalide : ${error.message}`));
//         }
//       });

//       pythonProcess.on('error', (error) => {
//         this.logger.error(`❌ Erreur système (spawn) : ${error.message}`);
//         reject(new InternalServerErrorException(`Impossible de démarrer Python. Vérifiez l'installation.`));
//       });

//       pythonProcess.stdin.write(inputJson);
//       pythonProcess.stdin.end();
//     });
//   }

//   private parsePythonOutput(stdout: string): PredictionResult {
//     try {
//       const firstBraceIndex = stdout.indexOf('{');
//       const lastBraceIndex = stdout.lastIndexOf('}');
//       let jsonString = '';

//       if (firstBraceIndex !== -1 && lastBraceIndex !== -1 && lastBraceIndex > firstBraceIndex) {
//           jsonString = stdout.substring(firstBraceIndex, lastBraceIndex + 1);
//       } else {
//         throw new Error('Aucune structure JSON détectée dans la sortie.');
//       }

//       const result = JSON.parse(jsonString);
      
//       if (result === null || typeof result !== 'object' || !('success' in result)) {
//         throw new Error('Le JSON reçu ne respecte pas le format { success: boolean, ... }');
//       }

//       return result as PredictionResult;

//     } catch (error) {
//       throw new Error(`Parsing échoué : ${error.message}`);
//     }
//   }

//   // ========================================================================
//   // MÉTHODES D'ACCÈS AUX DONNÉES (PRISMA)
//   // ========================================================================

//   async getHistoricalData(companyId: string, days: number = 60) {
//     try {
//       const transactions = await this.prisma.transaction.findMany({
//         where: { companyId },
//         orderBy: { date: 'desc' },
//         take: days,
//       });

//       return transactions.map(t => ({
//         date: t.date.toISOString().split('T')[0],
//         amount: t.amount,
//         type: t.type, 
//         description: t.description,
//       }));
//     } catch (error) {
//       this.logger.error(`❌ Erreur DB (Historique): ${error.message}`);
//       return []; 
//     }
//   }

//   async getCurrentBalance(companyId: string): Promise<number> {
//     try {
//       const company = await this.prisma.company.findUnique({ where: { id: companyId } });
//       return company?.currentBalance || 0;
//     } catch (error) {
//       this.logger.error(`❌ Erreur DB (Solde): ${error.message}`);
//       return 0;
//     }
//   }

//   async getUnpaidInvoices(companyId: string) {
//     try {
//       const invoices = await this.prisma.invoice.findMany({
//         where: { companyId, isPaid: false },
//         orderBy: { amount: 'desc' },
//         take: 50,
//         include: { customer: true } // Inclusion du client
//       });
//       return invoices.map(inv => ({
//         id: inv.id,
//         clientId: inv.customerId,
//         client_name: inv.customer?.name || 'Client Inconnu',
//         amount: inv.amount,
//         due_date: inv.dueDate.toISOString().split('T')[0],
//         probability: inv.probability,
//         description: inv.description,
//       }));
//     } catch (error) {
//       this.logger.error(`❌ Erreur DB (Factures): ${error.message}`);
//       return [];
//     }
//   }

//   async getUpcomingPayments(companyId: string) {
//     try {
//       const payments = await this.prisma.payment.findMany({
//         where: { companyId, isPaid: false },
//         orderBy: { dueDate: 'asc' },
//         take: 50,
//       });
//       return payments.map(pay => ({
//         id: pay.id,
//         supplier_name: pay.supplierName,
//         amount: pay.amount,
//         date: pay.dueDate.toISOString().split('T')[0],
//         category: pay.category,
//         is_flexible: pay.isFlexible,
//         description: pay.description,
//       }));
//     } catch (error) {
//       this.logger.error(`❌ Erreur DB (Paiements): ${error.message}`);
//       return [];
//     }
//   }

//   async getClientStats(companyId: string): Promise<Record<string, any>> {
//     try {
//       const stats = await this.prisma.clientStats.findMany({ where: { companyId } });
//       const statsMap = {};
//       stats.forEach(stat => {
//         statsMap[stat.clientId] = {
//           averageDelayDays: stat.averageDelayDays,
//           reliabilityScore: stat.reliabilityScore,
//         };
//       });
//       return statsMap;
//     } catch (error) {
//       this.logger.warn(`⚠️ Impossible de charger les stats clients: ${error.message}`);
//       return {};
//     }
//   }

//   // ========================================================================
//   // ORCHESTRATION PRINCIPALE
//   // ========================================================================

//   async generatePredictionForCompany(companyId: string, predictionDays: number = 30): Promise<PredictionResult> {
//     try {
//       this.logger.log(`🏢 Démarrage du processus pour l'entreprise ${companyId}`);

//       const [historical, balance, invoices, payments, clientStats] = await Promise.all([
//         this.getHistoricalData(companyId, 90),
//         this.getCurrentBalance(companyId),
//         this.getUnpaidInvoices(companyId),
//         this.getUpcomingPayments(companyId),
//         this.getClientStats(companyId)
//       ]);

//       const result = await this.generatePrediction({
//         historical_data: historical,
//         current_balance: balance,
//         prediction_days: predictionDays,
//         country: 'CI',
//         unpaid_invoices: invoices,
//         upcoming_payments: payments,
//         customer_stats: clientStats,
//       });

//       if (result.success) {
//         await this.savePrediction(companyId, result as PredictionResponseDto, predictionDays);
//       }

//       return result;

//     } catch (error) {
//       this.logger.error(`❌ Erreur critique orchestration : ${error.message}`);
//       throw error;
//     }
//   }

//   private async savePrediction(companyId: string, result: PredictionResponseDto, predictionDays: number) {
//     try {
//       await this.prisma.prediction.create({
//         data: {
//           companyId,
//           predictionDays,
//           currentBalance: result.predictions?.[0]?.balance_mean ?? 0,
//           alertsCount: result.alerts?.length ?? 0,
//           trend: result.trend?.trend ?? 'neutral',
//           result: JSON.stringify(result),
//           modelVersion: '2.0',
//         },
//       });
//       this.logger.log('💾 Résultat sauvegardé en base de données.');
//     } catch (error) {
//       this.logger.error(`❌ Erreur sauvegarde BDD: ${error.message}`);
//     }
//   }

//   async healthCheck() {
//     try {
//         const proc = spawn(this.pythonExecutable, ['--version']);
//         return new Promise((resolve) => {
//             proc.on('close', (code) => resolve({ status: code === 0 ? 'ok' : 'error', python: true }));
//             proc.on('error', () => resolve({ status: 'error', python: false }));
//         });
//     } catch (e) {
//         return { status: 'error', python: false };
//     }
//   }

//   async getLatestPrediction(companyId: string): Promise<PredictionResponseDto | null> {
//     try {
//       const prediction = await this.prisma.prediction.findFirst({
//         where: { companyId },
//         orderBy: { createdAt: 'desc' },
//       });

//       if (!prediction) {
//         return null;
//       }

//       const result = typeof prediction.result === 'string' 
//         ? JSON.parse(prediction.result)
//         : prediction.result;

//       return result as PredictionResponseDto;

//     } catch (error) {
//       this.logger.error(`❌ Erreur récupération prédiction: ${error.message}`);
//       return null;
//     }
//   }

//   async countThisMonth(companyId: string, startDate: Date): Promise<number> {
//     return this.prisma.prediction.count({
//       where: {
//         companyId,
//         createdAt: { gte: startDate },
//       },
//     });
//   }
// }

import { Injectable, Logger, BadRequestException, InternalServerErrorException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { spawn } from 'child_process';
import * as path from 'path';
import * as fs from 'fs';
import { PredictionRequestDto } from './dto/prediction-request.dto';
import { PredictionResponseDto, PredictionErrorDto } from './dto/prediction-response.dto';

// Définition des types de retour possibles
type PredictionResult = PredictionResponseDto | PredictionErrorDto;

@Injectable()
export class PredictionsService {
  private readonly logger = new Logger(PredictionsService.name);
  private readonly pythonScriptPath: string;
  private readonly pythonExecutable: string;

  constructor(private readonly prisma: PrismaService) {
    // 1️⃣ Chemin vers le script Python
    this.pythonScriptPath = path.join(process.cwd(), 'python', 'predict.py');

    // 2️⃣ Chemin vers le Python du venv
    const isWindows = process.platform === 'win32';
    const venvPath = path.join(process.cwd(), 'python', 'venv');
    const pythonBinary = isWindows ? 'python.exe' : 'python';
    const venvBinaryFolder = isWindows ? 'Scripts' : 'bin';
    const determinedPythonPath = path.join(venvPath, venvBinaryFolder, pythonBinary);

    // 3️⃣ Vérification du script Python
    if (!fs.existsSync(this.pythonScriptPath)) {
      this.logger.error(`❌ Script Python introuvable : ${this.pythonScriptPath}`);
    } else {
      this.logger.log(`✅ Script Python trouvé : ${this.pythonScriptPath}`);
    }

    // 4️⃣ Vérification du Python du venv
    if (!fs.existsSync(determinedPythonPath)) {
      this.logger.error(`❌ Python venv introuvable : ${determinedPythonPath}`);
      throw new Error('Python venv introuvable. Assurez-vous que le venv est créé et que les modules sont installés.');
    }

    this.pythonExecutable = determinedPythonPath;
    this.logger.log(`🐍 Exécutable Python sélectionné : ${this.pythonExecutable}`);
  }

  // ==========================
  // Génération de prédiction
  // ==========================
  async generatePrediction(data: PredictionRequestDto): Promise<PredictionResult> {
    try {
      this.logger.log('🔮 Génération de prédiction demandée');

      const countHistory = data.historical_data?.length || 0;
      this.logger.debug(`📊 Données reçues: ${countHistory} jours d'historique, Solde: ${data.current_balance}`);

      if (countHistory < 14) {
        throw new BadRequestException('Minimum 14 jours d\'historique requis pour la prédiction');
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
        const errorResult = result as PredictionErrorDto;
        this.logger.error(`❌ Erreur logique renvoyée par Python : ${errorResult.error}`);
        return errorResult;
      }

      this.logger.log('✅ Prédiction générée avec succès par Python');
      return result as PredictionResponseDto;

    } catch (error) {
      this.logger.error(`❌ Erreur lors de la génération : ${error.message}`, error.stack);

      if (error instanceof BadRequestException || error instanceof InternalServerErrorException) {
        throw error;
      }

      throw new InternalServerErrorException(`Erreur interne du moteur de prédiction : ${error.message}`);
    }
  }

  // ==========================
  // Exécution du script Python
  // ==========================
  private executePythonScript(inputJson: string): Promise<PredictionResult> {
    return new Promise((resolve, reject) => {
      this.logger.debug(`🚀 Lancement de : ${this.pythonExecutable} ${this.pythonScriptPath}`);

      const pythonProcess = spawn(this.pythonExecutable, [this.pythonScriptPath]);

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
        } catch (error) {
          this.logger.error(`❌ Impossible de lire la réponse JSON de Python.`);
          this.logger.debug(`Contenu reçu (Raw Output) : ${stdoutData.substring(0, 500)}...`);
          reject(new InternalServerErrorException(`Réponse Python invalide : ${error.message}`));
        }
      });

      pythonProcess.on('error', (error) => {
        this.logger.error(`❌ Erreur système (spawn) : ${error.message}`);
        reject(new InternalServerErrorException(`Impossible de démarrer Python. Vérifiez l'installation.`));
      });

      pythonProcess.stdin.write(inputJson);
      pythonProcess.stdin.end();
    });
  }

  private parsePythonOutput(stdout: string): PredictionResult {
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

    return result as PredictionResult;
  }

  // ==========================
  // Méthodes Prisma
  // ==========================
  async getHistoricalData(companyId: string, days = 60) {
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
    } catch (error) {
      this.logger.error(`❌ Erreur DB (Historique): ${error.message}`);
      return [];
    }
  }

  async getCurrentBalance(companyId: string): Promise<number> {
    try {
      const company = await this.prisma.company.findUnique({ where: { id: companyId } });
      return company?.currentBalance || 0;
    } catch (error) {
      this.logger.error(`❌ Erreur DB (Solde): ${error.message}`);
      return 0;
    }
  }

  async getUnpaidInvoices(companyId: string) {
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
    } catch (error) {
      this.logger.error(`❌ Erreur DB (Factures): ${error.message}`);
      return [];
    }
  }

  async getUpcomingPayments(companyId: string) {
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
    } catch (error) {
      this.logger.error(`❌ Erreur DB (Paiements): ${error.message}`);
      return [];
    }
  }

  async getClientStats(companyId: string): Promise<Record<string, any>> {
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
    } catch (error) {
      this.logger.warn(`⚠️ Impossible de charger les stats clients: ${error.message}`);
      return {};
    }
  }

  // ==========================
  // Orchestration principale
  // ==========================
  async generatePredictionForCompany(companyId: string, predictionDays = 30): Promise<PredictionResult> {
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
        await this.savePrediction(companyId, result as PredictionResponseDto, predictionDays);
      }

      return result;

    } catch (error) {
      this.logger.error(`❌ Erreur critique orchestration : ${error.message}`);
      throw error;
    }
  }

  private async savePrediction(companyId: string, result: PredictionResponseDto, predictionDays: number) {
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
    } catch (error) {
      this.logger.error(`❌ Erreur sauvegarde BDD: ${error.message}`);
    }
  }

  async healthCheck() {
    try {
      const proc = spawn(this.pythonExecutable, ['--version']);
      return new Promise((resolve) => {
        proc.on('close', (code) => resolve({ status: code === 0 ? 'ok' : 'error', python: true }));
        proc.on('error', () => resolve({ status: 'error', python: false }));
      });
    } catch (e) {
      return { status: 'error', python: false };
    }
  }

  async getLatestPrediction(companyId: string): Promise<PredictionResponseDto | null> {
    try {
      const prediction = await this.prisma.prediction.findFirst({
        where: { companyId },
        orderBy: { createdAt: 'desc' },
      });
      if (!prediction) return null;

      const result = typeof prediction.result === 'string'
        ? JSON.parse(prediction.result)
        : prediction.result;

      return result as PredictionResponseDto;

    } catch (error) {
      this.logger.error(`❌ Erreur récupération prédiction: ${error.message}`);
      return null;
    }
  }

  async countThisMonth(companyId: string, startDate: Date): Promise<number> {
    return this.prisma.prediction.count({
      where: {
        companyId,
        createdAt: { gte: startDate },
      },
    });
  }
}

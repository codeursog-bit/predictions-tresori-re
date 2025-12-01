// import { 
//   Controller, Post, Get, Body, Param, Query, UseGuards, Request,
//   HttpCode, HttpStatus, Logger, ForbiddenException
// } from '@nestjs/common';
// import { 
//   ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiQuery
// } from '@nestjs/swagger';
// import { PredictionsService } from './predictions.service';
// import { PredictionRequestDto } from './dto/prediction-request.dto';
// import { PredictionResponseDto, PredictionErrorDto } from './dto/prediction-response.dto';
// import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
// import { CompaniesService } from '../companies/companies.service';

// @ApiTags('Prédictions de Trésorerie')
// @Controller('predictions')
// @UseGuards(JwtAuthGuard) // ✅ Décommenter maintenant
// @ApiBearerAuth()
// export class PredictionsController {
//   private readonly logger = new Logger(PredictionsController.name);

//   constructor(
//     private readonly predictionsService: PredictionsService,
//     private readonly companiesService: CompaniesService, // ⭐ Ajouter
//   ) {}

//   /**
//    * ⭐ PRINCIPALE : Générer prédiction POUR UNE ENTREPRISE (avec ownership)
//    */
//   @Post('company/:companyId')
//   @ApiOperation({ 
//     summary: 'Déclencher/Générer la prédiction pour une entreprise',
//     description: 'Génère une prédiction en récupérant les données de l\'entreprise'
//   })
//   @ApiQuery({ 
//     name: 'days', 
//     required: false, 
//     type: Number, 
//     description: 'Nombre de jours (7-90)', 
//     example: 30 
//   })
//   @ApiResponse({ status: 201, type: PredictionResponseDto })
//   async triggerPredictionForCompany(
//     @Param('companyId') companyId: string,
//     @Query('days') days: number = 30,
//     @Request() req,
//   ): Promise<PredictionResponseDto | PredictionErrorDto> {
//     // ✅ Vérifier ownership
//     await this.verifyOwnership(companyId, req.user.userId, req.user.role);

//     // ✅ Vérifier limite du plan
//     await this.checkPredictionLimit(companyId);

//     const result = await this.predictionsService.generatePredictionForCompany(companyId, days);

//     if (result.success) {
//       this.logger.log(`Prédiction sauvegardée pour ${companyId}`);
//     }

//     return result;
//   }

//   /**
//    * Génère une prédiction avec données externes (pour tests)
//    */
//   @Post()
//   @HttpCode(HttpStatus.OK)
//   @ApiOperation({ 
//     summary: 'Générer prédiction avec données custom',
//     description: 'Utile pour tests sans entreprise'
//   })
//   @ApiResponse({ status: 200, type: PredictionResponseDto })
//   async generatePrediction(
//     @Body() data: PredictionRequestDto,
//   ): Promise<PredictionResponseDto | PredictionErrorDto> {
//     return this.predictionsService.generatePrediction(data);
//   }

//   /**
//    * Health check Python
//    */
//   @Get('health')
//   @ApiOperation({ summary: 'Vérifier le service Python' })
//   async healthCheck() {
//     return this.predictionsService.healthCheck();
//   }

//   /**
//    * Test avec données mockées
//    */
//   @Get('test')
//   @ApiOperation({ summary: 'Test avec données mockées' })
//   async testPrediction(): Promise<PredictionResponseDto | PredictionErrorDto> {
//     const testData: PredictionRequestDto = {
//       historical_data: [
//         { date: '2024-11-01', amount: 520000 },
//         { date: '2024-11-02', amount: -180000 },
//         { date: '2024-11-03', amount: 480000 },
//         { date: '2024-11-04', amount: -150000 },
//         { date: '2024-11-05', amount: 510000 },
//         { date: '2024-11-06', amount: -200000 },
//         { date: '2024-11-07', amount: 490000 },
//         { date: '2024-11-08', amount: -120000 },
//         { date: '2024-11-09', amount: 530000 },
//         { date: '2024-11-10', amount: -190000 },
//         { date: '2024-11-11', amount: 470000 },
//         { date: '2024-11-12', amount: -160000 },
//         { date: '2024-11-13', amount: 540000 },
//         { date: '2024-11-14', amount: -210000 },
//         { date: '2024-11-15', amount: 500000 },
//       ],
//       current_balance: 2500000,
//       prediction_days: 15,
//       country: 'CI',
//     };

//     return this.predictionsService.generatePrediction(testData);
//   }

//   // ========================================================================
//   // HELPERS
//   // ========================================================================

//   private async verifyOwnership(companyId: string, userId: string, role: string) {
//     const company = await this.companiesService.findOne(companyId);

//     if (company.ownerId !== userId && role !== 'SUPERADMIN') {
//       throw new ForbiddenException('Accès non autorisé à cette entreprise');
//     }
//   }

//   private async checkPredictionLimit(companyId: string) {
//     const company = await this.companiesService.findOne(companyId);

//     // Compter prédictions ce mois
//     const startOfMonth = new Date();
//     startOfMonth.setDate(1);
//     startOfMonth.setHours(0, 0, 0, 0);

//     const count = await this.predictionsService.countThisMonth(
//       companyId,
//       startOfMonth,
//     );

//     if (count >= company.maxPredictions) {
//       throw new ForbiddenException(
//         `Limite atteinte : ${company.maxPredictions} prédictions/mois (Plan ${company.plan})`
//       );
//     }
//   }
// }









import { 
  Controller, Post, Get, Body, Param, Query, UseGuards, Request,
  HttpCode, HttpStatus, Logger, ForbiddenException, NotFoundException
} from '@nestjs/common';
import { 
  ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiQuery
} from '@nestjs/swagger';
import { PredictionsService } from './predictions.service';
import { PredictionRequestDto } from './dto/prediction-request.dto';
import { PredictionResponseDto, PredictionErrorDto } from './dto/prediction-response.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CompaniesService } from '../companies/companies.service';

@ApiTags('Prédictions de Trésorerie')
@Controller('predictions')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class PredictionsController {
  private readonly logger = new Logger(PredictionsController.name);

  constructor(
    private readonly predictionsService: PredictionsService,
    private readonly companiesService: CompaniesService,
  ) {}

  /**
   * ⭐ Générer prédiction POUR UNE ENTREPRISE
   */
  @Post('company/:companyId')
  @ApiOperation({ 
    summary: 'Déclencher/Générer la prédiction pour une entreprise',
    description: 'Génère une prédiction en récupérant les données de l\'entreprise'
  })
  @ApiQuery({ 
    name: 'days', 
    required: false, 
    type: Number, 
    description: 'Nombre de jours (7-90)', 
    example: 30 
  })
  @ApiResponse({ status: 201, type: PredictionResponseDto })
  async triggerPredictionForCompany(
    @Param('companyId') companyId: string,
    @Query('days') days: number = 30,
    @Request() req,
  ): Promise<PredictionResponseDto | PredictionErrorDto> {
    // ✅ Vérifier ownership
    await this.verifyOwnership(companyId, req.user.userId, req.user.role);

    // ✅ Vérifier limite du plan
    await this.checkPredictionLimit(companyId);

    const result = await this.predictionsService.generatePredictionForCompany(companyId, days);

    if (result.success) {
      this.logger.log(`Prédiction sauvegardée pour ${companyId}`);
    }

    return result;
  }

  /**
   * ⭐ Récupérer la dernière prédiction sauvegardée
   */
  @Get('company/:companyId/latest')
  @ApiOperation({ 
    summary: 'Récupérer la dernière prédiction d\'une entreprise',
    description: 'Retourne la prédiction la plus récente avec tous les détails'
  })
  @ApiResponse({ status: 200, type: PredictionResponseDto })
  @ApiResponse({ status: 404, description: 'Aucune prédiction trouvée' })
  async getLatestPrediction(
    @Param('companyId') companyId: string,
    @Request() req,
  ): Promise<PredictionResponseDto> {
    // ✅ Vérifier ownership
    await this.verifyOwnership(companyId, req.user.userId, req.user.role);

    const latest = await this.predictionsService.getLatestPrediction(companyId);

    if (!latest) {
      throw new NotFoundException('Aucune prédiction trouvée pour cette entreprise');
    }

    return latest;
  }

  /**
   * Génère une prédiction avec données externes (pour tests)
   */
  @Post()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ 
    summary: 'Générer prédiction avec données custom',
    description: 'Utile pour tests sans entreprise'
  })
  @ApiResponse({ status: 200, type: PredictionResponseDto })
  async generatePrediction(
    @Body() data: PredictionRequestDto,
  ): Promise<PredictionResponseDto | PredictionErrorDto> {
    return this.predictionsService.generatePrediction(data);
  }

  /**
   * Health check Python
   */
  @Get('health')
  @ApiOperation({ summary: 'Vérifier le service Python' })
  async healthCheck() {
    return this.predictionsService.healthCheck();
  }

  /**
   * Test avec données mockées
   */
  @Get('test')
  @ApiOperation({ summary: 'Test avec données mockées' })
  async testPrediction(): Promise<PredictionResponseDto | PredictionErrorDto> {
    const testData: PredictionRequestDto = {
      historical_data: [
        { date: '2024-11-01', amount: 520000 },
        { date: '2024-11-02', amount: -180000 },
        { date: '2024-11-03', amount: 480000 },
        { date: '2024-11-04', amount: -150000 },
        { date: '2024-11-05', amount: 510000 },
        { date: '2024-11-06', amount: -200000 },
        { date: '2024-11-07', amount: 490000 },
        { date: '2024-11-08', amount: -120000 },
        { date: '2024-11-09', amount: 530000 },
        { date: '2024-11-10', amount: -190000 },
        { date: '2024-11-11', amount: 470000 },
        { date: '2024-11-12', amount: -160000 },
        { date: '2024-11-13', amount: 540000 },
        { date: '2024-11-14', amount: -210000 },
        { date: '2024-11-15', amount: 500000 },
      ],
      current_balance: 2500000,
      prediction_days: 15,
      country: 'CI',
    };

    return this.predictionsService.generatePrediction(testData);
  }

  // ========================================================================
  // HELPERS
  // ========================================================================

  private async verifyOwnership(companyId: string, userId: string, role: string) {
    const company = await this.companiesService.findOne(companyId);

    if (company.ownerId !== userId && role !== 'SUPERADMIN') {
      throw new ForbiddenException('Accès non autorisé à cette entreprise');
    }
  }

  private async checkPredictionLimit(companyId: string) {
    const company = await this.companiesService.findOne(companyId);

    // Compter prédictions ce mois
    const startOfMonth = new Date();
    startOfMonth.setDate(1);
    startOfMonth.setHours(0, 0, 0, 0);

    const count = await this.predictionsService.countThisMonth(
      companyId,
      startOfMonth,
    );

    if (count >= company.maxPredictions) {
      throw new ForbiddenException(
        `Limite atteinte : ${company.maxPredictions} prédictions/mois (Plan ${company.plan})`
      );
    }
  }
}
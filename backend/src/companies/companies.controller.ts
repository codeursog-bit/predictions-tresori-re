// import { 
//   Controller, Get, Post, Body, Param, UseGuards, Request, 
//   ForbiddenException, NotFoundException 
// } from '@nestjs/common';
// import { CompaniesService } from './companies.service';
// import { CreateCompanyDto } from './dto/create-company.dto';
// import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
// import { ApiBearerAuth, ApiTags, ApiOperation } from '@nestjs/swagger';

// @ApiTags('Companies')
// @Controller('companies')
// @UseGuards(JwtAuthGuard)
// @ApiBearerAuth()
// export class CompaniesController {
//   constructor(private companiesService: CompaniesService) {}

//   // ========================================================================
//   // GET /companies - MES ENTREPRISES
//   // ========================================================================

//   @Get()
//   @ApiOperation({ summary: 'Obtenir mes entreprises' })
//   async getMyCompanies(@Request() req) {
//     const userId = req.user.userId;
//     return this.companiesService.findByUserId(userId);
//   }

//   // ========================================================================
//   // GET /companies/:id - DÉTAIL
//   // ========================================================================

//   @Get(':id')
//   @ApiOperation({ summary: 'Détail d\'une entreprise' })
//   async getCompanyById(@Param('id') id: string, @Request() req) {
//     const company = await this.companiesService.findOne(id);

//     // Vérifier ownership (sauf SUPERADMIN)
//     if (company.ownerId !== req.user.userId && req.user.role !== 'SUPERADMIN') {
//       throw new ForbiddenException('Accès non autorisé');
//     }

//     return company;
//   }

//   // ========================================================================
//   // POST /companies - CRÉER
//   // ========================================================================

//   @Post()
//   @ApiOperation({ summary: 'Créer une entreprise' })
//   async createCompany(@Body() dto: CreateCompanyDto, @Request() req) {
//     const userId = req.user.userId;

//     // Vérifier la limite
//     const userCompanies = await this.companiesService.findByUserId(userId);
//     const currentPlan = userCompanies[0]?.plan || 'FREE';

//     const limits = {
//       FREE: 1,
//       STARTER: 3,
//       PRO: 10,
//       ENTERPRISE: 999,
//     };

//     if (userCompanies.length >= limits[currentPlan]) {
//       throw new ForbiddenException(
//         `Limite atteinte : ${limits[currentPlan]} entreprise(s) pour le plan ${currentPlan}`
//       );
//     }

//     return this.companiesService.create(userId, dto);
//   }

//   // ========================================================================
//   // GET /companies/:id/balance - SOLDE
//   // ========================================================================

//   @Get(':id/balance')
//   @ApiOperation({ summary: 'Obtenir le solde' })
//   async getBalance(@Param('id') id: string, @Request() req) {
//     await this.verifyOwnership(id, req.user.userId, req.user.role);
//     return this.companiesService.getCurrentBalance(id);
//   }

//   // ========================================================================
//   // HELPER - Vérifier propriété
//   // ========================================================================

//   private async verifyOwnership(companyId: string, userId: string, role: string) {
//     const company = await this.companiesService.findOne(companyId);

//     if (company.ownerId !== userId && role !== 'SUPERADMIN') {
//       throw new ForbiddenException('Accès non autorisé');
//     }

//     return company;
//   }
// }





import { 
  Controller, Get, Post, Body, Param, UseGuards, Request, 
  ForbiddenException, NotFoundException 
} from '@nestjs/common';
import { CompaniesService } from './companies.service';
import { CreateCompanyDto } from './dto/create-company.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { ApiBearerAuth, ApiTags, ApiOperation } from '@nestjs/swagger';

@ApiTags('Companies')
@Controller('companies')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class CompaniesController {
  constructor(private companiesService: CompaniesService) {}

  // ========================================================================
  // ⭐ NOUVEAU : GET /companies/current - ENTREPRISE COURANTE
  // ========================================================================

  @Get('current')
  @ApiOperation({ summary: "Obtenir l'entreprise courante de l'utilisateur" })
  async getCurrentCompany(@Request() req) {
    const userId = req.user.userId;
    
    // Récupérer la première entreprise de l'utilisateur
    const companies = await this.companiesService.findByUserId(userId);
    
    if (!companies || companies.length === 0) {
      throw new NotFoundException('Aucune entreprise trouvée pour cet utilisateur');
    }
    
    // Retourner la première entreprise (ou celle par défaut)
    return companies[0];
  }

  // ========================================================================
  // GET /companies - MES ENTREPRISES
  // ========================================================================

  @Get()
  @ApiOperation({ summary: 'Obtenir mes entreprises' })
  async getMyCompanies(@Request() req) {
    const userId = req.user.userId;
    return this.companiesService.findByUserId(userId);
  }

  // ========================================================================
  // GET /companies/:id - DÉTAIL
  // ========================================================================

  @Get(':id')
  @ApiOperation({ summary: 'Détail d\'une entreprise' })
  async getCompanyById(@Param('id') id: string, @Request() req) {
    const company = await this.companiesService.findOne(id);

    // Vérifier ownership (sauf SUPERADMIN)
    if (company.ownerId !== req.user.userId && req.user.role !== 'SUPERADMIN') {
      throw new ForbiddenException('Accès non autorisé');
    }

    return company;
  }

  // ========================================================================
  // POST /companies - CRÉER
  // ========================================================================

  @Post()
  @ApiOperation({ summary: 'Créer une entreprise' })
  async createCompany(@Body() dto: CreateCompanyDto, @Request() req) {
    const userId = req.user.userId;

    // Vérifier la limite
    const userCompanies = await this.companiesService.findByUserId(userId);
    const currentPlan = userCompanies[0]?.plan || 'FREE';

    const limits = {
      FREE: 1,
      STARTER: 3,
      PRO: 10,
      ENTERPRISE: 999,
    };

    if (userCompanies.length >= limits[currentPlan]) {
      throw new ForbiddenException(
        `Limite atteinte : ${limits[currentPlan]} entreprise(s) pour le plan ${currentPlan}`
      );
    }

    return this.companiesService.create(userId, dto);
  }

  // ========================================================================
  // GET /companies/:id/balance - SOLDE
  // ========================================================================

  @Get(':id/balance')
  @ApiOperation({ summary: 'Obtenir le solde' })
  async getBalance(@Param('id') id: string, @Request() req) {
    await this.verifyOwnership(id, req.user.userId, req.user.role);
    return this.companiesService.getCurrentBalance(id);
  }

  // ========================================================================
  // HELPER - Vérifier propriété
  // ========================================================================

  private async verifyOwnership(companyId: string, userId: string, role: string) {
    const company = await this.companiesService.findOne(companyId);

    if (company.ownerId !== userId && role !== 'SUPERADMIN') {
      throw new ForbiddenException('Accès non autorisé');
    }

    return company;
  }
}
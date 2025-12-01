import { Controller, Get, UseGuards } from '@nestjs/common';
import { DashboardService } from './dashboard.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { GetUser } from '../auth/get-user.decorator';

@Controller('dashboard')
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  // Le token donne déjà companyId → pas besoin de placeholder
  @UseGuards(JwtAuthGuard)
  @Get()
  async getDashboard(@GetUser() user: any) {
    return this.dashboardService.getSummary(user.companyId);
  }
}

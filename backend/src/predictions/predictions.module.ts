import { Module } from '@nestjs/common';
import { PredictionsController } from './predictions.controller';
import { PredictionsService } from './predictions.service';
import { PrismaModule } from '../prisma/prisma.module';
import { CompaniesModule } from '../companies/companies.module'; // ⭐ Ajouter

@Module({
  imports: [
    PrismaModule,
    CompaniesModule, // ⭐ Important pour avoir CompaniesService
  ],
  controllers: [PredictionsController],
  providers: [PredictionsService],
})
export class PredictionsModule {}
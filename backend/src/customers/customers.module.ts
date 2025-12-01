import { Module } from '@nestjs/common';
import { CustomersService } from './customers.service';
import { CustomersController } from './customers.controller';
import { PrismaService } from "../prisma/prisma.service"; // Assurez-vous d'importer PrismaService si nécessaire

@Module({
  controllers: [CustomersController],
  providers: [CustomersService, PrismaService], // Ajout de PrismaService ici
  exports: [CustomersService], //
})
export class CustomersModule {}
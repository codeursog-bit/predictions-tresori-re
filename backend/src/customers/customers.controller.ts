// ============================================================================
// 1. CUSTOMERS CONTROLLER - src/customers/customers.controller.ts
// ============================================================================

import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  UseGuards,
  UsePipes,
  ValidationPipe,
} from '@nestjs/common';
import { CustomersService } from './customers.service';
import { CreateCustomerDto } from './dto/create-customer.dto';
import { UpdateCustomerDto } from './dto/update-customer.dto';
import { PaginationQueryDto } from '../common/dto/pagination-query.dto';
import { CompanyId } from '../common/decorators/company-id.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('customers')
@UseGuards(JwtAuthGuard) // ✅ Protection JWT
@UsePipes(new ValidationPipe({ transform: true }))
export class CustomersController {
  constructor(private readonly customersService: CustomersService) {}

  @Post()
  create(
    @CompanyId() companyId: string, // ✅ Extraction automatique
    @Body() createCustomerDto: CreateCustomerDto
  ) {
    return this.customersService.create(companyId, createCustomerDto);
  }

  @Get()
  findAll(
    @CompanyId() companyId: string,
    @Query() paginationQuery: PaginationQueryDto
  ) {
    return this.customersService.findAll(companyId, paginationQuery);
  }

  @Get('search')
  search(
    @CompanyId() companyId: string,
    @Query('q') query: string
  ) {
    return this.customersService.search(companyId, query);
  }

  @Get(':id')
  findOne(
    @CompanyId() companyId: string,
    @Param('id') id: string
  ) {
    return this.customersService.findOne(companyId, id);
  }

  @Patch(':id')
  update(
    @CompanyId() companyId: string,
    @Param('id') id: string,
    @Body() updateCustomerDto: UpdateCustomerDto
  ) {
    return this.customersService.update(companyId, id, updateCustomerDto);
  }

  @Delete(':id')
  remove(
    @CompanyId() companyId: string,
    @Param('id') id: string
  ) {
    return this.customersService.remove(companyId, id);
  }

  @Get(':id/stats')
  async updateStats(
    @CompanyId() companyId: string,
    @Param('id') id: string
  ) {
    await this.customersService.findOne(companyId, id);
    return this.customersService.updateStats(companyId, id);
  }
}


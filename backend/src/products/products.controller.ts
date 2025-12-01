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
  Request,
  UsePipes,
  ValidationPipe,
} from '@nestjs/common';
import { ProductsService } from './products.service';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { PaginationQueryDto } from '../common/dto/pagination-query.dto';
import { AdjustStockDto } from './dto/adjust-stock.dto'; // Import du nouveau DTO

@Controller('products')
@UsePipes(new ValidationPipe({ transform: true }))
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  private getCompanyId(req: any): string {
    // TEMPORAIRE : On utilise l'ID réel de l'entreprise
    const TEMPORARY_COMPANY_ID = 'b47ca6ba-75ac-40c8-ad47-1f92de33a920';
    return req.user?.companyId || req.user?.organizationId || TEMPORARY_COMPANY_ID;
  }

  @Post()
  create(@Request() req, @Body() createProductDto: CreateProductDto) {
    const companyId = this.getCompanyId(req);
    return this.productsService.create(companyId, createProductDto);
  }

  @Get()
  findAll(@Request() req, @Query() paginationQuery: PaginationQueryDto) {
    const companyId = this.getCompanyId(req);
    return this.productsService.findAll(companyId, paginationQuery);
  }

  @Get('search')
  search(@Request() req, @Query('q') query: string) {
    const companyId = this.getCompanyId(req);
    return this.productsService.search(companyId, query);
  }

  @Get('low-stock')
  findLowStock(@Request() req) {
    const companyId = this.getCompanyId(req);
    return this.productsService.findLowStock(companyId);
  }

  @Get(':id')
  findOne(@Request() req, @Param('id') id: string) {
    const companyId = this.getCompanyId(req);
    return this.productsService.findOne(companyId, id);
  }

  @Patch(':id')
  update(
    @Request() req,
    @Param('id') id: string,
    @Body() updateProductDto: UpdateProductDto,
  ) {
    const companyId = this.getCompanyId(req);
    return this.productsService.update(companyId, id, updateProductDto);
  }

  @Patch(':id/stock')
  adjustStock(
    @Request() req,
    @Param('id') id: string,
    @Body() body: AdjustStockDto, // C'est ici que l'on utilise le DTO pour la validation
  ) {
    const companyId = this.getCompanyId(req);
    return this.productsService.adjustStock(
      companyId,
      id,
      body.quantity,
      body.operation,
    );
  }

  @Delete(':id')
  remove(@Request() req, @Param('id') id: string) {
    const companyId = this.getCompanyId(req);
    return this.productsService.remove(companyId, id);
  }
}
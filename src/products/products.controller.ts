import { Controller, Get, Param, Query, Post, Body, UseGuards, Patch, Req, NotFoundException, Delete, Res } from '@nestjs/common';
import type { Response } from 'express';
import { ProductsService } from './products.service';
import { Product, Prisma } from '@prisma/client';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateStockDto } from './dto/update-stock.dto';
import { AuditService } from '../audit/audit.service';
import { UpdateProductDto } from './dto/update-product.dto';

@Controller('v1/products')
export class ProductsController {
  constructor(
    private readonly productsService: ProductsService,
    private readonly audit: AuditService,
  ) {}

  @Get()
  async getAll(
    @Query('skip') skip?: string,
    @Query('take') take?: string,
    @Query('category') categoryId?: string,
    @Query('nicStrength') nicStrength?: string,
    @Query('sort') sort?: 'latest' | 'price_asc' | 'price_desc',
    @Res({ passthrough: true }) res?: Response,
  ): Promise<Product[]> {
    const whereParams: Prisma.ProductWhereInput = {};
    if (categoryId) whereParams.categoryId = categoryId;
    if (nicStrength) whereParams.nicStrength = nicStrength;

    const orderBy: Prisma.ProductOrderByWithRelationInput =
      sort === 'price_asc'
        ? { price: 'asc' }
        : sort === 'price_desc'
          ? { price: 'desc' }
          : { createdAt: 'desc' };

    const where = Object.keys(whereParams).length ? whereParams : undefined;
    const [products, total] = await Promise.all([
      this.productsService.findAll({
      skip: skip ? Number(skip) : undefined,
      take: take ? Number(take) : undefined,
      where,
      orderBy,
      }),
      this.productsService.count(where),
    ]);
    res?.setHeader('X-Total-Count', String(total));
    res?.setHeader('X-Skip', skip || '0');
    res?.setHeader('X-Take', take || '');
    return products;
  }

  @Get('admin/low-stock/list')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  async getLowStock(@Query('threshold') threshold?: string): Promise<Product[]> {
    return this.productsService.findLowStock(
      threshold ? Number(threshold) : undefined,
    );
  }

  @Get(':slug')
  async getBySlug(@Param('slug') slug: string): Promise<Product> {
    const product = await this.productsService.findOne(slug);
    if (!product) {
      throw new NotFoundException('Product not found');
    }
    return product;
  }

  // NOTE: This will eventually be locked behind Admin JWT Guards!
  @Post('admin')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  async createProduct(
    @Body() postData: CreateProductDto,
    @Req() req: { user: { id: string } },
  ): Promise<Product> {
    const created = await this.productsService.create(postData);
    await this.audit.log(req.user.id, 'CREATE', 'Product', created.id);
    return created;
  }

  @Patch('admin/:id/stock')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  async updateStock(
    @Param('id') id: string,
    @Body() dto: UpdateStockDto,
    @Req() req: { user: { id: string } },
  ): Promise<Product> {
    const updated = await this.productsService.updateStock(id, dto.stock);
    await this.audit.log(req.user.id, 'UPDATE_STOCK', 'Product', id, {
      stock: String(dto.stock),
    });
    return updated;
  }

  @Patch('admin/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  async updateProduct(
    @Param('id') id: string,
    @Body() dto: UpdateProductDto,
    @Req() req: { user: { id: string } },
  ): Promise<Product> {
    const updated = await this.productsService.update(id, dto);
    await this.audit.log(req.user.id, 'UPDATE', 'Product', id);
    return updated;
  }

  @Delete('admin/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  async deleteProduct(
    @Param('id') id: string,
    @Req() req: { user: { id: string } },
  ): Promise<Product> {
    const deleted = await this.productsService.delete(id);
    await this.audit.log(req.user.id, 'DELETE', 'Product', id);
    return deleted;
  }
}

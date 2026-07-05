import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Prisma, Product } from '@prisma/client';
import { CreateProductDto } from './dto/create-product.dto';
import { CacheService } from '../cache/cache.service';
import { UpdateProductDto } from './dto/update-product.dto';

@Injectable()
export class ProductsService {
  constructor(private prisma: PrismaService, private cache: CacheService) {}

  private buildCacheKey(params: {
    skip?: number;
    take?: number;
    where?: Prisma.ProductWhereInput;
    orderBy?: Prisma.ProductOrderByWithRelationInput;
  }) {
    return `products:${JSON.stringify(params)}`;
  }

  async findAll(params: {
    skip?: number;
    take?: number;
    cursor?: Prisma.ProductWhereUniqueInput;
    where?: Prisma.ProductWhereInput;
    orderBy?: Prisma.ProductOrderByWithRelationInput;
  }): Promise<Product[]> {
    const { skip, take, cursor, where, orderBy } = params;
    const cacheKey = this.buildCacheKey({ skip, take, where, orderBy });
    if (!cursor) {
      const cached = await this.cache.get<Product[]>(cacheKey);
      if (cached) {
        return cached;
      }
    }
    const results = await this.prisma.product.findMany({
      skip,
      take,
      cursor,
      where,
      orderBy,
      include: { category: true }
    });
    if (!cursor) {
      await this.cache.set(cacheKey, results, 60);
    }
    return results;
  }

  async count(where?: Prisma.ProductWhereInput): Promise<number> {
    return this.prisma.product.count({ where });
  }

  async findOne(slug: string): Promise<Product | null> {
    return this.prisma.product.findUnique({
      where: { slug },
      include: { category: true }
    });
  }

  // Adding minimal Create/Update for future Admin Dashboard
  async create(data: CreateProductDto): Promise<Product> {
    const created = await this.prisma.product.create({
      data: {
        slug: data.slug,
        name: data.name,
        description: data.description,
        price: data.price,
        nicStrength: data.nicStrength,
        stock: data.stock,
        images: data.images,
        category: { connect: { id: data.categoryId } },
      },
    });
    await this.cache.delByPrefix('products:');
    return created;
  }

  async updateStock(productId: string, stock: number): Promise<Product> {
    const updated = await this.prisma.product.update({
      where: { id: productId },
      data: { stock },
    });
    await this.cache.delByPrefix('products:');
    return updated;
  }

  async update(productId: string, data: UpdateProductDto): Promise<Product> {
    const updated = await this.prisma.product.update({
      where: { id: productId },
      data: {
        slug: data.slug,
        name: data.name,
        description: data.description,
        price: data.price,
        nicStrength: data.nicStrength,
        stock: data.stock,
        images: data.images,
        categoryId: data.categoryId,
      },
    });
    await this.cache.delByPrefix('products:');
    return updated;
  }

  async delete(productId: string): Promise<Product> {
    const deleted = await this.prisma.product.delete({
      where: { id: productId },
    });
    await this.cache.delByPrefix('products:');
    return deleted;
  }

  async findLowStock(threshold = 10): Promise<Product[]> {
    return this.prisma.product.findMany({
      where: { stock: { lte: threshold } },
      orderBy: { stock: 'asc' },
      include: { category: true },
    });
  }
}

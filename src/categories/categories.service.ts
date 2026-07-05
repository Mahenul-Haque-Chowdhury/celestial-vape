import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Prisma, Category } from '@prisma/client';
import { CacheService } from '../cache/cache.service';
import { UpdateCategoryDto } from './dto/update-category.dto';

@Injectable()
export class CategoriesService {
  constructor(
    private prisma: PrismaService,
    private cache: CacheService,
  ) {}

  async findAll(): Promise<Category[]> {
    const cacheKey = 'categories:all';
    const cached = await this.cache.get<Category[]>(cacheKey);
    if (cached) {
      return cached;
    }
    const categories = await this.prisma.category.findMany({
      orderBy: { name: 'asc' },
    });
    await this.cache.set(cacheKey, categories, 300);
    return categories;
  }

  async findBySlug(slug: string): Promise<Category | null> {
    return this.prisma.category.findUnique({ where: { slug } });
  }

  async create(data: Prisma.CategoryCreateInput): Promise<Category> {
    const created = await this.prisma.category.create({ data });
    await this.cache.delByPrefix('categories:');
    return created;
  }

  async update(categoryId: string, data: UpdateCategoryDto): Promise<Category> {
    const updated = await this.prisma.category.update({
      where: { id: categoryId },
      data,
    });
    await this.cache.delByPrefix('categories:');
    await this.cache.delByPrefix('products:');
    return updated;
  }

  async delete(categoryId: string): Promise<Category> {
    const deleted = await this.prisma.category.delete({
      where: { id: categoryId },
    });
    await this.cache.delByPrefix('categories:');
    await this.cache.delByPrefix('products:');
    return deleted;
  }
}

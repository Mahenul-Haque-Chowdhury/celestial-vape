import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  UseGuards,
  Req,
  NotFoundException,
  Patch,
  Delete,
} from '@nestjs/common';
import { CategoriesService } from './categories.service';
import { Category } from '@prisma/client';
import { CreateCategoryDto } from './dto/create-category.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { AuditService } from '../audit/audit.service';
import { UpdateCategoryDto } from './dto/update-category.dto';

@Controller('v1/categories')
export class CategoriesController {
  constructor(
    private readonly categoriesService: CategoriesService,
    private readonly audit: AuditService,
  ) {}

  @Get()
  getAll(): Promise<Category[]> {
    return this.categoriesService.findAll();
  }

  @Get(':slug')
  async getBySlug(@Param('slug') slug: string): Promise<Category> {
    const category = await this.categoriesService.findBySlug(slug);
    if (!category) {
      throw new NotFoundException('Category not found');
    }
    return category;
  }

  @Post('admin')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  async create(
    @Body() dto: CreateCategoryDto,
    @Req() req: { user: { id: string } },
  ): Promise<Category> {
    const created = await this.categoriesService.create(dto);
    await this.audit.log(req.user.id, 'CREATE', 'Category', created.id);
    return created;
  }

  @Patch('admin/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  async update(
    @Param('id') id: string,
    @Body() dto: UpdateCategoryDto,
    @Req() req: { user: { id: string } },
  ): Promise<Category> {
    const updated = await this.categoriesService.update(id, dto);
    await this.audit.log(req.user.id, 'UPDATE', 'Category', id);
    return updated;
  }

  @Delete('admin/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  async delete(
    @Param('id') id: string,
    @Req() req: { user: { id: string } },
  ): Promise<Category> {
    const deleted = await this.categoriesService.delete(id);
    await this.audit.log(req.user.id, 'DELETE', 'Category', id);
    return deleted;
  }
}

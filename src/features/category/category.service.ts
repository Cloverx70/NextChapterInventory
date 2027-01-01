import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Not, Repository } from 'typeorm';
import slugify from 'slugify';

import { Category } from 'src/database/entities/category.entity';
import newResponse from 'src/utils/newResponse';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';

@Injectable()
export class CategoryService {
  constructor(
    @InjectRepository(Category)
    private readonly categoryRepo: Repository<Category>,
  ) {}

  async create(dto: CreateCategoryDto) {
    const name = dto.name.trim();
    const slug = this.toSlug(name);

    const exists = await this.categoryRepo.findOne({ where: { slug } });
    if (exists) {
      throw new BadRequestException('A category with this name already exists');
    }

    const category = await this.categoryRepo.save(
      this.categoryRepo.create({
        name,
        slug,
        status: dto.status,
        featured: dto.featured ?? false,
      }),
    );

    return newResponse(201, 'Category created successfully', category);
  }

  async findAll(q = '', limit = 20, page = 1) {
    const safeLimit = Math.min(100, Math.max(1, Number(limit) || 20));
    const safePage = Math.max(1, Number(page) || 1);
    const query = q.trim();

    const qb = this.categoryRepo
      .createQueryBuilder('category')
      .loadRelationCountAndMap('category.productCount', 'category.products');

    if (query) {
      qb.where('category.name LIKE :query OR category.slug LIKE :query', {
        query: `%${query}%`,
      });
    }

    const [categories, total] = await qb
      .orderBy('category.updatedAt', 'DESC')
      .skip((safePage - 1) * safeLimit)
      .take(safeLimit)
      .getManyAndCount();

    return newResponse(200, 'Categories retrieved successfully', {
      categories,
      page: safePage,
      limit: safeLimit,
      total,
      hasMore: safePage * safeLimit < total,
    });
  }

  async findOne(id: string) {
    const category = await this.categoryRepo
      .createQueryBuilder('category')
      .loadRelationCountAndMap('category.productCount', 'category.products')
      .where('category.id = :id', { id })
      .getOne();

    if (!category) {
      throw new NotFoundException('Category not found');
    }

    return newResponse(200, 'Category retrieved successfully', category);
  }

  async update(id: string, dto: UpdateCategoryDto) {
    const category = await this.categoryRepo.findOne({ where: { id } });
    if (!category) {
      throw new NotFoundException('Category not found');
    }

    if (dto.name !== undefined) {
      const name = dto.name.trim();
      const slug = this.toSlug(name);

      const duplicate = await this.categoryRepo.findOne({
        where: { slug, id: Not(id) },
      });

      if (duplicate) {
        throw new BadRequestException('A category with this name already exists');
      }

      category.name = name;
      category.slug = slug;
    }

    if (dto.status !== undefined) category.status = dto.status;
    if (dto.featured !== undefined) category.featured = dto.featured;

    const saved = await this.categoryRepo.save(category);
    return newResponse(200, 'Category updated successfully', saved);
  }

  async delete(id: string) {
    const category = await this.categoryRepo.findOne({ where: { id } });
    if (!category) {
      throw new NotFoundException('Category not found');
    }

    await this.categoryRepo.remove(category);
    return newResponse(200, 'Category deleted successfully');
  }

  private toSlug(name: string) {
    return slugify(name, {
      lower: true,
      strict: true,
      trim: true,
    });
  }
}

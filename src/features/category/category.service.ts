import { In, Repository } from 'typeorm';
import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { Category } from 'src/database/entities/category.entity';
import { CreateCategoryDto } from './dto/create-category.dto';
import { Product } from 'src/database/entities/product.entity';
import { UpdateCategoryDto } from './dto/update-category.dto';
import handleError from 'src/utils/handleError';
import newResponse from 'src/utils/newResponse';
import slugify from 'slugify';
import { InjectRepository } from '@nestjs/typeorm';

@Injectable()
export class CategoryService {
  constructor(
    @InjectRepository(Category)
    private readonly categoryRepo: Repository<Category>,

    @InjectRepository(Product)
    private readonly productRepo: Repository<Product>,
  ) {}

  async create(dto: CreateCategoryDto) {
    try {
      const exists = await this.categoryRepo.findOne({
        where: { name: dto.name },
      });

      if (exists)
        throw new BadRequestException(
          'Category with same name already exists...',
        );

      const slug = slugify(dto.name, {
        lower: true,
        strict: true,
        trim: true,
      });

      const category = this.categoryRepo.create({
        name: dto.name,
        slug,
        featured: dto.featured ?? false,
        status: 'hidden',
      });

      if (dto.products) {
        const products = await this.productRepo.find({
          where: { id: In(dto.products) },
        });

        if (products.length !== dto.products.length) {
          throw new NotFoundException('Some products were not found');
        }

        category.products = products;
      }

      await this.categoryRepo.save(category);

      return newResponse(201, 'Category created successfully');
    } catch (e) {
      handleError(e);
    }
  }

  async findAll(q: string, limit: number, page: number) {
    try {
      let categoriesQ = this.categoryRepo
        .createQueryBuilder('c')
        .leftJoinAndSelect('c.products', 'products');

      if (q)
        categoriesQ = categoriesQ.where(
          'c.name like :query or c.slug like :query',
          {
            query: `%${q}%`,
          },
        );

      const [categories, total] = await categoriesQ
        .orderBy('c.updatedAt', 'DESC')
        .skip((page - 1) * limit)
        .take(limit)
        .getManyAndCount();

      return newResponse(200, 'retreived categories successfully', {
        categories,
        page,
        limit,
        total,
        hasMore: page * limit < total,
      });
    } catch (e) {
      handleError(e);
    }
  }

  async findOne(id: string) {
    try {
      const cateogry = await this.categoryRepo.findOne({
        where: { id: id },
        relations: ['products'],
      });

      if (!cateogry) throw new NotFoundException('Category not found');

      return newResponse(200, 'Successfully retreived cateogry', cateogry);
    } catch (e) {
      handleError(e);
    }
  }

  async update(id: string, updateCategoryDto: UpdateCategoryDto) {
    console.log(updateCategoryDto);
    try {
      const category = await this.categoryRepo.findOne({ where: { id: id } });

      if (updateCategoryDto.name) {
        const exists = await this.categoryRepo.findOne({
          where: { name: updateCategoryDto.name },
        });

        if (exists)
          throw new BadRequestException(
            'Category with same name already exists...',
          );

        const newSlug = slugify(updateCategoryDto.name, {
          lower: true,
          strict: true,
          trim: true,
        });

        category.slug = newSlug;
      }

      if (updateCategoryDto.products) {
        const products = await this.productRepo.find({
          where: { id: In(updateCategoryDto.products) },
        });

        if (products.length !== updateCategoryDto.products.length)
          throw new NotFoundException('Some products were not found');

        category.products = products;
      }

      const { products, ...rest } = updateCategoryDto;
      Object.assign(category, rest);

      await this.categoryRepo.save(category);

      return newResponse(200, 'Category updated successfully');
    } catch (e) {
      handleError(e);
    }
  }

  async delete(id: string) {
    try {
      const category = await this.categoryRepo.findOne({ where: { id: id } });

      if (!category) throw new NotFoundException('Category not found');

      await this.categoryRepo.remove(category);

      return newResponse(200, 'Category deleted successfully');
    } catch (e) {
      handleError(e);
    }
  }
}

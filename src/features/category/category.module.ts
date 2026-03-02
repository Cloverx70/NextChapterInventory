import { Category } from 'src/database/entities/category.entity';
import { CategoryController } from './category.controller';
import { CategoryService } from './category.service';
import { Module } from '@nestjs/common';
import { Product } from 'src/database/entities/product.entity';
import { TypeOrmModule } from '@nestjs/typeorm';

@Module({
  imports: [TypeOrmModule.forFeature([Product, Category])],
  controllers: [CategoryController],
  providers: [CategoryService],
})
export class CategoryModule {}

import { Category } from 'src/database/entities/category.entity';
import { Module } from '@nestjs/common';
import { Product } from 'src/database/entities/product.entity';
import { ProductController } from './product.controller';
import { ProductService } from './product.service';
import { S3Module } from 'src/utils/S3/s3.module';
import { TypeOrmModule } from '@nestjs/typeorm';

@Module({
  imports: [TypeOrmModule.forFeature([Product, Category]), S3Module],
  controllers: [ProductController],
  providers: [ProductService],
})
export class ProductModule {}

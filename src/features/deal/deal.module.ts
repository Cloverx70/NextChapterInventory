import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { Category } from 'src/database/entities/category.entity';
import { Deal } from 'src/database/entities/deal.entity';
import { Product } from 'src/database/entities/product.entity';
import { DealController } from './deal.controller';
import { DealService } from './deal.service';

@Module({
  imports: [TypeOrmModule.forFeature([Deal, Product, Category])],
  controllers: [DealController],
  providers: [DealService],
  exports: [DealService],
})
export class DealModule {}

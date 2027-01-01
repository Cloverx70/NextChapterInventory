import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Category } from 'src/database/entities/category.entity';
import { Deal } from 'src/database/entities/deal.entity';
import { Product } from 'src/database/entities/product.entity';
import { StoreController } from './store.controller';
import { StoreService } from './store.service';

@Module({
  imports: [TypeOrmModule.forFeature([Product, Category, Deal])],
  controllers: [StoreController],
  providers: [StoreService],
})
export class StoreModule {}

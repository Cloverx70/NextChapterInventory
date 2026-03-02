import { BogoDealHandler } from './handlers/BogoDeal.handler';
import { Category } from 'src/database/entities/category.entity';
import { Deal } from 'src/database/entities/deal.entity';
import { DealController } from './deal.controller';
import { DealService } from '../deal/deal.service';
import { Module } from '@nestjs/common';
import { PercentDealHandler } from './handlers/PercentDeal.handler';
import { Product } from 'src/database/entities/product.entity';
import { PromoDealHandler } from './handlers/PromoDeal.handler';
import { QuantityPriceDealHandler } from './handlers/QuantityPriceDeal.handler';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ValidateStartEndTimePipe } from 'src/pipes/validate-start-end-time.pipe';

@Module({
  imports: [TypeOrmModule.forFeature([Deal, Product, Category])],
  controllers: [DealController],
  providers: [
    DealService,
    BogoDealHandler,
    PercentDealHandler,
    PromoDealHandler,
    QuantityPriceDealHandler,
  ],
})
export class DealModule {}

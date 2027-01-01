import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { Category } from 'src/database/entities/category.entity';
import { Deal } from 'src/database/entities/deal.entity';
import { Order } from 'src/database/entities/order.entity';
import { OrderStatusHistory } from 'src/database/entities/order-status-history.entity';
import { Product } from 'src/database/entities/product.entity';
import { Shipment } from 'src/database/entities/shipment.entity';
import { ShipmentStatusHistory } from 'src/database/entities/shipment-status-history.entity';
import { DashboardController } from './dashboard.controller';
import { DashboardService } from './dashboard.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Product,
      Category,
      Deal,
      Order,
      OrderStatusHistory,
      Shipment,
      ShipmentStatusHistory,
    ]),
  ],
  controllers: [DashboardController],
  providers: [DashboardService],
})
export class DashboardModule {}

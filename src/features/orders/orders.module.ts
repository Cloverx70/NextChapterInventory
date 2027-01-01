import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { Order } from '../../database/entities/order.entity';
import { OrderItem } from '../../database/entities/order-item.entity';
import { OrderStatusHistory } from '../../database/entities/order-status-history.entity';
import { Product } from '../../database/entities/product.entity';
import { Shipment } from '../../database/entities/shipment.entity';
import { ShipmentStatusHistory } from '../../database/entities/shipment-status-history.entity';
import { ShippingMethod } from '../../database/entities/shipping-method.entity';
import { ShippingZone } from '../../database/entities/shipping-zone.entity';
import { ShippingZoneRate } from '../../database/entities/shipping-zone-rate.entity';
import { OrdersController } from './orders.controller';
import { OrdersService } from './orders.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Order,
      OrderItem,
      OrderStatusHistory,
      Product,
      Shipment,
      ShipmentStatusHistory,
      ShippingMethod,
      ShippingZone,
      ShippingZoneRate,
    ]),
  ],
  controllers: [OrdersController],
  providers: [OrdersService],
  exports: [OrdersService],
})
export class OrdersModule {}

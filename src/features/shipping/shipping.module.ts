import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { Order } from '../../database/entities/order.entity';
import { OrderStatusHistory } from '../../database/entities/order-status-history.entity';
import { Shipment } from '../../database/entities/shipment.entity';
import { ShipmentStatusHistory } from '../../database/entities/shipment-status-history.entity';
import { ShippingMethod } from '../../database/entities/shipping-method.entity';
import { ShippingZone } from '../../database/entities/shipping-zone.entity';
import { ShippingZoneRate } from '../../database/entities/shipping-zone-rate.entity';
import { ShippingController } from './shipping.controller';
import { ShippingService } from './shipping.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Order,
      OrderStatusHistory,
      Shipment,
      ShipmentStatusHistory,
      ShippingMethod,
      ShippingZone,
      ShippingZoneRate,
    ]),
  ],
  controllers: [ShippingController],
  providers: [ShippingService],
  exports: [ShippingService],
})
export class ShippingModule {}

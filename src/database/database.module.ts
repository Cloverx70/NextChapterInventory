import { Category } from './entities/category.entity';
import { ConfigService } from '@nestjs/config';
import { Deal } from './entities/deal.entity';
import { Module } from '@nestjs/common';
import { Order } from './entities/order.entity';
import { OrderItem } from './entities/order-item.entity';
import { OrderStatusHistory } from './entities/order-status-history.entity';
import { Product } from './entities/product.entity';
import { Shipment } from './entities/shipment.entity';
import { ShipmentStatusHistory } from './entities/shipment-status-history.entity';
import { ShippingMethod } from './entities/shipping-method.entity';
import { ShippingZone } from './entities/shipping-zone.entity';
import { ShippingZoneRate } from './entities/shipping-zone-rate.entity';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from './entities/user.entity';

@Module({
  imports: [
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'mysql',
        host: config.get('DB_HOST'),
        port: config.get<number>('DB_PORT'),
        username: config.get('DB_USER'),
        password: config.get('DB_PASS'),
        database: config.get('DB_NAME'),
        entities: [
          User,
          Product,
          Category,
          Deal,
          Order,
          OrderItem,
          OrderStatusHistory,
          ShippingMethod,
          ShippingZone,
          ShippingZoneRate,
          Shipment,
          ShipmentStatusHistory,
        ],
        synchronize: true,
      }),
    }),
  ],
})
export class DatabaseModule {}

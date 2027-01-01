import {
  ThrottlerGuard,
  ThrottlerModule,
  minutes,
  seconds,
} from '@nestjs/throttler';

import { APP_GUARD } from '@nestjs/core';
import { AuthModule } from './features/auth/auth.module';
import { CategoryModule } from './features/category/category.module';
import { ConfigModule } from '@nestjs/config';
import { DashboardModule } from './features/dashboard/dashboard.module';
import { DatabaseModule } from './database/database.module';
import { DealModule } from './features/deal/deal.module';
import { JwtGuard } from './features/auth/guards/jwt.guard';
import { Module } from '@nestjs/common';
import { OrdersModule } from './features/orders/orders.module';
import { ProductModule } from './features/product/product.module';
import { RolesGuard } from './features/auth/guards/roles.guard';
import { ShippingModule } from './features/shipping/shipping.module';
import { StoreModule } from './features/store/store.module';

@Module({
  imports: [
    ThrottlerModule.forRoot([
      {
        name: 'short',
        ttl: seconds(1),
        limit: 10,
      },
      {
        name: 'medium',
        ttl: seconds(10),
        limit: 50,
      },
      {
        name: 'long',
        ttl: minutes(1),
        limit: 200,
      },
    ]),

    ConfigModule.forRoot({ isGlobal: true }),
    DatabaseModule,
    AuthModule,
    ProductModule,
    CategoryModule,
    DealModule,
    ShippingModule,
    OrdersModule,
    DashboardModule,
    StoreModule,
  ],
  controllers: [],
  providers: [
    { provide: APP_GUARD, useClass: JwtGuard },
    { provide: APP_GUARD, useClass: RolesGuard },
    { provide: APP_GUARD, useClass: ThrottlerGuard },
  ],
})
export class AppModule {}

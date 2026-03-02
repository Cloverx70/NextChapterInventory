import { CategoryModule } from './features/category/category.module';
import { ConfigModule } from '@nestjs/config';
import { DatabaseModule } from './database/database.module';
import { DealModule } from './features/deal/deal.module';
import { Module } from '@nestjs/common';
import { ProductModule } from './features/product/product.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),

    DatabaseModule,
    ProductModule,
    CategoryModule,
    DealModule,
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}

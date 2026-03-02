import { Deal, DealType } from 'src/database/entities/deal.entity';

import { CreateDealDto } from '../dto/create-deal.dto';
import { DealTypeHandler } from '../interfaces/DealTypeHandler';
import { Injectable } from '@nestjs/common';

@Injectable()
export class QuantityPriceDealHandler implements DealTypeHandler {
  readonly type = DealType.QUANTITY_PRICE;

  async validate(dto: CreateDealDto): Promise<void> {}

  async applyToEntity(deal: Deal, dto: CreateDealDto): Promise<void> {
    deal.config = dto.config;
  }
}

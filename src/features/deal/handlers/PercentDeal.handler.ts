import { BadRequestException, Injectable } from '@nestjs/common';
import { Deal, DealType } from 'src/database/entities/deal.entity';

import { CreateDealDto } from '../dto/create-deal.dto';
import { DealTypeHandler } from '../interfaces/DealTypeHandler';
import { DealUpsertInput } from '../interfaces/DealUpsertInput';

@Injectable()
export class PercentDealHandler implements DealTypeHandler {
  readonly type = DealType.PERCENT_OFF;

  async validate(dto: DealUpsertInput): Promise<void> {}

  async applyToEntity(deal: Deal, dto: DealUpsertInput): Promise<void> {
    deal.config = dto.config;
  }
}

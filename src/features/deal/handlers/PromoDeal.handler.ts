import { BadRequestException, Injectable } from '@nestjs/common';
import { Deal, DealType } from 'src/database/entities/deal.entity';

import { CreateDealDto } from '../dto/create-deal.dto';
import { DealTypeHandler } from '../interfaces/DealTypeHandler';

@Injectable()
export class PromoDealHandler implements DealTypeHandler {
  readonly type = DealType.PROMO_CODE;

  async validate(dto: CreateDealDto): Promise<void> {
    const c = dto.config as any;

    const code: string = c.code;

    if (code.length > 20)
      throw new BadRequestException('code length cannot exceed 20 character');
  }
  async applyToEntity(deal: Deal, dto: CreateDealDto): Promise<void> {
    deal.config = dto.config;
  }
}

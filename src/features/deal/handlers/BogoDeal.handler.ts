import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Deal, DealType } from 'src/database/entities/deal.entity';
import { In, Repository } from 'typeorm';
import { DealTypeHandler } from '../interfaces/DealTypeHandler';
import { CreateDealDto } from '../dto/create-deal.dto';
import { BogoConfigDto } from '../dto/config/bogo-config.dto';
import { Product } from 'src/database/entities/product.entity';
import { DealUpsertInput } from '../interfaces/DealUpsertInput';

@Injectable()
export class BogoDealHandler implements DealTypeHandler {
  readonly type = DealType.BOGO;

  constructor(
    @InjectRepository(Deal) private readonly dealRepo: Repository<Deal>,
    @InjectRepository(Product)
    private readonly productRepo: Repository<Product>,
  ) {}

  async validate(dto: DealUpsertInput): Promise<void> {
    const c = dto.config as any;
    if (c.getPercentOff != null && Number(c.getPercentOff) > 100)
      throw new BadRequestException('getPercentOff cannot exceed 100');

    const ids = [...new Set([c.buyProductId, c.getProductId])];
    const found = await this.productRepo.find({ where: { id: In(ids) } });
    if (found.length !== ids.length) {
      throw new NotFoundException('Buy/Get product not found');
    }
  }
  async applyToEntity(deal: Deal, dto: DealUpsertInput): Promise<void> {
    deal.config = dto.config;
  }
}

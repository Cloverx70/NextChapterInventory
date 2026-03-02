import { CreateDealDto } from './dto/create-deal.dto';
import { Deal, DealType } from 'src/database/entities/deal.entity';
import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { EntityManager, In, Repository } from 'typeorm';
import { UpdateDealDto } from './dto/update-deal.dto';
import handleError from 'src/utils/handleError';
import { InjectRepository } from '@nestjs/typeorm';
import newResponse from 'src/utils/newResponse';
import { Product } from 'src/database/entities/product.entity';
import { Category } from 'src/database/entities/category.entity';
import { BogoConfigDto } from './dto/config/bogo-config.dto';
import { DealTypeHandler } from './interfaces/DealTypeHandler';
import { BogoDealHandler } from './handlers/BogoDeal.handler';
import { DealUpsertInput } from './interfaces/DealUpsertInput';
import { String } from 'aws-sdk/clients/appstream';
import { Console } from 'console';
import { PromoDealHandler } from './handlers/PromoDeal.handler';
import { PercentDealHandler } from './handlers/PercentDeal.handler';
import { QuantityPriceDealHandler } from './handlers/QuantityPriceDeal.handler';

@Injectable()
export class DealService {
  private handlers: Map<DealType, DealTypeHandler>;

  constructor(
    @InjectRepository(Deal) private readonly dealRepo: Repository<Deal>,
    @InjectRepository(Product)
    private readonly productRepo: Repository<Product>,
    @InjectRepository(Category)
    private readonly categoryRepo: Repository<Category>,
    bogo: BogoDealHandler,
    promo: PromoDealHandler,
    percent: PercentDealHandler,
    quantityprice: QuantityPriceDealHandler,
  ) {
    this.handlers = new Map<DealType, DealTypeHandler>([
      [bogo.type, bogo],
      [promo.type, promo],
      [percent.type, percent],
      [quantityprice.type, quantityprice],
    ]);
  }

  async create(createDealDto: CreateDealDto) {
    try {
      console.log(this.handlers);
      const handler = this.handlers.get(createDealDto.type);
      if (!handler) throw new BadRequestException('invalid handler type');

      await this.dealRepo.manager.transaction(async (em) => {
        const dealRepo = em.getRepository(Deal);

        const { config, ...dto } = createDealDto;

        const deal = dealRepo.create({
          ...dto,
        });

        await this.applyScope(em, deal, {
          scope: createDealDto.scope ?? deal.scope,
          scopeIds: createDealDto.scopeIds,
          type: createDealDto.type,
          config: createDealDto.config,
        });

        await handler.validate({
          type: createDealDto.type,
          config: createDealDto.config,
        });

        await handler.applyToEntity(deal, {
          type: createDealDto.type,
          config: createDealDto.config,
        });

        await dealRepo.save(deal);
      });

      return newResponse(201, 'Deal created successfully');
    } catch (e) {
      handleError(e);
    }
  }

  private async applyScope(
    em: EntityManager,
    deal: Deal,
    dto: DealUpsertInput,
  ) {
    const productRepo = em.getRepository(Product);
    const categoryRepo = em.getRepository(Category);

    if (dto.scopeIds && dto.scopeIds.length > 0) {
      if (dto.scope === 'products') {
        const products = await productRepo.find({
          where: { id: In(dto.scopeIds) },
        });

        if (!products || products.length === 0)
          throw new NotFoundException('some products were not found');

        deal.products = products;
        deal.categories = [];
      }

      if (dto.scope === 'categories') {
        const categories = await categoryRepo.find({
          where: { id: In(dto.scopeIds) },
        });

        if (!categories || categories.length === 0)
          throw new NotFoundException('some categories were not found');

        deal.categories = categories;
        deal.products = [];
      }
    }
  }

  async findAll(q: string, limit: number, page: number) {
    try {
      let dealsQ = this.dealRepo
        .createQueryBuilder('d')
        .leftJoinAndSelect('d.categories', 'categories')
        .leftJoinAndSelect('d.products', 'products');

      if (q)
        dealsQ = dealsQ.where(
          'd.title like :query or d.benefit like :query or d.trigger like :query',
          { query: `%${q}%` },
        );

      const [deals, total] =
        limit && page
          ? await dealsQ
              .orderBy('d.updatedAt', 'DESC')
              .skip((page - 1) * limit)
              .take(limit)
              .getManyAndCount()
          : await dealsQ.getManyAndCount();

      return newResponse(200, 'Retreived deals successfully', {
        deals,
        page,
        limit,
        total,
        hasMore: page * limit < total,
      });
    } catch (e) {
      handleError(e);
    }
  }

  async findOne(id: string) {
    try {
      const deal = await this.dealRepo.findOne({ where: { id: id } });

      if (!deal) throw new NotFoundException('Deal not found');

      return newResponse(200, 'Deal was not found', deal);
    } catch (e) {
      handleError(e);
    }
  }

  async update(id: string, updateDealDto: UpdateDealDto) {
    try {
      await this.dealRepo.manager.transaction(async (em) => {
        const dealRepo = em.getRepository(Deal);

        const deal = await dealRepo.findOne({
          where: { id },
          relations: { products: true, categories: true },
        });

        if (!deal) throw new NotFoundException('Deal was not found');

        const typeChanged =
          updateDealDto.type != null && updateDealDto.type !== deal.type;

        const finalType = updateDealDto.type ?? deal.type;

        const finalConfig = typeChanged
          ? (() => {
              if (!updateDealDto.config)
                throw new BadRequestException(
                  'config is required when changing deal type',
                );
              return updateDealDto.config;
            })()
          : (updateDealDto.config ?? deal.config);

        const handler = this.handlers.get(finalType);
        if (!handler) throw new BadRequestException('Invalid handler type');

        await this.applyScope(em, deal, {
          scope: updateDealDto.scope ?? deal.scope,
          scopeIds: updateDealDto.scopeIds,
          type: finalType,
          config: finalConfig,
        });

        await handler.validate({ type: finalType, config: finalConfig });
        await handler.applyToEntity(deal, {
          type: finalType,
          config: finalConfig,
        });

        const { config, ...rest } = updateDealDto as any;
        Object.assign(deal, rest);

        await dealRepo.save(deal);
      });

      return newResponse(200, 'Deal updated successfully');
    } catch (e) {
      handleError(e);
    }
  }

  async remove(id: String) {
    try {
      const deal = await this.dealRepo.findOne({ where: { id: id } });

      if (!deal) throw new NotFoundException('Deal not found');

      await this.dealRepo.remove(deal);

      return newResponse(200, 'Deal deleted successfully');
    } catch (e) {
      handleError(e);
    }
  }
}

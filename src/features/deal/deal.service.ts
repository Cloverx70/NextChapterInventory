import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';

import { Category } from 'src/database/entities/category.entity';
import {
  Deal,
  DealScope,
  DealStatus,
  DealType,
} from 'src/database/entities/deal.entity';
import { Product } from 'src/database/entities/product.entity';
import newResponse from 'src/utils/newResponse';
import { CreateDealDto } from './dto/create-deal.dto';
import { UpdateDealDto } from './dto/update-deal.dto';

type Currency = '$' | '€';

type EffectiveDealStatus = 'draft' | 'paused' | 'scheduled' | 'active' | 'expired';

@Injectable()
export class DealService {
  constructor(
    @InjectRepository(Deal)
    private readonly dealRepo: Repository<Deal>,
    @InjectRepository(Product)
    private readonly productRepo: Repository<Product>,
    @InjectRepository(Category)
    private readonly categoryRepo: Repository<Category>,
  ) {}

  async create(dto: CreateDealDto) {
    const normalized = await this.normalizeAndValidate(dto);

    const deal = this.dealRepo.create({
      title: dto.title.trim(),
      description: dto.description?.trim() || null,
      type: dto.type,
      scope: normalized.scope,
      config: normalized.config,
      priority: dto.priority,
      status: dto.status,
      stackable: dto.stackable,
      start: dto.start ? new Date(dto.start) : null,
      end: dto.end ? new Date(dto.end) : null,
      products: normalized.products,
      categories: normalized.categories,
    });

    const saved = await this.dealRepo.save(deal);
    return newResponse(201, 'Deal created successfully', this.serialize(saved));
  }

  async findAll(q = '', limit = 20, page = 1) {
    const safeLimit = Math.min(100, Math.max(1, Number(limit) || 20));
    const safePage = Math.max(1, Number(page) || 1);
    const query = q.trim();

    const qb = this.dealRepo
      .createQueryBuilder('deal')
      .leftJoinAndSelect('deal.products', 'products')
      .leftJoinAndSelect('deal.categories', 'categories');

    if (query) {
      qb.where(
        'deal.title LIKE :query OR deal.description LIKE :query OR deal.type LIKE :query',
        { query: `%${query}%` },
      );
    }

    const [deals, total] = await qb
      .orderBy('deal.priority', 'DESC')
      .addOrderBy('deal.updatedAt', 'DESC')
      .skip((safePage - 1) * safeLimit)
      .take(safeLimit)
      .getManyAndCount();

    return newResponse(200, 'Deals retrieved successfully', {
      deals: deals.map((deal) => this.serialize(deal)),
      page: safePage,
      limit: safeLimit,
      total,
      hasMore: safePage * safeLimit < total,
    });
  }

  async findOne(id: string) {
    const deal = await this.dealRepo.findOne({
      where: { id },
      relations: { products: true, categories: true },
    });

    if (!deal) throw new NotFoundException('Deal not found');
    return newResponse(200, 'Deal retrieved successfully', this.serialize(deal));
  }

  async update(id: string, dto: UpdateDealDto) {
    const deal = await this.dealRepo.findOne({
      where: { id },
      relations: { products: true, categories: true },
    });

    if (!deal) throw new NotFoundException('Deal not found');

    const merged: CreateDealDto = {
      title: dto.title ?? deal.title,
      description:
        dto.description !== undefined ? dto.description ?? undefined : deal.description ?? undefined,
      type: dto.type ?? deal.type,
      scope: dto.scope ?? deal.scope,
      config: dto.config ?? deal.config,
      targetIds:
        dto.targetIds ??
        (deal.scope === DealScope.PRODUCTS
          ? deal.products.map((product) => product.id)
          : deal.scope === DealScope.CATEGORIES
            ? deal.categories.map((category) => category.id)
            : []),
      priority: dto.priority ?? deal.priority,
      status: dto.status ?? deal.status,
      stackable: dto.stackable ?? deal.stackable,
      start:
        dto.start !== undefined
          ? dto.start
          : deal.start
            ? deal.start.toISOString()
            : null,
      end:
        dto.end !== undefined
          ? dto.end
          : deal.end
            ? deal.end.toISOString()
            : null,
    };

    const normalized = await this.normalizeAndValidate(merged, id);

    deal.title = merged.title.trim();
    deal.description = merged.description?.trim() || null;
    deal.type = merged.type;
    deal.scope = normalized.scope;
    deal.config = normalized.config;
    deal.priority = merged.priority;
    deal.status = merged.status;
    deal.stackable = merged.stackable;
    deal.start = merged.start ? new Date(merged.start) : null;
    deal.end = merged.end ? new Date(merged.end) : null;
    deal.products = normalized.products;
    deal.categories = normalized.categories;

    const saved = await this.dealRepo.save(deal);
    return newResponse(200, 'Deal updated successfully', this.serialize(saved));
  }

  async remove(id: string) {
    const deal = await this.dealRepo.findOne({ where: { id } });
    if (!deal) throw new NotFoundException('Deal not found');

    await this.dealRepo.remove(deal);
    return newResponse(200, 'Deal deleted successfully');
  }

  private async normalizeAndValidate(dto: CreateDealDto, currentDealId?: string) {
    this.validateSchedule(dto.start, dto.end);

    let scope = dto.scope;
    const config = { ...dto.config };
    let targetIds = [...(dto.targetIds ?? [])];

    if (dto.type === DealType.BOGO) {
      scope = DealScope.PRODUCTS;
      const buyProductId = this.requiredString(config, 'buyProductId');
      const getProductId = this.requiredString(config, 'getProductId');
      const buyQty = this.requiredInteger(config, 'buyQty', 1);
      const getQty = this.requiredInteger(config, 'getQty', 1);
      const getPercentOff = this.optionalNumber(config, 'getPercentOff', 100);

      if (getPercentOff < 0 || getPercentOff > 100) {
        throw new BadRequestException('BOGO getPercentOff must be between 0 and 100');
      }

      config.buyQty = buyQty;
      config.getQty = getQty;
      config.getPercentOff = getPercentOff;
      targetIds = [...new Set([buyProductId, getProductId])];
    }

    if (dto.type === DealType.QUANTITY_PRICE) {
      if (scope !== DealScope.PRODUCTS) {
        throw new BadRequestException('Quantity-price deals must target products');
      }

      if (targetIds.length !== 1) {
        throw new BadRequestException('Quantity-price deals must target exactly one product');
      }

      const tiers = Array.isArray(config.tiers) ? config.tiers : [];
      if (tiers.length === 0) {
        throw new BadRequestException('At least one quantity-price tier is required');
      }

      const normalizedTiers = tiers.map((raw, index) => {
        const tier = raw as Record<string, unknown>;
        const minQty = this.requiredInteger(tier, 'minQty', 2);
        const unitPrice = this.requiredNumber(tier, 'unitPrice', 0.01);
        return { minQty, unitPrice, index };
      });

      normalizedTiers.sort((a, b) => a.minQty - b.minQty);
      const duplicateQty = normalizedTiers.some(
        (tier, index) => index > 0 && tier.minQty === normalizedTiers[index - 1].minQty,
      );
      if (duplicateQty) {
        throw new BadRequestException('Quantity tiers cannot reuse the same minimum quantity');
      }

      config.tiers = normalizedTiers.map(({ minQty, unitPrice }) => ({ minQty, unitPrice }));
    }

    if (dto.type === DealType.PERCENT_OFF) {
      const percent = this.requiredNumber(config, 'percent', 0.01);
      if (percent > 100) {
        throw new BadRequestException('Percent discount cannot exceed 100');
      }
      config.percent = percent;
    }

    if (dto.type === DealType.PROMO_CODE) {
      const code = this.requiredString(config, 'code').trim().toUpperCase();
      if (code.length < 3 || code.length > 30) {
        throw new BadRequestException('Promo code must be between 3 and 30 characters');
      }

      const percent = this.requiredNumber(config, 'percent', 0.01);
      if (percent > 100) {
        throw new BadRequestException('Promo-code percent cannot exceed 100');
      }

      await this.assertPromoCodeUnique(code, currentDealId);
      config.code = code;
      config.percent = percent;
    }

    if (dto.type === DealType.AMOUNT_OFF) {
      scope = DealScope.CART;
      targetIds = [];
      config.amount = this.requiredNumber(config, 'amount', 0.01);
      config.currency = this.requiredCurrency(config, 'currency');
    }

    if (dto.type === DealType.CART_THRESHOLD) {
      scope = DealScope.CART;
      targetIds = [];
      config.minimumSubtotal = this.requiredNumber(config, 'minimumSubtotal', 0.01);
      config.currency = this.requiredCurrency(config, 'currency');
      const percent = this.requiredNumber(config, 'percent', 0.01);
      if (percent > 100) {
        throw new BadRequestException('Cart-threshold percent cannot exceed 100');
      }
      config.percent = percent;
    }

    if (scope === DealScope.CART) {
      targetIds = [];
    } else if (dto.type !== DealType.BOGO && targetIds.length === 0) {
      throw new BadRequestException(`Select at least one ${scope === DealScope.PRODUCTS ? 'product' : 'category'}`);
    }

    const { products, categories } = await this.resolveTargets(scope, targetIds);

    return { scope, config, products, categories };
  }

  private async resolveTargets(scope: DealScope, ids: string[]) {
    if (scope === DealScope.CART) {
      return { products: [], categories: [] };
    }

    if (scope === DealScope.PRODUCTS) {
      const products = await this.productRepo.find({ where: { id: In(ids) } });
      if (products.length !== new Set(ids).size) {
        throw new NotFoundException('One or more selected products were not found');
      }
      return { products, categories: [] };
    }

    const categories = await this.categoryRepo.find({ where: { id: In(ids) } });
    if (categories.length !== new Set(ids).size) {
      throw new NotFoundException('One or more selected categories were not found');
    }
    return { products: [], categories };
  }

  private validateSchedule(start?: string | null, end?: string | null) {
    if (!start || !end) return;
    if (new Date(end).getTime() < new Date(start).getTime()) {
      throw new BadRequestException('Deal end date must be after its start date');
    }
  }

  private async assertPromoCodeUnique(code: string, currentDealId?: string) {
    const qb = this.dealRepo
      .createQueryBuilder('deal')
      .where('deal.type = :type', { type: DealType.PROMO_CODE })
      .andWhere(
        "UPPER(JSON_UNQUOTE(JSON_EXTRACT(deal.config, '$.code'))) = :code",
        { code },
      );

    if (currentDealId) qb.andWhere('deal.id != :currentDealId', { currentDealId });

    const duplicate = await qb.getOne();
    if (duplicate) {
      throw new BadRequestException('This promo code is already in use');
    }
  }

  private serialize(deal: Deal) {
    const targetIds =
      deal.scope === DealScope.PRODUCTS
        ? (deal.products ?? []).map((product) => product.id)
        : deal.scope === DealScope.CATEGORIES
          ? (deal.categories ?? []).map((category) => category.id)
          : [];

    return {
      id: deal.id,
      title: deal.title,
      description: deal.description,
      type: deal.type,
      scope: deal.scope,
      config: deal.config,
      priority: deal.priority,
      status: deal.status,
      stackable: deal.stackable,
      start: deal.start,
      end: deal.end,
      createdAt: deal.createdAt,
      updatedAt: deal.updatedAt,
      targetIds,
      products: (deal.products ?? []).map((product) => ({
        id: product.id,
        title: product.title,
        sku: product.sku,
        ImageURL: product.ImageURL,
      })),
      categories: (deal.categories ?? []).map((category) => ({
        id: category.id,
        name: category.name,
        slug: category.slug,
      })),
      effectiveStatus: this.getEffectiveStatus(deal),
      summary: this.getSummary(deal),
    };
  }

  private getEffectiveStatus(deal: Deal): EffectiveDealStatus {
    if (deal.status === DealStatus.DRAFT) return 'draft';
    if (deal.status === DealStatus.PAUSED) return 'paused';

    const now = Date.now();
    if (deal.start && deal.start.getTime() > now) return 'scheduled';
    if (deal.end && deal.end.getTime() < now) return 'expired';
    return 'active';
  }

  private getSummary(deal: Deal) {
    const cfg = deal.config as Record<string, unknown>;

    switch (deal.type) {
      case DealType.PERCENT_OFF:
        return `${cfg.percent}% off`;
      case DealType.AMOUNT_OFF:
        return `${cfg.currency}${cfg.amount} off cart`;
      case DealType.BOGO:
        return `Buy ${cfg.buyQty}, get ${cfg.getQty} at ${cfg.getPercentOff}% off`;
      case DealType.QUANTITY_PRICE: {
        const tiers = Array.isArray(cfg.tiers) ? cfg.tiers : [];
        return `${tiers.length} quantity tier${tiers.length === 1 ? '' : 's'}`;
      }
      case DealType.PROMO_CODE:
        return `${cfg.code}: ${cfg.percent}% off`;
      case DealType.CART_THRESHOLD:
        return `${cfg.percent}% off over ${cfg.currency}${cfg.minimumSubtotal}`;
      default:
        return deal.title;
    }
  }

  private requiredString(source: Record<string, unknown>, key: string) {
    const value = source[key];
    if (typeof value !== 'string' || !value.trim()) {
      throw new BadRequestException(`${key} is required`);
    }
    return value;
  }

  private requiredNumber(source: Record<string, unknown>, key: string, min: number) {
    const value = Number(source[key]);
    if (!Number.isFinite(value) || value < min) {
      throw new BadRequestException(`${key} must be at least ${min}`);
    }
    return value;
  }

  private optionalNumber(source: Record<string, unknown>, key: string, fallback: number) {
    if (source[key] == null || source[key] === '') return fallback;
    const value = Number(source[key]);
    if (!Number.isFinite(value)) {
      throw new BadRequestException(`${key} must be a number`);
    }
    return value;
  }

  private requiredInteger(source: Record<string, unknown>, key: string, min: number) {
    const value = Number(source[key]);
    if (!Number.isInteger(value) || value < min) {
      throw new BadRequestException(`${key} must be an integer of at least ${min}`);
    }
    return value;
  }

  private requiredCurrency(source: Record<string, unknown>, key: string): Currency {
    const value = source[key];
    if (value !== '$' && value !== '€') {
      throw new BadRequestException(`${key} must be $ or €`);
    }
    return value;
  }
}

import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Brackets, In, Repository } from 'typeorm';
import {
  Category,
  CategoryStatus,
} from 'src/database/entities/category.entity';
import {
  Deal,
  DealScope,
  DealStatus,
  DealType,
} from 'src/database/entities/deal.entity';
import { Product } from 'src/database/entities/product.entity';
import newResponse from 'src/utils/newResponse';
import { QuoteCartDto } from './dto/quote-cart.dto';

type Currency = '$' | '€';

type PublicProduct = {
  id: string;
  title: string;
  sku: string;
  ImageURL: string | null;
  stock: number;
  price: number;
  currency: Currency;
  availability: 'in-stock' | 'low-stock' | 'out-of-stock';
  category: null | {
    id: string;
    name: string;
    slug: string;
  };
};

type DealApplication = {
  deal: Deal;
  allocations: Map<string, number>;
  totalDiscountCents: number;
};

type QuoteLineInternal = {
  product: Product;
  publicProduct: PublicProduct;
  quantity: number;
  unitPriceCents: number;
  subtotalCents: number;
  discountCents: number;
  appliedDealIds: Set<string>;
};

@Injectable()
export class StoreService {
  private readonly lowStockThreshold = 5;

  constructor(
    @InjectRepository(Product)
    private readonly productRepo: Repository<Product>,
    @InjectRepository(Category)
    private readonly categoryRepo: Repository<Category>,
    @InjectRepository(Deal)
    private readonly dealRepo: Repository<Deal>,
  ) {}

  async home() {
    const [products, categories, deals] = await Promise.all([
      this.products({ q: '', limit: 10, page: 1 }),
      this.categories(),
      this.deals(),
    ]);

    return newResponse(200, 'Storefront home retrieved successfully', {
      latestBooks: products.data.products,
      categories: categories.data.categories.slice(0, 10),
      deals: deals.data.deals.slice(0, 6),
    });
  }

  async products(input: {
    q?: string;
    category?: string;
    deal?: string;
    limit?: number;
    page?: number;
  }) {
    const safeLimit = Math.min(50, Math.max(1, Number(input.limit) || 20));
    const safePage = Math.max(1, Number(input.page) || 1);
    const query = input.q?.trim() ?? '';

    const qb = this.productRepo
      .createQueryBuilder('product')
      .leftJoinAndSelect('product.category', 'category')
      .where('product.status != :inactive', { inactive: 'inactive' });

    if (query) {
      qb.andWhere(
        new Brackets((where) => {
          where
            .where('product.title LIKE :query', { query: `%${query}%` })
            .orWhere('product.sku LIKE :query', { query: `%${query}%` });
        }),
      );
    }

    if (input.category) {
      qb.andWhere('category.slug = :categorySlug', {
        categorySlug: input.category,
      });
    }

    if (input.deal) {
      const deal = await this.findActiveDealEntity(input.deal);

      if (deal.scope === DealScope.PRODUCTS) {
        const ids = deal.products.map((product) => product.id);
        if (ids.length === 0) {
          return newResponse(200, 'Products retrieved successfully', {
            products: [],
            page: safePage,
            limit: safeLimit,
            total: 0,
            hasMore: false,
          });
        }
        qb.andWhere('product.id IN (:...dealProductIds)', {
          dealProductIds: ids,
        });
      }

      if (deal.scope === DealScope.CATEGORIES) {
        const ids = deal.categories.map((category) => category.id);
        if (ids.length === 0) {
          return newResponse(200, 'Products retrieved successfully', {
            products: [],
            page: safePage,
            limit: safeLimit,
            total: 0,
            hasMore: false,
          });
        }
        qb.andWhere('category.id IN (:...dealCategoryIds)', {
          dealCategoryIds: ids,
        });
      }
    }

    const [products, total] = await qb
      .orderBy('product.updatedAt', 'DESC')
      .skip((safePage - 1) * safeLimit)
      .take(safeLimit)
      .getManyAndCount();

    return newResponse(200, 'Products retrieved successfully', {
      products: products.map((product) => this.serializeProduct(product)),
      page: safePage,
      limit: safeLimit,
      total,
      hasMore: safePage * safeLimit < total,
    });
  }

  async product(id: string) {
    const product = await this.productRepo.findOne({
      where: { id },
      relations: { category: true },
    });

    if (!product || !this.isPublicProduct(product)) {
      throw new NotFoundException('Book not found');
    }

    return newResponse(200, 'Product retrieved successfully', {
      product: this.serializeProduct(product),
    });
  }

  async categories() {
    const categories = await this.categoryRepo
      .createQueryBuilder('category')
      .loadRelationCountAndMap(
        'category.productCount',
        'category.products',
        'publicProduct',
        (qb) => qb.where('publicProduct.status != :inactive', { inactive: 'inactive' }),
      )
      .where('category.status = :status', { status: CategoryStatus.ACTIVE })
      .orderBy('category.featured', 'DESC')
      .addOrderBy('category.name', 'ASC')
      .getMany();

    return newResponse(200, 'Categories retrieved successfully', {
      categories: categories.map((category) => ({
        id: category.id,
        name: category.name,
        slug: category.slug,
        featured: category.featured,
        productCount: Number((category as Category & { productCount?: number }).productCount ?? 0),
      })),
    });
  }

  async category(slug: string) {
    const category = await this.categoryRepo.findOne({
      where: { slug, status: CategoryStatus.ACTIVE },
    });

    if (!category) {
      throw new NotFoundException('Category not found');
    }

    return newResponse(200, 'Category retrieved successfully', {
      category: {
        id: category.id,
        name: category.name,
        slug: category.slug,
        featured: category.featured,
      },
    });
  }

  async deals() {
    const deals = await this.getActiveDeals();

    return newResponse(200, 'Deals retrieved successfully', {
      deals: deals.map((deal) => this.serializeDeal(deal)),
    });
  }

  async deal(id: string) {
    const deal = await this.findActiveDealEntity(id);
    const eligibleProducts = await this.getEligibleProductsForDeal(deal, 12);

    return newResponse(200, 'Deal retrieved successfully', {
      deal: this.serializeDeal(deal),
      eligibleProducts,
    });
  }

  async quote(dto: QuoteCartDto) {
    const requested = this.normalizeRequestedItems(dto);
    const productIds = [...requested.keys()];

    const products = await this.productRepo.find({
      where: { id: In(productIds) },
      relations: { category: true },
    });

    if (products.length !== productIds.length) {
      throw new BadRequestException('One or more books in the cart no longer exist');
    }

    const productMap = new Map(products.map((product) => [product.id, product]));
    const lines: QuoteLineInternal[] = [];

    for (const productId of productIds) {
      const product = productMap.get(productId)!;
      const quantity = requested.get(productId)!;

      if (!this.isPublicProduct(product)) {
        throw new BadRequestException(`${product.title} is no longer available`);
      }

      if (quantity > Number(product.stock)) {
        throw new BadRequestException(
          `${product.title} only has ${product.stock} item${Number(product.stock) === 1 ? '' : 's'} available`,
        );
      }

      if (Number(product.stock) <= 0) {
        throw new BadRequestException(`${product.title} is out of stock`);
      }

      const publicProduct = this.serializeProduct(product);
      const unitPriceCents = this.toCents(publicProduct.price);

      lines.push({
        product,
        publicProduct,
        quantity,
        unitPriceCents,
        subtotalCents: unitPriceCents * quantity,
        discountCents: 0,
        appliedDealIds: new Set<string>(),
      });
    }

    const activeDeals = await this.getActiveDeals();
    const promoDeal = this.resolvePromoDeal(activeDeals, dto.promoCode);

    const eligibleDeals = activeDeals.filter((deal) => {
      if (deal.type !== DealType.PROMO_CODE) return true;
      return promoDeal?.id === deal.id;
    });

    const applications = eligibleDeals
      .map((deal) => this.calculateDealApplication(deal, lines))
      .filter((application): application is DealApplication => Boolean(application));

    const stackableApplications = applications
      .filter((application) => application.deal.stackable)
      .sort((a, b) => b.deal.priority - a.deal.priority);

    const bestNonStackable = applications
      .filter((application) => !application.deal.stackable)
      .sort((a, b) => {
        if (b.totalDiscountCents !== a.totalDiscountCents) {
          return b.totalDiscountCents - a.totalDiscountCents;
        }
        return b.deal.priority - a.deal.priority;
      })[0];

    const stackableSavings = this.simulateApplications(lines, stackableApplications);
    const selectedApplications =
      bestNonStackable && bestNonStackable.totalDiscountCents >= stackableSavings
        ? [bestNonStackable]
        : stackableApplications;

    this.applyApplications(lines, selectedApplications);

    const appliedDealIds = new Set<string>();
    lines.forEach((line) => line.appliedDealIds.forEach((id) => appliedDealIds.add(id)));

    const appliedDeals = activeDeals
      .filter((deal) => appliedDealIds.has(deal.id))
      .map((deal) => ({
        id: deal.id,
        title: deal.title,
        type: deal.type,
        summary: this.getDealSummary(deal),
      }));

    const totalsMap = new Map<Currency, { subtotal: number; discount: number; total: number }>();

    for (const line of lines) {
      const currency = line.publicProduct.currency;
      const current = totalsMap.get(currency) ?? { subtotal: 0, discount: 0, total: 0 };
      current.subtotal += line.subtotalCents;
      current.discount += line.discountCents;
      current.total += Math.max(0, line.subtotalCents - line.discountCents);
      totalsMap.set(currency, current);
    }

    return newResponse(200, 'Cart quoted successfully', {
      items: lines.map((line) => ({
        productId: line.publicProduct.id,
        title: line.publicProduct.title,
        ImageURL: line.publicProduct.ImageURL,
        quantity: line.quantity,
        currency: line.publicProduct.currency,
        unitPrice: this.fromCents(line.unitPriceCents),
        subtotal: this.fromCents(line.subtotalCents),
        discount: this.fromCents(line.discountCents),
        total: this.fromCents(Math.max(0, line.subtotalCents - line.discountCents)),
        appliedDealIds: [...line.appliedDealIds],
      })),
      appliedDeals,
      promoCode: promoDeal
        ? String((promoDeal.config as Record<string, unknown>).code ?? '')
        : null,
      totals: [...totalsMap.entries()].map(([currency, value]) => ({
        currency,
        subtotal: this.fromCents(value.subtotal),
        discount: this.fromCents(value.discount),
        total: this.fromCents(value.total),
      })),
    });
  }

  private normalizeRequestedItems(dto: QuoteCartDto) {
    const normalized = new Map<string, number>();

    for (const item of dto.items) {
      const next = (normalized.get(item.productId) ?? 0) + item.quantity;
      if (next > 99) {
        throw new BadRequestException('A single cart item cannot exceed 99 units');
      }
      normalized.set(item.productId, next);
    }

    return normalized;
  }

  private async getActiveDeals() {
    const now = new Date();

    return this.dealRepo
      .createQueryBuilder('deal')
      .leftJoinAndSelect('deal.products', 'products')
      .leftJoinAndSelect('deal.categories', 'categories')
      .where('deal.status = :status', { status: DealStatus.ACTIVE })
      .andWhere('(deal.start IS NULL OR deal.start <= :now)', { now })
      .andWhere('(deal.end IS NULL OR deal.end >= :now)', { now })
      .orderBy('deal.priority', 'DESC')
      .addOrderBy('deal.updatedAt', 'DESC')
      .getMany();
  }

  private async findActiveDealEntity(id: string) {
    const deals = await this.dealRepo.find({
      where: { id, status: DealStatus.ACTIVE },
      relations: { products: true, categories: true },
    });

    const deal = deals[0];
    if (!deal || !this.isDealCurrentlyActive(deal)) {
      throw new NotFoundException('Deal not found or no longer active');
    }

    return deal;
  }

  private isDealCurrentlyActive(deal: Deal) {
    const now = Date.now();
    if (deal.start && deal.start.getTime() > now) return false;
    if (deal.end && deal.end.getTime() < now) return false;
    return deal.status === DealStatus.ACTIVE;
  }

  private resolvePromoDeal(deals: Deal[], promoCode?: string) {
    const code = promoCode?.trim().toUpperCase();
    if (!code) return null;

    const deal = deals.find((candidate) => {
      if (candidate.type !== DealType.PROMO_CODE) return false;
      const candidateCode = String(
        (candidate.config as Record<string, unknown>).code ?? '',
      ).toUpperCase();
      return candidateCode === code;
    });

    if (!deal) {
      throw new BadRequestException('Promo code is invalid, expired, or unavailable');
    }

    return deal;
  }

  private calculateDealApplication(
    deal: Deal,
    lines: QuoteLineInternal[],
  ): DealApplication | null {
    const allocations = new Map<string, number>();
    const config = deal.config as Record<string, unknown>;

    if (deal.type === DealType.PERCENT_OFF || deal.type === DealType.PROMO_CODE) {
      const percent = Number(config.percent ?? 0);
      if (!Number.isFinite(percent) || percent <= 0) return null;

      for (const line of lines) {
        if (!this.dealMatchesProduct(deal, line.product)) continue;
        allocations.set(
          line.product.id,
          Math.round(line.subtotalCents * (Math.min(percent, 100) / 100)),
        );
      }
    }

    if (deal.type === DealType.QUANTITY_PRICE) {
      const targetLine = lines.find((line) => this.dealMatchesProduct(deal, line.product));
      if (!targetLine) return null;

      const tiers = Array.isArray(config.tiers)
        ? (config.tiers as Array<Record<string, unknown>>)
        : [];

      const eligibleTier = tiers
        .map((tier) => ({
          minQty: Number(tier.minQty),
          unitPrice: Number(tier.unitPrice),
        }))
        .filter(
          (tier) =>
            Number.isInteger(tier.minQty) &&
            tier.minQty <= targetLine.quantity &&
            Number.isFinite(tier.unitPrice),
        )
        .sort((a, b) => b.minQty - a.minQty)[0];

      if (!eligibleTier) return null;
      const tierPriceCents = this.toCents(eligibleTier.unitPrice);
      allocations.set(
        targetLine.product.id,
        Math.max(0, targetLine.unitPriceCents - tierPriceCents) * targetLine.quantity,
      );
    }

    if (deal.type === DealType.BOGO) {
      const buyProductId = String(config.buyProductId ?? '');
      const getProductId = String(config.getProductId ?? '');
      const buyQty = Number(config.buyQty ?? 0);
      const getQty = Number(config.getQty ?? 0);
      const getPercentOff = Number(config.getPercentOff ?? 100);

      if (buyQty < 1 || getQty < 1 || getPercentOff <= 0) return null;

      const buyLine = lines.find((line) => line.product.id === buyProductId);
      const getLine = lines.find((line) => line.product.id === getProductId);
      if (!buyLine || !getLine) return null;

      let eligibleGetQuantity = 0;
      if (buyProductId === getProductId) {
        const sets = Math.floor(getLine.quantity / (buyQty + getQty));
        eligibleGetQuantity = sets * getQty;
      } else {
        const sets = Math.floor(buyLine.quantity / buyQty);
        eligibleGetQuantity = Math.min(getLine.quantity, sets * getQty);
      }

      if (eligibleGetQuantity <= 0) return null;
      allocations.set(
        getLine.product.id,
        Math.round(
          getLine.unitPriceCents *
            eligibleGetQuantity *
            (Math.min(getPercentOff, 100) / 100),
        ),
      );
    }

    if (deal.type === DealType.AMOUNT_OFF) {
      const currency = config.currency as Currency;
      const amountCents = this.toCents(Number(config.amount ?? 0));
      if ((currency !== '$' && currency !== '€') || amountCents <= 0) return null;

      const eligible = lines.filter((line) => line.publicProduct.currency === currency);
      this.allocateFixedDiscount(eligible, Math.min(amountCents, this.sumSubtotals(eligible)), allocations);
    }

    if (deal.type === DealType.CART_THRESHOLD) {
      const currency = config.currency as Currency;
      const thresholdCents = this.toCents(Number(config.minimumSubtotal ?? 0));
      const percent = Number(config.percent ?? 0);
      if (
        (currency !== '$' && currency !== '€') ||
        thresholdCents <= 0 ||
        percent <= 0
      ) {
        return null;
      }

      const eligible = lines.filter((line) => line.publicProduct.currency === currency);
      const subtotal = this.sumSubtotals(eligible);
      if (subtotal < thresholdCents) return null;

      for (const line of eligible) {
        allocations.set(
          line.product.id,
          Math.round(line.subtotalCents * (Math.min(percent, 100) / 100)),
        );
      }
    }

    const totalDiscountCents = [...allocations.values()].reduce(
      (sum, value) => sum + Math.max(0, value),
      0,
    );

    if (totalDiscountCents <= 0) return null;

    return { deal, allocations, totalDiscountCents };
  }

  private simulateApplications(
    lines: QuoteLineInternal[],
    applications: DealApplication[],
  ) {
    const remaining = new Map(
      lines.map((line) => [line.product.id, line.subtotalCents]),
    );
    let total = 0;

    for (const application of applications) {
      for (const [productId, requestedDiscount] of application.allocations) {
        const available = Math.max(0, remaining.get(productId) ?? 0);
        const applied = Math.min(available, Math.max(0, requestedDiscount));
        if (applied <= 0) continue;
        remaining.set(productId, available - applied);
        total += applied;
      }
    }

    return total;
  }

  private applyApplications(
    lines: QuoteLineInternal[],
    applications: DealApplication[],
  ) {
    const lineMap = new Map(lines.map((line) => [line.product.id, line]));

    for (const application of applications) {
      let appliedAny = false;

      for (const [productId, requestedDiscount] of application.allocations) {
        const line = lineMap.get(productId);
        if (!line) continue;

        const remaining = Math.max(0, line.subtotalCents - line.discountCents);
        const applied = Math.min(remaining, Math.max(0, requestedDiscount));
        if (applied <= 0) continue;

        line.discountCents += applied;
        line.appliedDealIds.add(application.deal.id);
        appliedAny = true;
      }

      if (!appliedAny) continue;
    }
  }

  private allocateFixedDiscount(
    lines: QuoteLineInternal[],
    totalDiscountCents: number,
    allocations: Map<string, number>,
  ) {
    const subtotal = this.sumSubtotals(lines);
    if (subtotal <= 0 || totalDiscountCents <= 0) return;

    let remaining = totalDiscountCents;
    lines.forEach((line, index) => {
      const isLast = index === lines.length - 1;
      const share = isLast
        ? remaining
        : Math.min(
            remaining,
            Math.round(totalDiscountCents * (line.subtotalCents / subtotal)),
          );
      const applied = Math.min(line.subtotalCents, share);
      if (applied > 0) allocations.set(line.product.id, applied);
      remaining -= applied;
    });
  }

  private sumSubtotals(lines: QuoteLineInternal[]) {
    return lines.reduce((sum, line) => sum + line.subtotalCents, 0);
  }

  private dealMatchesProduct(deal: Deal, product: Product) {
    if (deal.scope === DealScope.CART) return true;

    if (deal.scope === DealScope.PRODUCTS) {
      return deal.products.some((target) => target.id === product.id);
    }

    const categoryId = product.category?.id;
    return Boolean(
      categoryId && deal.categories.some((target) => target.id === categoryId),
    );
  }

  private async getEligibleProductsForDeal(deal: Deal, limit: number) {
    const qb = this.productRepo
      .createQueryBuilder('product')
      .leftJoinAndSelect('product.category', 'category')
      .where('product.status != :inactive', { inactive: 'inactive' })
      .take(limit)
      .orderBy('product.updatedAt', 'DESC');

    if (deal.scope === DealScope.PRODUCTS) {
      const ids = deal.products.map((product) => product.id);
      if (ids.length === 0) return [];
      qb.andWhere('product.id IN (:...ids)', { ids });
    }

    if (deal.scope === DealScope.CATEGORIES) {
      const ids = deal.categories.map((category) => category.id);
      if (ids.length === 0) return [];
      qb.andWhere('category.id IN (:...ids)', { ids });
    }

    return (await qb.getMany()).map((product) => this.serializeProduct(product));
  }

  private serializeDeal(deal: Deal) {
    return {
      id: deal.id,
      title: deal.title,
      description: deal.description,
      type: deal.type,
      scope: deal.scope,
      config: deal.config,
      priority: deal.priority,
      stackable: deal.stackable,
      start: deal.start,
      end: deal.end,
      summary: this.getDealSummary(deal),
      products: (deal.products ?? []).map((product) => ({
        id: product.id,
        title: product.title,
        ImageURL: product.ImageURL ?? null,
      })),
      categories: (deal.categories ?? []).map((category) => ({
        id: category.id,
        name: category.name,
        slug: category.slug,
      })),
    };
  }

  private getDealSummary(deal: Deal) {
    const config = deal.config as Record<string, unknown>;

    switch (deal.type) {
      case DealType.PERCENT_OFF:
        return `${config.percent}% off`;
      case DealType.AMOUNT_OFF:
        return `${config.currency}${config.amount} off your cart`;
      case DealType.BOGO:
        return `Buy ${config.buyQty}, get ${config.getQty} at ${config.getPercentOff}% off`;
      case DealType.QUANTITY_PRICE: {
        const tiers = Array.isArray(config.tiers) ? config.tiers : [];
        return `${tiers.length} quantity pricing tier${tiers.length === 1 ? '' : 's'}`;
      }
      case DealType.PROMO_CODE:
        return `${config.code}: ${config.percent}% off`;
      case DealType.CART_THRESHOLD:
        return `${config.percent}% off over ${config.currency}${config.minimumSubtotal}`;
      default:
        return deal.title;
    }
  }

  private serializeProduct(product: Product): PublicProduct {
    const raw = product as Product & {
      costPrice?: number | string;
      sellingPrice?: number | string;
      wholesalePrice?: number | string;
      profitPrice?: number | string;
      totalPrice?: number | string | null;
    };

    const legacyCost = Number(raw.wholesalePrice ?? 0);
    const legacyProfit = Number(raw.profitPrice ?? 0);
    const price = Number(
      raw.sellingPrice ?? raw.totalPrice ?? legacyCost + legacyProfit,
    );
    const stock = Number(product.stock ?? 0);

    return {
      id: product.id,
      title: product.title,
      sku: product.sku,
      // AWS/storage behavior is intentionally untouched. The stored/returned
      // ImageURL value is passed through exactly as the Product model provides it.
      ImageURL: product.ImageURL ?? null,
      stock,
      price: Number.isFinite(price) ? Number(price.toFixed(2)) : 0,
      currency: product.currency as Currency,
      availability:
        stock <= 0
          ? 'out-of-stock'
          : stock <= this.lowStockThreshold
            ? 'low-stock'
            : 'in-stock',
      category: product.category
        ? {
            id: product.category.id,
            name: product.category.name,
            slug: product.category.slug,
          }
        : null,
    };
  }

  private isPublicProduct(product: Product) {
    return String(product.status) !== 'inactive';
  }

  private toCents(value: number) {
    return Math.round(Number(value) * 100);
  }

  private fromCents(value: number) {
    return Number((value / 100).toFixed(2));
  }
}

import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { randomBytes } from 'crypto';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, EntityManager, Repository } from 'typeorm';

import { Order } from '../../database/entities/order.entity';
import { OrderItem } from '../../database/entities/order-item.entity';
import { OrderStatusHistory } from '../../database/entities/order-status-history.entity';
import { Product } from '../../database/entities/product.entity';
import { Shipment } from '../../database/entities/shipment.entity';
import { ShipmentStatusHistory } from '../../database/entities/shipment-status-history.entity';
import { ShippingMethod } from '../../database/entities/shipping-method.entity';
import { ShippingZone } from '../../database/entities/shipping-zone.entity';
import { ShippingZoneRate } from '../../database/entities/shipping-zone-rate.entity';
import {
  ShipmentStatus,
  ShippingMethodStatus,
  ShippingZoneStatus,
} from '../shipping/dto/shipping.types';
import { CreateOrderDto, CreateOrderItemDto } from './dto/create-order.dto';
import { OrderQueryDto } from './dto/order-query.dto';
import { UpdateOrderDto } from './dto/update-order.dto';
import { UpdateOrderStatusDto } from './dto/update-order-status.dto';
import { UpdatePaymentStatusDto } from './dto/update-payment-status.dto';
import { OrderStatus, PaymentStatus } from './dto/order.types';

@Injectable()
export class OrdersService {
  constructor(
    @InjectRepository(Order)
    private readonly orderRepository: Repository<Order>,
    private readonly dataSource: DataSource,
  ) {}

  async getOrders(query: OrderQueryDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;

    const qb = this.orderRepository
      .createQueryBuilder('order')
      .leftJoinAndSelect('order.shippingMethod', 'shippingMethod')
      .leftJoinAndSelect('order.shippingZone', 'shippingZone')
      .leftJoinAndSelect('order.items', 'items')
      .orderBy('order.createdAt', 'DESC');

    if (query.search?.trim()) {
      const search = `%${query.search.trim().toLowerCase()}%`;

      qb.andWhere(
        `(
          LOWER(order.orderNumber) LIKE :search OR
          LOWER(order.customerName) LIKE :search OR
          LOWER(COALESCE(order.customerPhone, '')) LIKE :search OR
          LOWER(COALESCE(order.customerEmail, '')) LIKE :search OR
          LOWER(COALESCE(order.city, '')) LIKE :search
        )`,
        { search },
      );
    }

    if (query.status) {
      qb.andWhere('order.status = :status', { status: query.status });
    }

    if (query.paymentStatus) {
      qb.andWhere('order.paymentStatus = :paymentStatus', {
        paymentStatus: query.paymentStatus,
      });
    }

    qb.skip((page - 1) * limit).take(limit);

    const [items, total] = await qb.getManyAndCount();

    return {
      orders: items,
      page,
      limit,
      total,
      hasMore: page * limit < total,
      totalPages: Math.ceil(total / limit),
    };
  }

  async getSummary() {
    const statusRows = await this.orderRepository
      .createQueryBuilder('order')
      .select('order.status', 'status')
      .addSelect('COUNT(*)', 'count')
      .groupBy('order.status')
      .getRawMany<{ status: OrderStatus; count: string }>();

    const paymentRows = await this.orderRepository
      .createQueryBuilder('order')
      .select('order.paymentStatus', 'status')
      .addSelect('COUNT(*)', 'count')
      .groupBy('order.paymentStatus')
      .getRawMany<{ status: PaymentStatus; count: string }>();

    const revenueRows = await this.orderRepository
      .createQueryBuilder('order')
      .select('order.currency', 'currency')
      .addSelect('COALESCE(SUM(order.grandTotal), 0)', 'total')
      .where('order.status != :cancelled', { cancelled: OrderStatus.CANCELLED })
      .groupBy('order.currency')
      .getRawMany<{ currency: '$' | '€'; total: string }>();

    const status: Record<OrderStatus, number> = {
      [OrderStatus.PENDING]: 0,
      [OrderStatus.PROCESSING]: 0,
      [OrderStatus.COMPLETED]: 0,
      [OrderStatus.CANCELLED]: 0,
    };

    const payment: Record<PaymentStatus, number> = {
      [PaymentStatus.UNPAID]: 0,
      [PaymentStatus.PARTIALLY_PAID]: 0,
      [PaymentStatus.PAID]: 0,
      [PaymentStatus.REFUNDED]: 0,
    };

    for (const row of statusRows) status[row.status] = Number(row.count);
    for (const row of paymentRows) payment[row.status] = Number(row.count);

    const revenue: Record<'$' | '€', number> = { $: 0, '€': 0 };
    for (const row of revenueRows) revenue[row.currency] = Number(row.total);

    return { status, payment, revenue };
  }

  async getOrder(id: string) {
    const order = await this.orderRepository.findOne({
      where: { id },
      relations: {
        items: { product: true },
        shippingMethod: true,
        shippingZone: true,
        shipments: {
          method: true,
          zone: true,
        },
        statusHistory: { changedBy: true },
        createdBy: true,
      },
      order: {
        statusHistory: { createdAt: 'ASC' },
        shipments: { createdAt: 'DESC' },
      },
    });

    if (!order) throw new NotFoundException('Order not found');
    return order;
  }

  async createOrder(dto: CreateOrderDto, userId: string | null) {
    return this.dataSource.transaction(async (manager) => {
      if (dto.paymentStatus === PaymentStatus.REFUNDED) {
        throw new BadRequestException('A new order cannot start as refunded');
      }

      const normalizedItems = this.normalizeItems(dto.items);
      const products = await this.lockProducts(
        manager,
        normalizedItems.map((item) => item.productId),
      );

      const productMap = new Map(
        products.map((product) => [product.id, product]),
      );
      const preparedItems = this.prepareItems(
        normalizedItems,
        productMap,
        dto.currency,
      );

      const shipping = await this.resolveShippingPricing(
        manager,
        dto.shippingMethodId,
        dto.shippingZoneId ?? null,
        dto.currency,
      );

      this.validateDeliveryAddress(
        shipping.method.isPickup,
        dto.city,
        dto.address,
      );

      for (const item of preparedItems) {
        const product = productMap.get(item.productId)!;
        product.stock -= item.quantity;
        this.applyStockStatus(product);
      }

      await manager.getRepository(Product).save(products);

      const subtotal = this.money(
        preparedItems.reduce((sum, item) => sum + item.lineTotal, 0),
      );
      const discountTotal = 0;
      const shippingTotal = this.money(shipping.price);
      const grandTotal = this.money(subtotal - discountTotal + shippingTotal);

      const orderRepo = manager.getRepository(Order);
      const itemRepo = manager.getRepository(OrderItem);
      const historyRepo = manager.getRepository(OrderStatusHistory);

      const order = await orderRepo.save(
        orderRepo.create({
          orderNumber: this.generateOrderNumber(),
          customerName: dto.customerName.trim(),
          customerPhone: dto.customerPhone?.trim() || null,
          customerEmail: dto.customerEmail?.trim().toLowerCase() || null,
          city: dto.city?.trim() || null,
          address: dto.address?.trim() || null,
          postalCode: dto.postalCode?.trim() || null,
          country: dto.country?.trim() || null,
          status: OrderStatus.PENDING,
          paymentStatus: dto.paymentStatus ?? PaymentStatus.UNPAID,
          paymentMethod: dto.paymentMethod ?? null,
          currency: dto.currency,
          shippingMethodId: shipping.method.id,
          shippingZoneId: shipping.zone?.id ?? null,
          subtotal,
          discountTotal,
          shippingTotal,
          shippingEtaMinDays: shipping.etaMinDays,
          shippingEtaMaxDays: shipping.etaMaxDays,
          grandTotal,
          notes: dto.notes?.trim() || null,
          createdByUserId: userId,
        }),
      );

      await itemRepo.save(
        preparedItems.map((item) =>
          itemRepo.create({
            orderId: order.id,
            ...item,
          }),
        ),
      );

      await historyRepo.save(
        historyRepo.create({
          orderId: order.id,
          fromStatus: null,
          toStatus: OrderStatus.PENDING,
          changedByUserId: userId,
          note: 'Order created',
        }),
      );

      return this.getOrderWithManager(manager, order.id);
    });
  }

  async updateOrder(id: string, dto: UpdateOrderDto) {
    return this.dataSource.transaction(async (manager) => {
      const orderRepo = manager.getRepository(Order);
      const order = await orderRepo.findOne({
        where: { id },
        relations: { items: true, shipments: true },
      });

      if (!order) throw new NotFoundException('Order not found');
      if (
        [OrderStatus.COMPLETED, OrderStatus.CANCELLED].includes(order.status)
      ) {
        throw new BadRequestException(
          'Completed or cancelled orders cannot be edited',
        );
      }

      const hasActiveShipment = order.shipments.some(
        (shipment) => shipment.status !== ShipmentStatus.CANCELLED,
      );

      const modifiesFulfillment =
        dto.items !== undefined ||
        dto.shippingMethodId !== undefined ||
        dto.shippingZoneId !== undefined ||
        dto.city !== undefined ||
        dto.address !== undefined ||
        dto.postalCode !== undefined ||
        dto.country !== undefined;

      if (hasActiveShipment && modifiesFulfillment) {
        throw new BadRequestException(
          'Items, address and shipping cannot be changed after a shipment is created',
        );
      }

      if (dto.items !== undefined && order.status !== OrderStatus.PENDING) {
        throw new BadRequestException(
          'Order items can only be edited while pending',
        );
      }

      let subtotal = order.subtotal;

      if (dto.items !== undefined) {
        const normalizedItems = this.normalizeItems(dto.items);
        const allProductIds = Array.from(
          new Set([
            ...order.items.map((item) => item.productId),
            ...normalizedItems.map((item) => item.productId),
          ]),
        ).sort();

        const products = await this.lockProducts(manager, allProductIds);
        const productMap = new Map(
          products.map((product) => [product.id, product]),
        );

        // Return the old reservation before validating/reapplying the replacement list.
        for (const oldItem of order.items) {
          const product = productMap.get(oldItem.productId);
          if (!product)
            throw new BadRequestException(
              'An existing order product no longer exists',
            );
          product.stock += oldItem.quantity;
        }

        const currency = dto.currency ?? order.currency;
        const preparedItems = this.prepareItems(
          normalizedItems,
          productMap,
          currency,
        );

        for (const item of preparedItems) {
          const product = productMap.get(item.productId)!;
          product.stock -= item.quantity;
        }

        for (const product of products) this.applyStockStatus(product, true);
        await manager.getRepository(Product).save(products);

        const itemRepo = manager.getRepository(OrderItem);
        await itemRepo.delete({ orderId: order.id });
        await itemRepo.save(
          preparedItems.map((item) =>
            itemRepo.create({ orderId: order.id, ...item }),
          ),
        );

        subtotal = this.money(
          preparedItems.reduce((sum, item) => sum + item.lineTotal, 0),
        );
      }

      let shippingTotal = order.shippingTotal;
      let shippingEtaMinDays = order.shippingEtaMinDays;
      let shippingEtaMaxDays = order.shippingEtaMaxDays;
      let shippingMethodId = order.shippingMethodId;
      let shippingZoneId = order.shippingZoneId;

      if (
        dto.shippingMethodId !== undefined ||
        dto.shippingZoneId !== undefined
      ) {
        const shipping = await this.resolveShippingPricing(
          manager,
          dto.shippingMethodId ?? order.shippingMethodId,
          dto.shippingZoneId !== undefined
            ? (dto.shippingZoneId ?? null)
            : order.shippingZoneId,
          dto.currency ?? order.currency,
        );

        shippingMethodId = shipping.method.id;
        shippingZoneId = shipping.zone?.id ?? null;
        shippingTotal = this.money(shipping.price);
        shippingEtaMinDays = shipping.etaMinDays;
        shippingEtaMaxDays = shipping.etaMaxDays;

        this.validateDeliveryAddress(
          shipping.method.isPickup,
          dto.city ?? order.city ?? undefined,
          dto.address ?? order.address ?? undefined,
        );
      }

      if (
        dto.currency !== undefined &&
        dto.currency !== order.currency &&
        dto.items === undefined
      ) {
        throw new BadRequestException(
          'Currency cannot be changed without resubmitting the order items',
        );
      }

      if (dto.customerName !== undefined)
        order.customerName = dto.customerName.trim();
      if (dto.customerPhone !== undefined)
        order.customerPhone = dto.customerPhone.trim() || null;
      if (dto.customerEmail !== undefined) {
        order.customerEmail = dto.customerEmail.trim().toLowerCase() || null;
      }
      if (dto.city !== undefined) order.city = dto.city.trim() || null;
      if (dto.address !== undefined) order.address = dto.address.trim() || null;
      if (dto.postalCode !== undefined)
        order.postalCode = dto.postalCode.trim() || null;
      if (dto.country !== undefined) order.country = dto.country.trim() || null;
      if (dto.paymentMethod !== undefined)
        order.paymentMethod = dto.paymentMethod;
      if (dto.notes !== undefined) order.notes = dto.notes.trim() || null;
      if (dto.currency !== undefined) order.currency = dto.currency;

      order.shippingMethodId = shippingMethodId;
      order.shippingZoneId = shippingZoneId;
      order.subtotal = subtotal;
      order.shippingTotal = shippingTotal;
      order.shippingEtaMinDays = shippingEtaMinDays;
      order.shippingEtaMaxDays = shippingEtaMaxDays;
      order.grandTotal = this.money(
        subtotal - order.discountTotal + shippingTotal,
      );

      await orderRepo.save(order);
      return this.getOrderWithManager(manager, order.id);
    });
  }

  async updateStatus(
    id: string,
    dto: UpdateOrderStatusDto,
    userId: string | null,
  ) {
    if (dto.status === OrderStatus.CANCELLED) {
      return this.cancelOrder(id, userId, dto.note);
    }

    return this.dataSource.transaction(async (manager) => {
      const orderRepo = manager.getRepository(Order);
      const historyRepo = manager.getRepository(OrderStatusHistory);
      const order = await orderRepo.findOne({ where: { id } });

      if (!order) throw new NotFoundException('Order not found');
      this.validateStatusTransition(order.status, dto.status);

      if (dto.status === OrderStatus.COMPLETED) {
        const shipments = await manager.getRepository(Shipment).find({
          where: { orderId: order.id },
        });
        const activeShipments = shipments.filter(
          (shipment) => shipment.status !== ShipmentStatus.CANCELLED,
        );
        if (
          activeShipments.length > 0 &&
          activeShipments.some(
            (shipment) => shipment.status !== ShipmentStatus.DELIVERED,
          )
        ) {
          throw new BadRequestException(
            'Order cannot be completed while an active shipment is still in progress',
          );
        }
      }

      if (order.status === dto.status)
        return this.getOrderWithManager(manager, order.id);

      const previous = order.status;
      order.status = dto.status;
      await orderRepo.save(order);

      await historyRepo.save(
        historyRepo.create({
          orderId: order.id,
          fromStatus: previous,
          toStatus: dto.status,
          changedByUserId: userId,
          note: dto.note?.trim() || null,
        }),
      );

      return this.getOrderWithManager(manager, order.id);
    });
  }

  async updatePaymentStatus(id: string, dto: UpdatePaymentStatusDto) {
    const order = await this.orderRepository.findOne({ where: { id } });
    if (!order) throw new NotFoundException('Order not found');
    if (
      order.status === OrderStatus.CANCELLED &&
      dto.status !== PaymentStatus.REFUNDED
    ) {
      throw new BadRequestException(
        'A cancelled order can only be marked refunded',
      );
    }

    order.paymentStatus = dto.status;
    return this.orderRepository.save(order);
  }

  async cancelOrder(id: string, userId: string | null, note?: string) {
    return this.dataSource.transaction(async (manager) => {
      const orderRepo = manager.getRepository(Order);
      const itemRepo = manager.getRepository(OrderItem);
      const orderHistoryRepo = manager.getRepository(OrderStatusHistory);
      const shipmentRepo = manager.getRepository(Shipment);
      const shipmentHistoryRepo = manager.getRepository(ShipmentStatusHistory);

      const order = await orderRepo
        .createQueryBuilder('order')
        .setLock('pessimistic_write')
        .where('order.id = :id', { id })
        .getOne();

      if (!order) throw new NotFoundException('Order not found');
      if (order.status === OrderStatus.CANCELLED) {
        return this.getOrderWithManager(manager, order.id);
      }
      if (order.status === OrderStatus.COMPLETED) {
        throw new BadRequestException('Completed orders cannot be cancelled');
      }

      const shipments = await shipmentRepo.find({
        where: { orderId: order.id },
      });
      const blocking = shipments.find((shipment) =>
        [
          ShipmentStatus.SHIPPED,
          ShipmentStatus.DELIVERED,
          ShipmentStatus.RETURNED,
        ].includes(shipment.status),
      );

      if (blocking) {
        throw new BadRequestException(
          'This order cannot be cancelled because a shipment has already left fulfillment',
        );
      }

      const items = await itemRepo.find({ where: { orderId: order.id } });
      const products = await this.lockProducts(
        manager,
        items.map((item) => item.productId),
      );
      const productMap = new Map(
        products.map((product) => [product.id, product]),
      );

      for (const item of items) {
        const product = productMap.get(item.productId);
        if (!product) continue;
        product.stock += item.quantity;
        this.applyStockStatus(product, true);
      }
      await manager.getRepository(Product).save(products);

      for (const shipment of shipments) {
        if (
          [ShipmentStatus.PENDING, ShipmentStatus.READY].includes(
            shipment.status,
          )
        ) {
          const previous = shipment.status;
          shipment.status = ShipmentStatus.CANCELLED;
          shipment.cancelledAt = new Date();
          await shipmentRepo.save(shipment);
          await shipmentHistoryRepo.save(
            shipmentHistoryRepo.create({
              shipmentId: shipment.id,
              fromStatus: previous,
              toStatus: ShipmentStatus.CANCELLED,
              changedByUserId: userId,
              note: `Order ${order.orderNumber} cancelled`,
            }),
          );
        }
      }

      const previousStatus = order.status;
      order.status = OrderStatus.CANCELLED;
      await orderRepo.save(order);

      await orderHistoryRepo.save(
        orderHistoryRepo.create({
          orderId: order.id,
          fromStatus: previousStatus,
          toStatus: OrderStatus.CANCELLED,
          changedByUserId: userId,
          note: note?.trim() || 'Order cancelled',
        }),
      );

      return this.getOrderWithManager(manager, order.id);
    });
  }

  private normalizeItems(items: CreateOrderItemDto[]) {
    const quantities = new Map<string, number>();
    for (const item of items) {
      quantities.set(
        item.productId,
        (quantities.get(item.productId) ?? 0) + item.quantity,
      );
    }
    return Array.from(quantities.entries()).map(([productId, quantity]) => ({
      productId,
      quantity,
    }));
  }

  private async lockProducts(manager: EntityManager, ids: string[]) {
    const uniqueIds = Array.from(new Set(ids)).sort();
    if (uniqueIds.length === 0)
      throw new BadRequestException('Order must contain products');

    const products = await manager
      .getRepository(Product)
      .createQueryBuilder('product')
      .where('product.id IN (:...ids)', { ids: uniqueIds })
      .setLock('pessimistic_write')
      .getMany();

    if (products.length !== uniqueIds.length) {
      throw new BadRequestException(
        'One or more selected products do not exist',
      );
    }

    return products;
  }

  private prepareItems(
    items: Array<{ productId: string; quantity: number }>,
    productMap: Map<string, Product>,
    currency: '$' | '€',
  ) {
    return items.map((item) => {
      const product = productMap.get(item.productId);
      if (!product)
        throw new BadRequestException(
          `Product ${item.productId} does not exist`,
        );
      if (product.status === 'inactive') {
        throw new BadRequestException(`${product.title} is inactive`);
      }
      if (product.currency !== currency) {
        throw new BadRequestException(
          `${product.title} uses ${product.currency}; mixed-currency orders are not supported`,
        );
      }
      if (product.stock < item.quantity) {
        throw new BadRequestException(
          `Insufficient stock for ${product.title}. Available: ${product.stock}`,
        );
      }

      const unitPrice = this.productSellingPrice(product);
      return {
        productId: product.id,
        titleSnapshot: product.title,
        skuSnapshot: product.sku,
        unitPrice,
        quantity: item.quantity,
        lineTotal: this.money(unitPrice * item.quantity),
      };
    });
  }

  private productSellingPrice(product: Product) {
    if (product.totalPrice !== null && product.totalPrice !== undefined) {
      return this.money(Number(product.totalPrice));
    }
    return this.money(
      Number(product.wholesalePrice) + Number(product.profitPrice),
    );
  }

  private async resolveShippingPricing(
    manager: EntityManager,
    methodId: string,
    zoneId: string | null,
    currency: '$' | '€',
  ) {
    const method = await manager.getRepository(ShippingMethod).findOne({
      where: { id: methodId },
    });

    if (!method)
      throw new BadRequestException('Shipping method does not exist');
    if (method.status !== ShippingMethodStatus.ACTIVE) {
      throw new BadRequestException('Shipping method is inactive');
    }
    if (method.currency !== currency) {
      throw new BadRequestException(
        `Shipping method ${method.name} is priced in ${method.currency}, not ${currency}`,
      );
    }

    if (method.isPickup) {
      return {
        method,
        zone: null,
        price: method.basePrice,
        etaMinDays: method.etaMinDays,
        etaMaxDays: method.etaMaxDays,
      };
    }

    if (!zoneId) {
      return {
        method,
        zone: null,
        price: method.basePrice,
        etaMinDays: method.etaMinDays,
        etaMaxDays: method.etaMaxDays,
      };
    }

    const zone = await manager.getRepository(ShippingZone).findOne({
      where: { id: zoneId },
    });

    if (!zone) throw new BadRequestException('Shipping zone does not exist');
    if (zone.status !== ShippingZoneStatus.ACTIVE) {
      throw new BadRequestException('Shipping zone is inactive');
    }

    const rate = await manager.getRepository(ShippingZoneRate).findOne({
      where: { zoneId, methodId },
    });

    if (!rate) {
      throw new BadRequestException(
        'The selected shipping method is unavailable in this zone',
      );
    }

    return {
      method,
      zone,
      price: rate.price,
      etaMinDays: rate.etaMinDays ?? method.etaMinDays,
      etaMaxDays: rate.etaMaxDays ?? method.etaMaxDays,
    };
  }

  private validateDeliveryAddress(
    isPickup: boolean,
    city?: string | null,
    address?: string | null,
  ) {
    if (isPickup) return;
    if (!city?.trim())
      throw new BadRequestException('City is required for delivery orders');
    if (!address?.trim()) {
      throw new BadRequestException('Address is required for delivery orders');
    }
  }

  private applyStockStatus(product: Product, preserveInactive = false) {
    if (preserveInactive && product.status === 'inactive') return;
    else product.status = 'active';
  }

  private validateStatusTransition(from: OrderStatus, to: OrderStatus) {
    if (from === to) return;

    const transitions: Record<OrderStatus, OrderStatus[]> = {
      [OrderStatus.PENDING]: [OrderStatus.PROCESSING, OrderStatus.CANCELLED],
      [OrderStatus.PROCESSING]: [OrderStatus.COMPLETED, OrderStatus.CANCELLED],
      [OrderStatus.COMPLETED]: [],
      [OrderStatus.CANCELLED]: [],
    };

    if (!transitions[from].includes(to)) {
      throw new BadRequestException(`Order cannot move from ${from} to ${to}`);
    }
  }

  private async getOrderWithManager(manager: EntityManager, id: string) {
    const order = await manager.getRepository(Order).findOne({
      where: { id },
      relations: {
        items: { product: true },
        shippingMethod: true,
        shippingZone: true,
        shipments: { method: true, zone: true },
        statusHistory: { changedBy: true },
        createdBy: true,
      },
    });
    if (!order) throw new NotFoundException('Order not found');
    return order;
  }

  private money(value: number) {
    return Math.round((Number(value) + Number.EPSILON) * 100) / 100;
  }

  private generateOrderNumber() {
    const date = new Date();
    const datePart =
      date.getFullYear().toString() +
      String(date.getMonth() + 1).padStart(2, '0') +
      String(date.getDate()).padStart(2, '0');
    const randomPart = randomBytes(3).toString('hex').toUpperCase();
    return `ORD-${datePart}-${randomPart}`;
  }
}

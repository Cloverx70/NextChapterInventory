import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { randomBytes } from 'crypto';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';

import { Order } from '../../database/entities/order.entity';
import { OrderStatusHistory } from '../../database/entities/order-status-history.entity';
import { Shipment } from '../../database/entities/shipment.entity';
import { ShipmentStatusHistory } from '../../database/entities/shipment-status-history.entity';
import { ShippingMethod } from '../../database/entities/shipping-method.entity';
import { ShippingZone } from '../../database/entities/shipping-zone.entity';
import { ShippingZoneRate } from '../../database/entities/shipping-zone-rate.entity';
import { OrderStatus } from '../orders/dto/order.types';
import {
  ShipmentStatus,
  ShippingMethodStatus,
  ShippingZoneStatus,
} from './dto/shipping.types';
import { CreateShipmentDto } from './dto/create-shipment.dto';
import { UpdateShipmentDto } from './dto/update-shipment.dto';
import { UpdateShipmentStatusDto } from './dto/update-shipment-status.dto';
import { ShipmentQueryDto } from './dto/shipment-query.dto';
import { CreateShippingMethodDto } from './dto/create-shipping-method.dto';
import { UpdateShippingMethodDto } from './dto/update-shipping-method.dto';
import { CreateShippingZoneDto } from './dto/create-shipping-zone.dto';
import { UpdateShippingZoneDto } from './dto/update-shipping-zone.dto';

@Injectable()
export class ShippingService {
  constructor(
    @InjectRepository(Shipment)
    private readonly shipmentRepository: Repository<Shipment>,
    @InjectRepository(ShippingMethod)
    private readonly methodRepository: Repository<ShippingMethod>,
    @InjectRepository(ShippingZone)
    private readonly zoneRepository: Repository<ShippingZone>,
    @InjectRepository(ShippingZoneRate)
    private readonly rateRepository: Repository<ShippingZoneRate>,
    private readonly dataSource: DataSource,
  ) {}

  /* ============================================================
   * METHODS
   * ============================================================ */

  async getMethods() {
    return this.methodRepository.find({
      order: { sortOrder: 'ASC', name: 'ASC' },
    });
  }

  async createMethod(dto: CreateShippingMethodDto) {
    const currency = dto.currency ?? '$';
    const existing = await this.methodRepository.findOne({
      where: { code: dto.code.toLowerCase(), currency },
    });

    if (existing) {
      throw new BadRequestException(`Shipping method '${dto.code}' already exists`);
    }

    this.validateEta(dto.etaMinDays, dto.etaMaxDays);

    return this.methodRepository.save(
      this.methodRepository.create({
        ...dto,
        code: dto.code.toLowerCase(),
        currency,
        description: dto.description ?? null,
        etaMinDays: dto.etaMinDays ?? null,
        etaMaxDays: dto.etaMaxDays ?? null,
        isPickup: dto.isPickup ?? false,
        status: dto.status ?? ShippingMethodStatus.ACTIVE,
        sortOrder: dto.sortOrder ?? 0,
      }),
    );
  }

  async updateMethod(id: string, dto: UpdateShippingMethodDto) {
    const method = await this.getMethodOrFail(id);
    const nextMin = dto.etaMinDays ?? method.etaMinDays;
    const nextMax = dto.etaMaxDays ?? method.etaMaxDays;
    this.validateEta(nextMin, nextMax);

    const nextCode = dto.code?.toLowerCase() ?? method.code;
    const nextCurrency = dto.currency ?? method.currency;

    if (nextCode !== method.code || nextCurrency !== method.currency) {
      const existing = await this.methodRepository.findOne({
        where: { code: nextCode, currency: nextCurrency },
      });

      if (existing && existing.id !== id) {
        throw new BadRequestException(
          `Shipping method '${nextCode}' already exists for ${nextCurrency}`,
        );
      }
    }

    Object.assign(method, {
      ...dto,
      code: nextCode,
      currency: nextCurrency,
    });

    return this.methodRepository.save(method);
  }

  /* ============================================================
   * ZONES
   * ============================================================ */

  async getZones() {
    return this.zoneRepository.find({
      relations: { rates: { method: true } },
      order: { name: 'ASC' },
    });
  }

  async createZone(dto: CreateShippingZoneDto) {
    return this.dataSource.transaction(async (manager) => {
      const zoneRepo = manager.getRepository(ShippingZone);
      const rateRepo = manager.getRepository(ShippingZoneRate);
      const methodRepo = manager.getRepository(ShippingMethod);

      const existing = await zoneRepo.findOne({ where: { name: dto.name } });
      if (existing) {
        throw new BadRequestException(`Shipping zone '${dto.name}' already exists`);
      }

      const savedZone = await zoneRepo.save(
        zoneRepo.create({
          name: dto.name,
          cities: dto.cities,
          status: dto.status ?? ShippingZoneStatus.ACTIVE,
        }),
      );

      if (dto.rates?.length) {
        this.ensureUniqueMethodRates(dto.rates);

        for (const rate of dto.rates) {
          const method = await methodRepo.findOne({ where: { id: rate.methodId } });
          if (!method) {
            throw new BadRequestException(`Shipping method ${rate.methodId} does not exist`);
          }

          this.validateEta(rate.etaMinDays, rate.etaMaxDays);

          await rateRepo.save(
            rateRepo.create({
              zoneId: savedZone.id,
              methodId: rate.methodId,
              price: rate.price,
              etaMinDays: rate.etaMinDays ?? null,
              etaMaxDays: rate.etaMaxDays ?? null,
            }),
          );
        }
      }

      return zoneRepo.findOne({
        where: { id: savedZone.id },
        relations: { rates: { method: true } },
      });
    });
  }

  async updateZone(id: string, dto: UpdateShippingZoneDto) {
    return this.dataSource.transaction(async (manager) => {
      const zoneRepo = manager.getRepository(ShippingZone);
      const rateRepo = manager.getRepository(ShippingZoneRate);
      const methodRepo = manager.getRepository(ShippingMethod);

      const zone = await zoneRepo.findOne({ where: { id } });
      if (!zone) throw new NotFoundException('Shipping zone not found');

      if (dto.name && dto.name !== zone.name) {
        const duplicate = await zoneRepo.findOne({ where: { name: dto.name } });
        if (duplicate && duplicate.id !== zone.id) {
          throw new BadRequestException(`Shipping zone '${dto.name}' already exists`);
        }
      }

      if (dto.name !== undefined) zone.name = dto.name;
      if (dto.cities !== undefined) zone.cities = dto.cities;
      if (dto.status !== undefined) zone.status = dto.status;
      await zoneRepo.save(zone);

      if (dto.rates !== undefined) {
        this.ensureUniqueMethodRates(dto.rates);
        await rateRepo.delete({ zoneId: zone.id });

        for (const rate of dto.rates) {
          const method = await methodRepo.findOne({ where: { id: rate.methodId } });
          if (!method) {
            throw new BadRequestException(`Shipping method ${rate.methodId} does not exist`);
          }

          this.validateEta(rate.etaMinDays, rate.etaMaxDays);
          await rateRepo.save(
            rateRepo.create({
              zoneId: zone.id,
              methodId: rate.methodId,
              price: rate.price,
              etaMinDays: rate.etaMinDays ?? null,
              etaMaxDays: rate.etaMaxDays ?? null,
            }),
          );
        }
      }

      return zoneRepo.findOne({
        where: { id: zone.id },
        relations: { rates: { method: true } },
      });
    });
  }

  /* ============================================================
   * SHIPMENTS
   * ============================================================ */

  async getShipments(query: ShipmentQueryDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;

    const qb = this.shipmentRepository
      .createQueryBuilder('shipment')
      .leftJoinAndSelect('shipment.order', 'order')
      .leftJoinAndSelect('shipment.method', 'method')
      .leftJoinAndSelect('shipment.zone', 'zone')
      .orderBy('shipment.createdAt', 'DESC');

    if (query.search?.trim()) {
      const search = `%${query.search.trim().toLowerCase()}%`;
      qb.andWhere(
        `(
          LOWER(shipment.shipmentNumber) LIKE :search OR
          LOWER(order.orderNumber) LIKE :search OR
          LOWER(shipment.recipientName) LIKE :search OR
          LOWER(COALESCE(shipment.trackingNumber, '')) LIKE :search OR
          LOWER(COALESCE(shipment.city, '')) LIKE :search
        )`,
        { search },
      );
    }

    if (query.status) {
      qb.andWhere('shipment.status = :status', { status: query.status });
    }

    qb.skip((page - 1) * limit).take(limit);
    const [items, total] = await qb.getManyAndCount();

    return {
      items,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async getShipmentSummary() {
    const rows = await this.shipmentRepository
      .createQueryBuilder('shipment')
      .select('shipment.status', 'status')
      .addSelect('COUNT(*)', 'count')
      .groupBy('shipment.status')
      .getRawMany<{ status: ShipmentStatus; count: string }>();

    const summary: Record<ShipmentStatus, number> = {
      [ShipmentStatus.PENDING]: 0,
      [ShipmentStatus.READY]: 0,
      [ShipmentStatus.SHIPPED]: 0,
      [ShipmentStatus.DELIVERED]: 0,
      [ShipmentStatus.RETURNED]: 0,
      [ShipmentStatus.CANCELLED]: 0,
    };

    for (const row of rows) summary[row.status] = Number(row.count);
    return summary;
  }

  async getShipment(id: string) {
    const shipment = await this.shipmentRepository.findOne({
      where: { id },
      relations: {
        order: true,
        method: true,
        zone: true,
        statusHistory: { changedBy: true },
      },
    });

    if (!shipment) throw new NotFoundException('Shipment not found');
    return shipment;
  }

  async createShipment(dto: CreateShipmentDto, userId: string | null) {
    return this.dataSource.transaction(async (manager) => {
      const orderRepo = manager.getRepository(Order);
      const orderHistoryRepo = manager.getRepository(OrderStatusHistory);
      const shipmentRepo = manager.getRepository(Shipment);
      const historyRepo = manager.getRepository(ShipmentStatusHistory);
      const methodRepo = manager.getRepository(ShippingMethod);
      const zoneRepo = manager.getRepository(ShippingZone);

      const order = await orderRepo.findOne({
        where: { id: dto.orderId },
        relations: { shippingMethod: true, shippingZone: true, shipments: true },
      });

      if (!order) throw new NotFoundException('Order not found');
      if ([OrderStatus.CANCELLED, OrderStatus.COMPLETED].includes(order.status)) {
        throw new BadRequestException('A cancelled or completed order cannot be shipped');
      }

      const existingActiveShipment = order.shipments.find(
        (shipment) => shipment.status !== ShipmentStatus.CANCELLED,
      );
      if (existingActiveShipment) {
        throw new BadRequestException('This order already has an active shipment');
      }

      const method =
        order.shippingMethod ??
        (await methodRepo.findOne({ where: { id: order.shippingMethodId } }));
      if (!method) throw new BadRequestException('Order shipping method no longer exists');

      const zone = order.shippingZoneId
        ? order.shippingZone ??
          (await zoneRepo.findOne({ where: { id: order.shippingZoneId } }))
        : null;

      const shipment = await shipmentRepo.save(
        shipmentRepo.create({
          shipmentNumber: this.generateShipmentNumber(),
          orderId: order.id,
          recipientName: order.customerName,
          recipientPhone: order.customerPhone,
          city: order.city,
          address: order.address,
          carrier: method.isPickup ? 'Pickup' : dto.carrier?.trim() || null,
          trackingNumber: method.isPickup ? null : dto.trackingNumber?.trim() || null,
          status: ShipmentStatus.PENDING,
          methodId: method.id,
          zoneId: zone?.id ?? null,
          shippingCost: order.shippingTotal,
          etaMinDays: order.shippingEtaMinDays,
          etaMaxDays: order.shippingEtaMaxDays,
          notes: dto.notes?.trim() || null,
          shippedAt: null,
          deliveredAt: null,
          cancelledAt: null,
        }),
      );

      await historyRepo.save(
        historyRepo.create({
          shipmentId: shipment.id,
          fromStatus: null,
          toStatus: ShipmentStatus.PENDING,
          changedByUserId: userId,
          note: `Shipment created from order ${order.orderNumber}`,
        }),
      );

      if (order.status === OrderStatus.PENDING) {
        const previous = order.status;
        order.status = OrderStatus.PROCESSING;
        await orderRepo.save(order);
        await orderHistoryRepo.save(
          orderHistoryRepo.create({
            orderId: order.id,
            fromStatus: previous,
            toStatus: OrderStatus.PROCESSING,
            changedByUserId: userId,
            note: `Shipment ${shipment.shipmentNumber} created`,
          }),
        );
      }

      return shipmentRepo.findOne({
        where: { id: shipment.id },
        relations: { order: true, method: true, zone: true },
      });
    });
  }

  async updateShipment(id: string, dto: UpdateShipmentDto) {
    const shipment = await this.getShipment(id);

    if (
      [
        ShipmentStatus.SHIPPED,
        ShipmentStatus.DELIVERED,
        ShipmentStatus.RETURNED,
        ShipmentStatus.CANCELLED,
      ].includes(shipment.status)
    ) {
      throw new BadRequestException('This shipment can no longer be edited');
    }

    if (dto.carrier !== undefined && !shipment.method.isPickup) {
      shipment.carrier = dto.carrier.trim() || null;
    }
    if (dto.trackingNumber !== undefined && !shipment.method.isPickup) {
      shipment.trackingNumber = dto.trackingNumber.trim() || null;
    }
    if (dto.notes !== undefined) shipment.notes = dto.notes.trim() || null;

    return this.shipmentRepository.save(shipment);
  }

  async updateShipmentStatus(
    id: string,
    dto: UpdateShipmentStatusDto,
    userId: string | null,
  ) {
    return this.dataSource.transaction(async (manager) => {
      const shipmentRepo = manager.getRepository(Shipment);
      const historyRepo = manager.getRepository(ShipmentStatusHistory);
      const orderRepo = manager.getRepository(Order);
      const orderHistoryRepo = manager.getRepository(OrderStatusHistory);

      const shipment = await shipmentRepo.findOne({
        where: { id },
        relations: { method: true, order: true },
      });

      if (!shipment) throw new NotFoundException('Shipment not found');
      this.validateStatusTransition(shipment.status, dto.status);

      if (shipment.status === dto.status) {
        return shipmentRepo.findOne({
          where: { id: shipment.id },
          relations: { order: true, method: true, zone: true },
        });
      }

      if (dto.status === ShipmentStatus.SHIPPED && !shipment.method.isPickup) {
        const trackingNumber = dto.trackingNumber?.trim() || shipment.trackingNumber;
        if (!trackingNumber) {
          throw new BadRequestException(
            'Tracking number is required before marking a delivery as shipped',
          );
        }
        shipment.trackingNumber = trackingNumber;
      }

      const previousStatus = shipment.status;
      shipment.status = dto.status;
      const now = new Date();

      if (dto.status === ShipmentStatus.SHIPPED) shipment.shippedAt = now;
      if (dto.status === ShipmentStatus.DELIVERED) shipment.deliveredAt = now;
      if (dto.status === ShipmentStatus.CANCELLED) shipment.cancelledAt = now;

      await shipmentRepo.save(shipment);
      await historyRepo.save(
        historyRepo.create({
          shipmentId: shipment.id,
          fromStatus: previousStatus,
          toStatus: dto.status,
          changedByUserId: userId,
          note: dto.note?.trim() || null,
        }),
      );

      const order = shipment.order;
      if (dto.status === ShipmentStatus.DELIVERED && order.status !== OrderStatus.COMPLETED) {
        const previousOrderStatus = order.status;
        order.status = OrderStatus.COMPLETED;
        await orderRepo.save(order);
        await orderHistoryRepo.save(
          orderHistoryRepo.create({
            orderId: order.id,
            fromStatus: previousOrderStatus,
            toStatus: OrderStatus.COMPLETED,
            changedByUserId: userId,
            note: `Shipment ${shipment.shipmentNumber} delivered`,
          }),
        );
      }

      if (dto.status === ShipmentStatus.CANCELLED && order.status === OrderStatus.PROCESSING) {
        order.status = OrderStatus.PENDING;
        await orderRepo.save(order);
        await orderHistoryRepo.save(
          orderHistoryRepo.create({
            orderId: order.id,
            fromStatus: OrderStatus.PROCESSING,
            toStatus: OrderStatus.PENDING,
            changedByUserId: userId,
            note: `Shipment ${shipment.shipmentNumber} cancelled`,
          }),
        );
      }

      return shipmentRepo.findOne({
        where: { id: shipment.id },
        relations: { order: true, method: true, zone: true },
      });
    });
  }

  private async getMethodOrFail(id: string) {
    const method = await this.methodRepository.findOne({ where: { id } });
    if (!method) throw new NotFoundException('Shipping method not found');
    return method;
  }

  private validateEta(min?: number | null, max?: number | null) {
    if (
      min !== null &&
      min !== undefined &&
      max !== null &&
      max !== undefined &&
      min > max
    ) {
      throw new BadRequestException('ETA minimum cannot exceed ETA maximum');
    }
  }

  private ensureUniqueMethodRates(rates: Array<{ methodId: string }>) {
    const ids = rates.map((rate) => rate.methodId);
    if (new Set(ids).size !== ids.length) {
      throw new BadRequestException('A shipping method can only have one rate per zone');
    }
  }

  private validateStatusTransition(from: ShipmentStatus, to: ShipmentStatus) {
    if (from === to) return;

    const transitions: Record<ShipmentStatus, ShipmentStatus[]> = {
      [ShipmentStatus.PENDING]: [ShipmentStatus.READY, ShipmentStatus.CANCELLED],
      [ShipmentStatus.READY]: [
        ShipmentStatus.SHIPPED,
        ShipmentStatus.DELIVERED,
        ShipmentStatus.CANCELLED,
      ],
      [ShipmentStatus.SHIPPED]: [ShipmentStatus.DELIVERED, ShipmentStatus.RETURNED],
      [ShipmentStatus.DELIVERED]: [ShipmentStatus.RETURNED],
      [ShipmentStatus.RETURNED]: [],
      [ShipmentStatus.CANCELLED]: [],
    };

    if (!transitions[from].includes(to)) {
      throw new BadRequestException(`Shipment cannot move from ${from} to ${to}`);
    }
  }

  private generateShipmentNumber() {
    const date = new Date();
    const datePart =
      date.getFullYear().toString() +
      String(date.getMonth() + 1).padStart(2, '0') +
      String(date.getDate()).padStart(2, '0');
    const randomPart = randomBytes(3).toString('hex').toUpperCase();
    return `SHP-${datePart}-${randomPart}`;
  }
}

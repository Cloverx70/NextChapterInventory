import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Category } from 'src/database/entities/category.entity';
import { Deal } from 'src/database/entities/deal.entity';
import { Order } from 'src/database/entities/order.entity';
import { OrderStatusHistory } from 'src/database/entities/order-status-history.entity';
import { Product } from 'src/database/entities/product.entity';
import { Shipment } from 'src/database/entities/shipment.entity';
import { ShipmentStatusHistory } from 'src/database/entities/shipment-status-history.entity';
import { DashboardPeriod } from './dto/dashboard-query.dto';

type Currency = '$' | '€';

type MoneyTotal = {
  currency: Currency;
  value: number;
};

type OrderRow = {
  createdAt: Date | string;
  grandTotal: number | string;
  currency: Currency;
  status: string;
  paymentStatus: string;
};

@Injectable()
export class DashboardService {
  constructor(
    @InjectRepository(Product)
    private readonly productRepo: Repository<Product>,
    @InjectRepository(Category)
    private readonly categoryRepo: Repository<Category>,
    @InjectRepository(Deal)
    private readonly dealRepo: Repository<Deal>,
    @InjectRepository(Order)
    private readonly orderRepo: Repository<Order>,
    @InjectRepository(OrderStatusHistory)
    private readonly orderStatusHistoryRepo: Repository<OrderStatusHistory>,
    @InjectRepository(Shipment)
    private readonly shipmentRepo: Repository<Shipment>,
    @InjectRepository(ShipmentStatusHistory)
    private readonly shipmentStatusHistoryRepo: Repository<ShipmentStatusHistory>,
  ) {}

  async getOverview(period: DashboardPeriod) {
    const now = new Date();
    const range = this.getPeriodRange(period, now);

    const [
      productStatsRaw,
      inventoryValueRows,
      categoryStatsRaw,
      deals,
      currentOrders,
      previousOrderCount,
      currentShipments,
      recentOrders,
      lowStockProducts,
      orderActivity,
      shipmentActivity,
    ] = await Promise.all([
      this.getProductStats(),
      this.getInventoryValues(),
      this.getCategoryStats(),
      this.dealRepo.find({
        select: {
          id: true,
          status: true,
          start: true,
          end: true,
        },
      }),
      this.getOrdersInRange(range.start, range.end),
      this.getOrderCountInRange(range.previousStart, range.previousEnd),
      this.getShipmentsInRange(range.start, range.end),
      this.getRecentOrders(),
      this.getLowStockProducts(),
      this.getRecentOrderActivity(),
      this.getRecentShipmentActivity(),
    ]);

    console.log(productStatsRaw);
    const totalProducts = Number(productStatsRaw?.totalProducts ?? 0);
    const totalUnits = Number(productStatsRaw?.totalUnits ?? 0);
    const lowStock = Number(productStatsRaw?.lowStock ?? 0);
    const outOfStock = Number(productStatsRaw?.outOfStock ?? 0);
    const inactiveProducts = Number(productStatsRaw?.inactiveProducts ?? 0);

    const orderCount = currentOrders.length;
    const orderCountChangePercent = this.percentageChange(
      orderCount,
      previousOrderCount,
    );

    const orderValue = this.sumMoney(currentOrders);
    const orderStatusBreakdown = this.breakdown(currentOrders, 'status');
    const paymentStatusBreakdown = this.breakdown(
      currentOrders,
      'paymentStatus',
    );
    const shipmentStatusBreakdown = this.breakdown(currentShipments, 'status');

    const dealStats = this.getDealStats(deals, now);

    const activity = [...orderActivity, ...shipmentActivity]
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
      .slice(0, 8)
      .map((item) => ({
        ...item,
        createdAt: item.createdAt.toISOString(),
      }));

    return {
      period,
      generatedAt: now.toISOString(),
      kpis: {
        totalProducts,
        totalUnits,
        inventoryValue: inventoryValueRows.map((row) => ({
          currency: row.currency as Currency,
          retailValue: Number(row.retailValue ?? 0),
          wholesaleValue: Number(row.wholesaleValue ?? 0),
          potentialProfit: Number(row.potentialProfit ?? 0),
        })),
        ordersInPeriod: orderCount,
        previousOrdersInPeriod: previousOrderCount,
        orderCountChangePercent,
        orderValue,
        lowStock,
        outOfStock,
      },
      inventory: {
        totalProducts,
        totalUnits,
        lowStock,
        outOfStock,
        inactiveProducts,
        lowStockProducts: lowStockProducts.map((product) => ({
          id: product.id,
          sku: product.sku,
          title: product.title,
          stock: product.stock,
          status: product.status,
          currency: product.currency,
          price: Number(product.totalPrice ?? 0),
          imageUrl: product.ImageURL ?? null,
          category: product.category?.name ?? 'Uncategorized',
        })),
      },
      categories: {
        total: Number(categoryStatsRaw?.total ?? 0),
        active: Number(categoryStatsRaw?.active ?? 0),
        hidden: Number(categoryStatsRaw?.hidden ?? 0),
        featured: Number(categoryStatsRaw?.featured ?? 0),
      },
      deals: dealStats,
      orders: {
        count: orderCount,
        value: orderValue,
        byStatus: orderStatusBreakdown,
        byPaymentStatus: paymentStatusBreakdown,
        recent: recentOrders.map((order) => ({
          id: order.id,
          orderNumber: order.orderNumber,
          customerName: order.customerName,
          status: String(order.status),
          paymentStatus: String(order.paymentStatus),
          grandTotal: Number(order.grandTotal),
          currency: order.currency,
          createdAt: order.createdAt.toISOString(),
        })),
      },
      shipping: {
        count: currentShipments.length,
        byStatus: shipmentStatusBreakdown,
      },
      trend: this.buildOrderTrend(
        currentOrders,
        period,
        range.start,
        range.end,
      ),
      activity,
    };
  }

  private async getProductStats() {
    return this.productRepo
      .createQueryBuilder('product')
      .select('COUNT(product.id)', 'totalProducts')
      .addSelect('COALESCE(SUM(product.stock), 0)', 'totalUnits')
      .addSelect(
        `COALESCE(SUM(CASE WHEN product.stock <= 5 AND product.stock > 0 THEN 1 ELSE 0 END), 0)`,
        'lowStock',
      )
      .addSelect(
        `COALESCE(SUM(CASE WHEN product.stock = 0 THEN 1 ELSE 0 END), 0)`,
        'outOfStock',
      )
      .addSelect(
        `COALESCE(SUM(CASE WHEN product.status = 'inactive' THEN 1 ELSE 0 END), 0)`,
        'inactiveProducts',
      )
      .getRawOne();
  }

  private async getInventoryValues() {
    return this.productRepo
      .createQueryBuilder('product')
      .select('product.currency', 'currency')
      .addSelect(
        'COALESCE(SUM(product.stock * COALESCE(product.totalPrice, 0)), 0)',
        'retailValue',
      )
      .addSelect(
        'COALESCE(SUM(product.stock * product.wholesalePrice), 0)',
        'wholesaleValue',
      )
      .addSelect(
        'COALESCE(SUM(product.stock * product.profitPrice), 0)',
        'potentialProfit',
      )
      .groupBy('product.currency')
      .getRawMany();
  }

  private async getCategoryStats() {
    return this.categoryRepo
      .createQueryBuilder('category')
      .select('COUNT(category.id)', 'total')
      .addSelect(
        `COALESCE(SUM(CASE WHEN category.status = 'active' THEN 1 ELSE 0 END), 0)`,
        'active',
      )
      .addSelect(
        `COALESCE(SUM(CASE WHEN category.status = 'hidden' THEN 1 ELSE 0 END), 0)`,
        'hidden',
      )
      .addSelect(
        'COALESCE(SUM(CASE WHEN category.featured = 1 THEN 1 ELSE 0 END), 0)',
        'featured',
      )
      .getRawOne();
  }

  private async getOrdersInRange(start: Date, end: Date): Promise<OrderRow[]> {
    return this.orderRepo
      .createQueryBuilder('orders')
      .select('orders.createdAt', 'createdAt')
      .addSelect('orders.grandTotal', 'grandTotal')
      .addSelect('orders.currency', 'currency')
      .addSelect('orders.status', 'status')
      .addSelect('orders.paymentStatus', 'paymentStatus')
      .where('orders.createdAt >= :start', { start })
      .andWhere('orders.createdAt <= :end', { end })
      .orderBy('orders.createdAt', 'ASC')
      .getRawMany();
  }

  private async getOrderCountInRange(start: Date, end: Date) {
    return this.orderRepo
      .createQueryBuilder('orders')
      .where('orders.createdAt >= :start', { start })
      .andWhere('orders.createdAt <= :end', { end })
      .getCount();
  }

  private async getShipmentsInRange(start: Date, end: Date) {
    return this.shipmentRepo
      .createQueryBuilder('shipment')
      .select('shipment.id', 'id')
      .addSelect('shipment.status', 'status')
      .where('shipment.createdAt >= :start', { start })
      .andWhere('shipment.createdAt <= :end', { end })
      .getRawMany<{ id: string; status: string }>();
  }

  private async getRecentOrders() {
    return this.orderRepo.find({
      select: {
        id: true,
        orderNumber: true,
        customerName: true,
        status: true,
        paymentStatus: true,
        grandTotal: true,
        currency: true,
        createdAt: true,
      },
      order: {
        createdAt: 'DESC',
      },
      take: 6,
    });
  }

  private async getLowStockProducts() {
    return this.productRepo
      .createQueryBuilder('product')
      .leftJoinAndSelect('product.category', 'category')
      .where('product.stock < :threshold', { threshold: 5 })
      .orderBy('product.stock', 'ASC')
      .addOrderBy('product.updatedAt', 'DESC')
      .take(6)
      .getMany();
  }

  private async getRecentOrderActivity() {
    const rows = await this.orderStatusHistoryRepo.find({
      relations: {
        order: true,
        changedBy: true,
      },
      order: {
        createdAt: 'DESC',
      },
      take: 6,
    });

    return rows.map((row) => ({
      id: `order-${row.id}`,
      type: 'order' as const,
      title: `Order ${row.order?.orderNumber ?? ''} status updated`,
      description: `${this.prettyStatus(row.fromStatus)} → ${this.prettyStatus(row.toStatus)}`,
      actor: row.changedBy
        ? `${row.changedBy.firstname} ${row.changedBy.lastname}`
        : null,
      createdAt: row.createdAt,
    }));
  }

  private async getRecentShipmentActivity() {
    const rows = await this.shipmentStatusHistoryRepo.find({
      relations: {
        shipment: true,
        changedBy: true,
      },
      order: {
        createdAt: 'DESC',
      },
      take: 6,
    });

    return rows.map((row) => ({
      id: `shipment-${row.id}`,
      type: 'shipment' as const,
      title: `Shipment ${row.shipment?.shipmentNumber ?? ''} status updated`,
      description: `${this.prettyStatus(row.fromStatus)} → ${this.prettyStatus(row.toStatus)}`,
      actor: row.changedBy
        ? `${row.changedBy.firstname} ${row.changedBy.lastname}`
        : null,
      createdAt: row.createdAt,
    }));
  }

  private getDealStats(deals: Deal[], now: Date) {
    let running = 0;
    let scheduled = 0;
    let paused = 0;
    let expired = 0;

    for (const deal of deals) {
      const start = deal.start ? new Date(deal.start) : null;
      const end = deal.end ? new Date(deal.end) : null;

      if (deal.status === 'paused') {
        paused += 1;
        continue;
      }

      if (end && end < now) {
        expired += 1;
        continue;
      }

      if (start && start > now) {
        scheduled += 1;
        continue;
      }

      running += 1;
    }

    return {
      total: deals.length,
      running,
      scheduled,
      paused,
      expired,
    };
  }

  private sumMoney(rows: OrderRow[]): MoneyTotal[] {
    const totals = new Map<Currency, number>();

    for (const row of rows) {
      totals.set(
        row.currency,
        (totals.get(row.currency) ?? 0) + Number(row.grandTotal ?? 0),
      );
    }

    return Array.from(totals.entries()).map(([currency, value]) => ({
      currency,
      value: Number(value.toFixed(2)),
    }));
  }

  private breakdown<T extends Record<string, any>>(
    rows: T[],
    field: keyof T,
  ): Record<string, number> {
    return rows.reduce<Record<string, number>>((acc, row) => {
      const key = String(row[field] ?? 'unknown');
      acc[key] = (acc[key] ?? 0) + 1;
      return acc;
    }, {});
  }

  private percentageChange(current: number, previous: number) {
    if (previous === 0) {
      return current === 0 ? 0 : null;
    }

    return Number((((current - previous) / previous) * 100).toFixed(1));
  }

  private buildOrderTrend(
    rows: OrderRow[],
    period: DashboardPeriod,
    start: Date,
    end: Date,
  ) {
    const bucketCount =
      period === 'day'
        ? 8
        : period === 'week'
          ? 7
          : period === 'month'
            ? 10
            : 12;
    const buckets = Array.from({ length: bucketCount }, (_, index) => ({
      index,
      label: this.bucketLabel(period, start, end, index, bucketCount),
      orders: 0,
      usd: 0,
      eur: 0,
    }));

    for (const row of rows) {
      const date = new Date(row.createdAt);
      const index = this.bucketIndex(period, date, start, end, bucketCount);

      if (index < 0 || index >= bucketCount) {
        continue;
      }

      buckets[index].orders += 1;

      if (row.currency === '$') {
        buckets[index].usd += Number(row.grandTotal ?? 0);
      } else if (row.currency === '€') {
        buckets[index].eur += Number(row.grandTotal ?? 0);
      }
    }

    return buckets.map(({ index: _index, ...bucket }) => ({
      ...bucket,
      usd: Number(bucket.usd.toFixed(2)),
      eur: Number(bucket.eur.toFixed(2)),
    }));
  }

  private bucketIndex(
    period: DashboardPeriod,
    date: Date,
    start: Date,
    end: Date,
    bucketCount: number,
  ) {
    if (period === 'year') {
      return (
        (date.getFullYear() - start.getFullYear()) * 12 +
        date.getMonth() -
        start.getMonth()
      );
    }

    const totalMs = end.getTime() - start.getTime();
    const bucketMs = totalMs / bucketCount;

    return Math.min(
      bucketCount - 1,
      Math.floor((date.getTime() - start.getTime()) / bucketMs),
    );
  }

  private bucketLabel(
    period: DashboardPeriod,
    start: Date,
    end: Date,
    index: number,
    bucketCount: number,
  ) {
    if (period === 'year') {
      const date = new Date(start.getFullYear(), start.getMonth() + index, 1);
      return date.toLocaleDateString('en-US', { month: 'short' });
    }

    const totalMs = end.getTime() - start.getTime();
    const date = new Date(start.getTime() + (totalMs / bucketCount) * index);

    if (period === 'day') {
      return date.toLocaleTimeString('en-US', {
        hour: 'numeric',
        hour12: true,
      });
    }

    if (period === 'week') {
      return date.toLocaleDateString('en-US', { weekday: 'short' });
    }

    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
    });
  }

  private getPeriodRange(period: DashboardPeriod, now: Date) {
    if (period === 'year') {
      const start = new Date(now.getFullYear(), now.getMonth() - 11, 1);
      const previousEnd = new Date(start.getTime() - 1);
      const previousStart = new Date(
        previousEnd.getFullYear(),
        previousEnd.getMonth() - 11,
        1,
      );

      return {
        start,
        end: now,
        previousStart,
        previousEnd,
      };
    }

    const durationMs =
      period === 'day'
        ? 24 * 60 * 60 * 1000
        : period === 'week'
          ? 7 * 24 * 60 * 60 * 1000
          : 30 * 24 * 60 * 60 * 1000;

    const start = new Date(now.getTime() - durationMs);
    const previousEnd = new Date(start.getTime() - 1);
    const previousStart = new Date(previousEnd.getTime() - durationMs);

    return {
      start,
      end: now,
      previousStart,
      previousEnd,
    };
  }

  private prettyStatus(value: unknown) {
    if (!value) {
      return 'Created';
    }

    return String(value)
      .replace(/[_-]+/g, ' ')
      .replace(/\b\w/g, (letter) => letter.toUpperCase());
  }
}

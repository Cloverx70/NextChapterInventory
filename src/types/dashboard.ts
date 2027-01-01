export type DashboardPeriod = 'day' | 'week' | 'month' | 'year';
export type Currency = '$' | '€';

export interface MoneyTotal {
  currency: Currency;
  value: number;
}

export interface InventoryValue {
  currency: Currency;
  retailValue: number;
  wholesaleValue: number;
  potentialProfit: number;
}

export interface DashboardProduct {
  id: string;
  sku: string;
  title: string;
  stock: number;
  status: 'active' | 'out-of-stock' | 'low-on-stock' | 'inactive';
  currency: Currency;
  price: number;
  imageUrl: string | null;
  category: string;
}

export interface DashboardOrder {
  id: string;
  orderNumber: string;
  customerName: string;
  status: string;
  paymentStatus: string;
  grandTotal: number;
  currency: Currency;
  createdAt: string;
}

export interface DashboardActivity {
  id: string;
  type: 'order' | 'shipment';
  title: string;
  description: string;
  actor: string | null;
  createdAt: string;
}

export interface DashboardTrendPoint {
  label: string;
  orders: number;
  usd: number;
  eur: number;
}

export interface DashboardOverview {
  period: DashboardPeriod;
  generatedAt: string;
  kpis: {
    totalProducts: number;
    totalUnits: number;
    inventoryValue: InventoryValue[];
    ordersInPeriod: number;
    previousOrdersInPeriod: number;
    orderCountChangePercent: number | null;
    orderValue: MoneyTotal[];
    lowStock: number;
    outOfStock: number;
  };
  inventory: {
    totalProducts: number;
    totalUnits: number;
    lowStock: number;
    outOfStock: number;
    inactiveProducts: number;
    lowStockProducts: DashboardProduct[];
  };
  categories: {
    total: number;
    active: number;
    hidden: number;
    featured: number;
  };
  deals: {
    total: number;
    running: number;
    scheduled: number;
    paused: number;
    expired: number;
  };
  orders: {
    count: number;
    value: MoneyTotal[];
    byStatus: Record<string, number>;
    byPaymentStatus: Record<string, number>;
    recent: DashboardOrder[];
  };
  shipping: {
    count: number;
    byStatus: Record<string, number>;
  };
  trend: DashboardTrendPoint[];
  activity: DashboardActivity[];
}

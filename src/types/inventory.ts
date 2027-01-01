export type Currency = "$" | "€";

export type ProductStatus = "active" | "inactive";
export type StockState = "in-stock" | "low-stock" | "out-of-stock";

export interface CategorySummary {
  id: string;
  name: string;
  slug: string;
  status: "active" | "hidden";
  featured: boolean;
  productCount?: number;
  createdAt: string;
  updatedAt: string;
}

export interface Product {
  id: string;
  ImageURL: string | null;
  title: string;
  sku: string;
  stock: number;
  lowStockThreshold: number;
  status: ProductStatus;
  costPrice: number;
  sellingPrice: number;
  currency: Currency;
  categoryId: string | null;
  category: CategorySummary | null;
  stockState: StockState;
  unitProfit: number;
  marginPercent: number;
  createdAt: string;
  updatedAt: string;
}

export interface ProductInput {
  title: string;
  sku: string;
  status: ProductStatus;
  costPrice: number;
  sellingPrice: number;
  currency: Currency;
  categoryId?: string | null;
  removeImage?: boolean;
}

export interface StockRecountInput {
  stockAdjustment: number;
  type: "increment" | "decrement";
  reason: string;
  notes?: string;
}

export type DealType =
  | "PERCENT_OFF"
  | "AMOUNT_OFF"
  | "BOGO"
  | "QUANTITY_PRICE"
  | "PROMO_CODE"
  | "CART_THRESHOLD";

export type DealScope = "products" | "categories" | "cart";
export type DealStatus = "draft" | "active" | "paused";
export type EffectiveDealStatus =
  | "draft"
  | "paused"
  | "scheduled"
  | "active"
  | "expired";

export interface Deal {
  id: string;
  title: string;
  description: string | null;
  type: DealType;
  scope: DealScope;
  config: Record<string, unknown>;
  targetIds: string[];
  priority: number;
  status: DealStatus;
  effectiveStatus: EffectiveDealStatus;
  stackable: boolean;
  start: string | null;
  end: string | null;
  summary: string;
  products: Array<{
    id: string;
    title: string;
    sku: string;
    ImageURL: string | null;
  }>;
  categories: Array<{
    id: string;
    name: string;
    slug: string;
  }>;
  createdAt: string;
  updatedAt: string;
}

export interface DealInput {
  title: string;
  description?: string;
  type: DealType;
  scope: DealScope;
  config: Record<string, unknown>;
  targetIds: string[];
  priority: number;
  status: DealStatus;
  stackable: boolean;
  start?: string | null;
  end?: string | null;
}

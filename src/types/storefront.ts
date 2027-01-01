export type StoreCurrency = "$" | "€";

export type StoreAvailability = "in-stock" | "low-stock" | "out-of-stock";

export interface StoreCategory {
  id: string;
  name: string;
  slug: string;
  featured: boolean;
  productCount: number;
}

export interface StoreProduct {
  id: string;
  title: string;
  sku: string;
  ImageURL: string | null;
  stock: number;
  price: number;
  currency: StoreCurrency;
  availability: StoreAvailability;
  category: null | {
    id: string;
    name: string;
    slug: string;
  };
}

export type StoreDealType =
  | "PERCENT_OFF"
  | "AMOUNT_OFF"
  | "BOGO"
  | "QUANTITY_PRICE"
  | "PROMO_CODE"
  | "CART_THRESHOLD";

export type StoreDealScope = "products" | "categories" | "cart";

export interface StoreDeal {
  id: string;
  title: string;
  description: string | null;
  type: StoreDealType;
  scope: StoreDealScope;
  config: Record<string, unknown>;
  priority: number;
  stackable: boolean;
  start: string | null;
  end: string | null;
  summary: string;
  products: Array<{
    id: string;
    title: string;
    ImageURL: string | null;
  }>;
  categories: Array<{
    id: string;
    name: string;
    slug: string;
  }>;
}

export interface StoreProductsPage {
  products: StoreProduct[];
  page: number;
  limit: number;
  total: number;
  hasMore: boolean;
}

export interface StoreHomeData {
  latestBooks: StoreProduct[];
  categories: StoreCategory[];
  deals: StoreDeal[];
}

export interface StoreQuoteItem {
  productId: string;
  title: string;
  ImageURL: string | null;
  quantity: number;
  currency: StoreCurrency;
  unitPrice: number;
  subtotal: number;
  discount: number;
  total: number;
  appliedDealIds: string[];
}

export interface StoreQuote {
  items: StoreQuoteItem[];
  appliedDeals: Array<{
    id: string;
    title: string;
    type: StoreDealType;
    summary: string;
  }>;
  promoCode: string | null;
  totals: Array<{
    currency: StoreCurrency;
    subtotal: number;
    discount: number;
    total: number;
  }>;
}

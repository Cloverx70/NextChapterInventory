import { AxiosInstance } from '@/lib/constants';
import { handleError } from '@/lib/utils';
import type {
  StoreCategory,
  StoreDeal,
  StoreHomeData,
  StoreProduct,
  StoreProductsPage,
  StoreQuote,
} from '@/types/storefront';

interface ApiResponse<T> {
  code: number;
  message: string;
  data: T;
}

export async function getStoreHome() {
  try {
    const res = await AxiosInstance.get<ApiResponse<StoreHomeData>>('/store/home');
    return res.data.data;
  } catch (error) {
    handleError(error);
    throw error;
  }
}

export async function getStoreProducts(input: {
  q?: string;
  category?: string;
  deal?: string;
  limit?: number;
  page?: number;
}) {
  try {
    const res = await AxiosInstance.get<ApiResponse<StoreProductsPage>>('/store/products', {
      params: {
        q: input.q?.trim() || undefined,
        category: input.category || undefined,
        deal: input.deal || undefined,
        l: input.limit ?? 20,
        p: input.page ?? 1,
      },
    });

    return res.data.data;
  } catch (error) {
    handleError(error);
    throw error;
  }
}

export async function getStoreProduct(id: string) {
  try {
    const res = await AxiosInstance.get<ApiResponse<{ product: StoreProduct }>>(
      `/store/products/${id}`,
    );
    return res.data.data.product;
  } catch (error) {
    handleError(error);
    throw error;
  }
}

export async function getStoreCategories() {
  try {
    const res = await AxiosInstance.get<
      ApiResponse<{ categories: StoreCategory[] }>
    >('/store/categories');
    return res.data.data.categories;
  } catch (error) {
    handleError(error);
    throw error;
  }
}

export async function getStoreCategory(slug: string) {
  try {
    const res = await AxiosInstance.get<
      ApiResponse<{ category: Omit<StoreCategory, 'productCount'> }>
    >(`/store/categories/${slug}`);
    return res.data.data.category;
  } catch (error) {
    handleError(error);
    throw error;
  }
}

export async function getStoreDeals() {
  try {
    const res = await AxiosInstance.get<ApiResponse<{ deals: StoreDeal[] }>>(
      '/store/deals',
    );
    return res.data.data.deals;
  } catch (error) {
    handleError(error);
    throw error;
  }
}

export async function getStoreDeal(id: string) {
  try {
    const res = await AxiosInstance.get<
      ApiResponse<{ deal: StoreDeal; eligibleProducts: StoreProduct[] }>
    >(`/store/deals/${id}`);
    return res.data.data;
  } catch (error) {
    handleError(error);
    throw error;
  }
}

export async function quoteStoreCart(input: {
  items: Array<{ productId: string; quantity: number }>;
  promoCode?: string;
}) {
  try {
    const res = await AxiosInstance.post<ApiResponse<StoreQuote>>(
      '/store/cart/quote',
      input,
    );
    return res.data.data;
  } catch (error) {
    handleError(error);
    throw error;
  }
}

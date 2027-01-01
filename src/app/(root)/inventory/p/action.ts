import { AxiosInstance } from "@/lib/constants";
import { handleError } from "@/lib/utils";
import { Product, ProductInput, StockRecountInput } from "@/types/inventory";

interface ApiResponse<T> {
  code: number;
  message: string;
  data: T;
}

// Compatibility shape returned by the CURRENT ProductService/entity.
// It is intentionally isolated here so the rest of the frontend never uses
// wholesalePrice/profitPrice/totalPrice terminology.
interface LegacyProductApi {
  id: string;
  ImageURL: string | null;
  title: string;
  sku: string;
  stock: number;
  status: "active" | "out-of-stock" | "low-on-stock" | "inactive";
  wholesalePrice: number | string;
  profitPrice: number | string;
  totalPrice: number | string | null;
  currency: "$" | "€";
  category: Product["category"];
  createdAt: string;
  updatedAt: string;
}

interface LegacyProductsPageData {
  products: LegacyProductApi[];
  page: number;
  limit: number;
  total: number;
  hasMore: boolean;
}

export interface ProductsPageData {
  products: Product[];
  page: number;
  limit: number;
  total: number;
  hasMore: boolean;
}

const LOW_STOCK_THRESHOLD = 5;

function normalizeProduct(raw: LegacyProductApi): Product {
  const costPrice = Number(raw.wholesalePrice ?? 0);
  const fallbackSellingPrice = costPrice + Number(raw.profitPrice ?? 0);
  const sellingPrice = Number(raw.totalPrice ?? fallbackSellingPrice);
  const unitProfit = sellingPrice - costPrice;
  const marginPercent =
    sellingPrice > 0 ? (unitProfit / sellingPrice) * 100 : 0;

  return {
    id: raw.id,
    ImageURL: raw.ImageURL ?? null,
    title: raw.title,
    sku: raw.sku,
    stock: Number(raw.stock ?? 0),
    lowStockThreshold: LOW_STOCK_THRESHOLD,
    // Low/out-of-stock are inventory health, not publishing state.
    status: raw.status === "inactive" ? "inactive" : "active",
    costPrice,
    sellingPrice,
    currency: raw.currency,
    categoryId: raw.category?.id ?? null,
    category: raw.category ?? null,
    stockState:
      Number(raw.stock ?? 0) <= 0
        ? "out-of-stock"
        : Number(raw.stock ?? 0) <= LOW_STOCK_THRESHOLD
          ? "low-stock"
          : "in-stock",
    unitProfit,
    marginPercent,
    createdAt: raw.createdAt,
    updatedAt: raw.updatedAt,
  };
}

export async function getProducts(q = "", limit = 20, page = 1) {
  try {
    const res = await AxiosInstance.get<ApiResponse<LegacyProductsPageData>>(
      "/product",
      {
        params: { q: q.trim() || undefined, l: limit, p: page },
        withCredentials: true,
      },
    );

    return {
      ...res.data.data,
      products: res.data.data.products.map(normalizeProduct),
    } satisfies ProductsPageData;
  } catch (error) {
    handleError(error);
    throw error;
  }
}

export async function getProduct(id: string) {
  try {
    const res = await AxiosInstance.get<ApiResponse<LegacyProductApi>>(
      `/product/${id}`,
      {
        withCredentials: true,
      },
    );
    return normalizeProduct(res.data.data);
  } catch (error) {
    handleError(error);
    throw error;
  }
}

function appendLegacyProductFormData(
  formData: FormData,
  input: Partial<ProductInput>,
  image?: File,
) {
  if (image) formData.append("image", image);
  if (input.title !== undefined) formData.append("title", input.title);
  if (input.sku !== undefined) formData.append("sku", input.sku);
  if (input.costPrice !== undefined)
    formData.append("wholesalePrice", String(input.costPrice));

  // CURRENT ProductService expects "profitPrice" as the profit amount and
  // calculates totalPrice. We derive it from the enterprise-facing fields.
  if (input.sellingPrice !== undefined || input.costPrice !== undefined) {
    const cost = Number(input.costPrice ?? 0);
    const selling = Number(input.sellingPrice ?? cost);
    formData.append("profitPrice", String(Math.max(0, selling - cost)));
  }

  if (input.currency !== undefined) formData.append("currency", input.currency);
  if (input.status !== undefined) formData.append("status", input.status);
  if (input.removeImage === true) formData.append("removeImage", "true");

  // Preserve the current backend field name so ProductService/AWS stays intact.
  if (input.categoryId === null) formData.append("cid", "null");
  else if (input.categoryId !== undefined)
    formData.append("cid", input.categoryId);
}

export async function createProduct(input: ProductInput, image?: File) {
  try {
    const formData = new FormData();
    const {
      status: _status,
      removeImage: _removeImage,
      categoryId,
      ...createInput
    } = input;
    appendLegacyProductFormData(
      formData,
      { ...createInput, categoryId: categoryId ?? undefined },
      image,
    );
    const res = await AxiosInstance.post<ApiResponse<LegacyProductApi>>(
      "/product",
      formData,
      {
        withCredentials: true,
      },
    );
    return res.data.data ? normalizeProduct(res.data.data) : undefined;
  } catch (error) {
    handleError(error);
    throw error;
  }
}

export async function updateProduct(
  id: string,
  input: Partial<ProductInput>,
  image?: File,
) {
  try {
    const formData = new FormData();
    appendLegacyProductFormData(formData, input, image);
    const res = await AxiosInstance.put<ApiResponse<LegacyProductApi>>(
      `/product/${id}`,
      formData,
      { withCredentials: true },
    );
    return res.data.data ? normalizeProduct(res.data.data) : undefined;
  } catch (error) {
    handleError(error);
    throw error;
  }
}

export async function recountStock(
  id: string,
  input: Partial<StockRecountInput>,
) {
  try {
    const res = await AxiosInstance.put<ApiResponse<LegacyProductApi>>(
      `/product/stock-recount/${id}`,
      input,
      { withCredentials: true },
    );
    return res.data.data ? normalizeProduct(res.data.data) : undefined;
  } catch (error) {
    handleError(error);
    throw error;
  }
}

export async function duplicateProduct(id: string) {
  try {
    const res = await AxiosInstance.post<ApiResponse<LegacyProductApi>>(
      `/product/duplicate/${id}`,
      {},
      { withCredentials: true },
    );
    return res.data.data ? normalizeProduct(res.data.data) : undefined;
  } catch (error) {
    handleError(error);
    throw error;
  }
}

export async function deleteProduct(id: string) {
  try {
    const res = await AxiosInstance.delete<ApiResponse<undefined>>(
      `/product/${id}`,
      {
        withCredentials: true,
      },
    );
    return res.data;
  } catch (error) {
    handleError(error);
    throw error;
  }
}

import { AxiosInstance } from "@/lib/constants";
import { CategorySummary } from "@/types/inventory";
import { handleError } from "@/lib/utils";

interface ApiResponse<T> {
  code: number;
  message: string;
  data: T;
}

export interface CategoriesPageData {
  categories: CategorySummary[];
  page: number;
  limit: number;
  total: number;
  hasMore: boolean;
}

export interface CategoryInput {
  name: string;
  status: "active" | "hidden";
  featured: boolean;
}

export async function getCategories(q = "", limit = 20, page = 1) {
  try {
    const res = await AxiosInstance.get<ApiResponse<CategoriesPageData>>(
      "/category",
      {
        params: { q: q.trim() || undefined, l: limit, p: page },
        withCredentials: true,
      },
    );
    return res.data.data;
  } catch (error) {
    handleError(error);
    throw error;
  }
}

export async function getCategory(id: string) {
  try {
    const res = await AxiosInstance.get<ApiResponse<CategorySummary>>(
      `/category/${id}`,
      { withCredentials: true },
    );
    return res.data.data;
  } catch (error) {
    handleError(error);
    throw error;
  }
}

export async function createCategory(input: CategoryInput) {
  try {
    const res = await AxiosInstance.post<ApiResponse<CategorySummary>>(
      "/category",
      input,
      { withCredentials: true },
    );
    return res.data.data;
  } catch (error) {
    handleError(error);
    throw error;
  }
}

export async function updateCategory(
  id: string,
  input: Partial<CategoryInput>,
) {
  try {
    const res = await AxiosInstance.put<ApiResponse<CategorySummary>>(
      `/category/${id}`,
      input,
      { withCredentials: true },
    );
    return res.data.data;
  } catch (error) {
    handleError(error);
    throw error;
  }
}

export async function deleteCategory(id: string) {
  try {
    const res = await AxiosInstance.delete<ApiResponse<undefined>>(
      `/category/${id}`,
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

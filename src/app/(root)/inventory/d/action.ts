import { AxiosInstance } from '@/lib/constants';
import { handleError } from '@/lib/utils';
import type { Deal, DealInput } from '@/types/inventory';

interface ApiResponse<T> {
  code: number;
  message: string;
  data: T;
}

export interface DealsPageData {
  deals: Deal[];
  page: number;
  limit: number;
  total: number;
  hasMore: boolean;
}

export async function getDeals(q = '', limit = 20, page = 1) {
  try {
    const res = await AxiosInstance.get<ApiResponse<DealsPageData>>('/deal', {
      params: { q: q.trim() || undefined, l: limit, p: page },
      withCredentials: true,
    });
    return res.data.data;
  } catch (error) {
    handleError(error);
    throw error;
  }
}

export async function getDeal(id: string) {
  try {
    const res = await AxiosInstance.get<ApiResponse<Deal>>(`/deal/${id}`, {
      withCredentials: true,
    });
    return res.data.data;
  } catch (error) {
    handleError(error);
    throw error;
  }
}

export async function createDeal(input: DealInput) {
  try {
    const res = await AxiosInstance.post<ApiResponse<Deal>>('/deal', input, {
      withCredentials: true,
    });
    return res.data.data;
  } catch (error) {
    handleError(error);
    throw error;
  }
}

export async function updateDeal(id: string, input: DealInput) {
  try {
    const res = await AxiosInstance.put<ApiResponse<Deal>>(`/deal/${id}`, input, {
      withCredentials: true,
    });
    return res.data.data;
  } catch (error) {
    handleError(error);
    throw error;
  }
}

export async function deleteDeal(id: string) {
  try {
    const res = await AxiosInstance.delete<ApiResponse<undefined>>(`/deal/${id}`, {
      withCredentials: true,
    });
    return res.data;
  } catch (error) {
    handleError(error);
    throw error;
  }
}

import { AxiosInstance } from '@/lib/constants';
import { handleError } from '@/lib/utils';
import type {
  DashboardOverview,
  DashboardPeriod,
} from '@/types/dashboard';

interface ApiResponse<T> {
  code: number;
  message: string;
  data: T;
}

export async function GetDashboardOverview(period: DashboardPeriod) {
  try {
    const res = await AxiosInstance.get<ApiResponse<DashboardOverview>>(
      '/dashboard/overview',
      {
        params: { period },
        withCredentials: true,
      },
    );

    return res.data.data;
  } catch (error) {
    handleError(error);
    throw error;
  }
}

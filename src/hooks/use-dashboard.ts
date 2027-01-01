'use client';

import { useQuery } from '@tanstack/react-query';

import { GetDashboardOverview } from '@/app/(root)/dashboard/action';
import type { DashboardPeriod } from '@/types/dashboard';

export const dashboardKeys = {
  all: ['dashboard'] as const,
  overview: (period: DashboardPeriod) =>
    ['dashboard', 'overview', period] as const,
};

export function useDashboardOverview(period: DashboardPeriod) {
  return useQuery({
    queryKey: dashboardKeys.overview(period),
    queryFn: () => GetDashboardOverview(period),
    staleTime: 30_000,
  });
}

import { IsIn, IsOptional } from 'class-validator';

export const DASHBOARD_PERIODS = ['day', 'week', 'month', 'year'] as const;

export type DashboardPeriod = (typeof DASHBOARD_PERIODS)[number];

export class DashboardQueryDto {
  @IsOptional()
  @IsIn(DASHBOARD_PERIODS)
  period: DashboardPeriod = 'month';
}

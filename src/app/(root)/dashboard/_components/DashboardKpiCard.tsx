import type { LucideIcon } from 'lucide-react';
import { TrendingDown, TrendingUp } from 'lucide-react';
import type { ReactNode } from 'react';

import { Card, CardContent } from '@/components/ui/card';

interface DashboardKpiCardProps {
  title: string;
  value: ReactNode;
  subtitle: string;
  icon: LucideIcon;
  tone?: 'default' | 'warning' | 'danger';
  trend?: number | null;
  trendLabel?: string;
}

export default function DashboardKpiCard({
  title,
  value,
  subtitle,
  icon: Icon,
  tone = 'default',
  trend,
  trendLabel = 'vs previous period',
}: DashboardKpiCardProps) {
  const iconTone = {
    default: 'bg-accent-burgundy/10 text-accent-burgundy',
    warning: 'bg-amber-50 text-amber-700',
    danger: 'bg-red-50 text-red-700',
  }[tone];

  const hasTrend = trend !== undefined;
  const positive = typeof trend === 'number' && trend >= 0;

  return (
    <Card className="group min-w-0 border-border/70 bg-white shadow-sm transition duration-200 hover:-translate-y-0.5 hover:shadow-md">
      <CardContent className="p-5">
        <div className="mb-5 flex items-start justify-between gap-3">
          <div
            className={`flex size-10 shrink-0 items-center justify-center rounded-xl ${iconTone}`}
          >
            <Icon className="size-[18px]" />
          </div>

          {hasTrend && (
            <div className="flex min-w-0 flex-col items-end">
              {trend === null ? (
                <span className="text-xs font-semibold text-accent-burgundy">
                  New activity
                </span>
              ) : (
                <span
                  className={`flex items-center gap-1 text-xs font-semibold ${
                    positive ? 'text-success' : 'text-danger'
                  }`}
                >
                  {positive ? (
                    <TrendingUp className="size-3" />
                  ) : (
                    <TrendingDown className="size-3" />
                  )}
                  {Math.abs(trend)}%
                </span>
              )}

              <span className="mt-0.5 hidden text-[10px] text-secondary-text xl:block">
                {trendLabel}
              </span>
            </div>
          )}
        </div>

        <p className="text-xs font-semibold uppercase tracking-[0.08em] text-secondary-text">
          {title}
        </p>

        <div className="mt-1 min-w-0 text-2xl font-semibold tracking-tight text-primary-text">
          {value}
        </div>

        <p className="mt-1 truncate text-xs text-secondary-text">{subtitle}</p>
      </CardContent>
    </Card>
  );
}

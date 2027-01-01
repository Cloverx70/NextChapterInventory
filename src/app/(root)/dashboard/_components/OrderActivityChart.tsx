'use client';

import { TrendingDown, TrendingUp } from 'lucide-react';
import { Area, AreaChart, CartesianGrid, XAxis } from 'recharts';

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from '@/components/ui/chart';
import type { DashboardOverview } from '@/types/dashboard';

const chartConfig = {
  orders: {
    label: 'Orders',
    color: '#9b3040',
  },
} satisfies ChartConfig;

export default function OrderActivityChart({
  dashboard,
}: {
  dashboard: DashboardOverview;
}) {
  const trend = dashboard.kpis.orderCountChangePercent;
  const positive = trend !== null && trend >= 0;

  return (
    <Card className="min-w-0 overflow-hidden border-border/70 bg-white shadow-sm xl:col-span-8">
      <CardHeader className="gap-4 p-5 sm:flex-row sm:items-start sm:justify-between sm:p-6">
        <div>
          <CardTitle className="text-base font-semibold text-primary-text">
            Order activity
          </CardTitle>
          <CardDescription className="mt-1 text-secondary-text">
            Orders created during the selected period.
          </CardDescription>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {dashboard.orders.value.map((money) => (
            <div
              key={money.currency}
              className="rounded-xl border border-border bg-section-bg px-3 py-2"
            >
              <p className="text-[10px] font-semibold uppercase tracking-wide text-secondary-text">
                Order value
              </p>
              <p className="text-sm font-semibold text-primary-text">
                {formatMoney(money.currency, money.value)}
              </p>
            </div>
          ))}

          {dashboard.orders.value.length === 0 && (
            <div className="rounded-xl border border-border bg-section-bg px-3 py-2">
              <p className="text-[10px] font-semibold uppercase tracking-wide text-secondary-text">
                Order value
              </p>
              <p className="text-sm font-semibold text-primary-text">—</p>
            </div>
          )}
        </div>
      </CardHeader>

      <CardContent className="px-2 pb-4 sm:px-5 sm:pb-5">
        <div className="mb-3 flex flex-wrap items-end gap-x-3 gap-y-1 px-3">
          <span className="text-3xl font-semibold tracking-tight text-primary-text">
            {dashboard.orders.count.toLocaleString()}
          </span>

          <span className="mb-1 text-xs text-secondary-text">
            orders in this period
          </span>

          {trend !== null && (
            <span
              className={`mb-1 ml-auto flex items-center gap-1 text-xs font-semibold ${
                positive ? 'text-success' : 'text-danger'
              }`}
            >
              {positive ? (
                <TrendingUp className="size-3.5" />
              ) : (
                <TrendingDown className="size-3.5" />
              )}
              {Math.abs(trend)}% vs previous
            </span>
          )}
        </div>

        <ChartContainer
          config={chartConfig}
          className="h-[230px] w-full sm:h-[280px]"
        >
          <AreaChart
            accessibilityLayer
            data={dashboard.trend}
            margin={{ left: 8, right: 8, top: 12 }}
          >
            <defs>
              <linearGradient id="ordersGradient" x1="0" y1="0" x2="0" y2="1">
                <stop
                  offset="5%"
                  stopColor="var(--color-orders)"
                  stopOpacity={0.3}
                />
                <stop
                  offset="95%"
                  stopColor="var(--color-orders)"
                  stopOpacity={0}
                />
              </linearGradient>
            </defs>

            <CartesianGrid vertical={false} strokeDasharray="4 4" />

            <XAxis
              dataKey="label"
              axisLine={false}
              tickLine={false}
              tickMargin={10}
              minTickGap={14}
            />

            <ChartTooltip
              cursor={false}
              content={<ChartTooltipContent indicator="line" />}
            />

            <Area
              dataKey="orders"
              type="natural"
              stroke="var(--color-orders)"
              strokeWidth={2.5}
              fill="url(#ordersGradient)"
            />
          </AreaChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}

function formatMoney(currency: '$' | '€', value: number) {
  return `${currency}${value.toLocaleString(undefined, {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  })}`;
}

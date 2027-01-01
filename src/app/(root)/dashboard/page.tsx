"use client";

import {
  AlertTriangle,
  BookOpen,
  CircleDollarSign,
  Package,
  RefreshCw,
  ShoppingBag,
} from "lucide-react";
import { AttentionPanel, SnapshotGrid } from "./_components/DashboardPanels";
import type { DashboardPeriod, InventoryValue } from "@/types/dashboard";
import {
  InventoryHealth,
  RecentActivity,
  RecentOrders,
} from "./_components/DashboardLists";

import { Button } from "@/components/ui/button";
import DashboardKpiCard from "./_components/DashboardKpiCard";
import DashboardSkeleton from "./_components/DashboardSkeleton";
import OrderActivityChart from "./_components/OrderActivityChart";
import { useDashboardOverview } from "@/hooks/use-dashboard";
import { useState } from "react";

const PERIODS: Array<{ label: string; value: DashboardPeriod }> = [
  { label: "Day", value: "day" },
  { label: "Week", value: "week" },
  { label: "Month", value: "month" },
  { label: "Year", value: "year" },
];

export default function DashboardPage() {
  const [period, setPeriod] = useState<DashboardPeriod>("month");
  const dashboard = useDashboardOverview(period);

  if (dashboard.isPending) {
    return <DashboardSkeleton />;
  }

  if (dashboard.isError || !dashboard.data) {
    return (
      <main className="min-w-0 flex-1 bg-section-bg">
        <section className="mx-auto flex min-h-[70vh] w-full max-w-[1800px] items-center justify-center p-4 sm:p-6">
          <div className="w-full max-w-md rounded-3xl border border-border bg-white p-7 text-center shadow-sm">
            <div className="mx-auto flex size-12 items-center justify-center rounded-xl bg-red-50 text-danger">
              <AlertTriangle className="size-5" />
            </div>

            <h1 className="mt-4 text-xl font-semibold text-primary-text">
              Dashboard could not be loaded
            </h1>

            <p className="mt-2 text-sm leading-6 text-secondary-text">
              The overview request failed. Your inventory data was not changed.
            </p>

            <Button
              onClick={() => dashboard.refetch()}
              className="mt-5 bg-accent-burgundy text-white hover:bg-primary-hover"
            >
              <RefreshCw className="size-4" />
              Try again
            </Button>
          </div>
        </section>
      </main>
    );
  }

  const data = dashboard.data;
  const stockAlerts = data.inventory.lowStock + data.inventory.outOfStock;

  return (
    <main className="min-w-0 flex-1 bg-section-bg">
      <section className="mx-auto flex w-full max-w-[1800px] flex-col gap-5 p-4 sm:p-5 lg:p-6">
        <header className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="min-w-0">
            <div className="mb-2 flex items-center gap-2">
              <div className="flex size-8 items-center justify-center rounded-lg bg-accent-burgundy/10 text-accent-burgundy">
                <BookOpen className="size-4" />
              </div>

              <span className="text-xs font-semibold uppercase tracking-[0.15em] text-secondary-text">
                Next Chapter
              </span>
            </div>

            <h1 className="text-2xl font-semibold tracking-tight text-primary-text sm:text-3xl">
              Business Overview
            </h1>

            <p className="mt-1 max-w-2xl text-sm text-secondary-text">
              Inventory, orders, fulfillment and promotions from one live view.
            </p>
          </div>

          <div className="flex w-full items-center gap-1 rounded-xl border border-border bg-white p-1 shadow-sm lg:w-auto">
            {PERIODS.map((item) => (
              <button
                key={item.value}
                type="button"
                onClick={() => setPeriod(item.value)}
                className={`flex-1 rounded-lg px-3 py-2 text-xs font-semibold transition sm:px-4 lg:flex-none ${
                  period === item.value
                    ? "bg-accent-burgundy text-white shadow-sm"
                    : "text-secondary-text hover:bg-soft-bg hover:text-primary-text"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </header>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <DashboardKpiCard
            title="Total Products"
            value={data.kpis.totalProducts.toLocaleString()}
            subtitle={`${data.kpis.totalUnits.toLocaleString()} units currently on hand`}
            icon={Package}
          />

          <DashboardKpiCard
            title="Inventory Retail Value"
            value={<MoneyValues inventory={data.kpis.inventoryValue} />}
            subtitle="Current stock × retail price, separated by currency"
            icon={CircleDollarSign}
          />

          <DashboardKpiCard
            title="Orders"
            value={data.kpis.ordersInPeriod.toLocaleString()}
            subtitle={`${data.kpis.previousOrdersInPeriod.toLocaleString()} in previous period`}
            icon={ShoppingBag}
            trend={data.kpis.orderCountChangePercent}
          />

          <DashboardKpiCard
            title="Stock Alerts"
            value={stockAlerts.toLocaleString()}
            subtitle={`${data.inventory.lowStock} low · ${data.inventory.outOfStock} out of stock`}
            icon={AlertTriangle}
            tone={data.inventory.outOfStock > 0 ? "danger" : "warning"}
          />
        </div>

        <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
          <OrderActivityChart dashboard={data} />
          <AttentionPanel dashboard={data} />
        </div>

        <SnapshotGrid dashboard={data} />

        <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
          <InventoryHealth products={data.inventory.lowStockProducts} />
          <RecentOrders orders={data.orders.recent} />
        </div>

        <RecentActivity activity={data.activity} />
      </section>
    </main>
  );
}

function MoneyValues({ inventory }: { inventory: InventoryValue[] }) {
  if (inventory.length === 0) {
    return <span>—</span>;
  }

  return (
    <div className="flex min-w-0 flex-wrap items-baseline gap-x-2 gap-y-0.5">
      {inventory.map((money, index) => (
        <span
          key={money.currency}
          className={index > 0 ? "text-base text-secondary-text" : ""}
        >
          {formatMoney(money.currency, money.retailValue)}
        </span>
      ))}
    </div>
  );
}

function formatMoney(currency: "$" | "€", value: number) {
  return `${currency}${value.toLocaleString(undefined, {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  })}`;
}

import {
  AlertTriangle,
  ArrowUpRight,
  BadgePercent,
  Boxes,
  Clock3,
  Layers3,
  PackageX,
  ShoppingBag,
  Truck,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

import { Button } from "@/components/ui/button";
import type { DashboardOverview } from "@/types/dashboard";
import Link from "next/link";

export function AttentionPanel({
  dashboard,
}: {
  dashboard: DashboardOverview;
}) {
  const pendingOrders = getStatusCount(dashboard.orders.byStatus, "pending");
  const pendingShipments = getStatusCount(
    dashboard.shipping.byStatus,
    "pending",
  );

  return (
    <Card className="border-0 bg-accent-burgundy text-white shadow-sm xl:col-span-4">
      <CardContent className="flex h-full flex-col p-5 sm:p-6">
        <div className="flex size-10 items-center justify-center rounded-xl bg-white/10">
          <AlertTriangle className="size-5 text-white" />
        </div>

        <div className="mt-4">
          <h2 className="text-lg font-semibold">Needs your attention</h2>
          <p className="mt-1 text-sm leading-6 text-white/65">
            Operational issues worth checking before they become blockers.
          </p>
        </div>

        <div className="mt-5 flex flex-1 flex-col gap-2.5">
          <AttentionRow
            icon={PackageX}
            title="Out of stock"
            description="Unavailable products"
            value={dashboard.inventory.outOfStock}
            danger
          />

          <AttentionRow
            icon={AlertTriangle}
            title="Low stock"
            description="Products marked low on stock"
            value={dashboard.inventory.lowStock}
          />

          <AttentionRow
            icon={Clock3}
            title="Pending orders"
            description="Orders waiting in the queue"
            value={pendingOrders}
          />

          <AttentionRow
            icon={Truck}
            title="Pending shipments"
            description="Shipments not yet progressed"
            value={pendingShipments}
          />
        </div>

        <div className="mt-5 grid grid-cols-2 gap-2">
          <Button
            asChild
            variant="secondary"
            className="bg-white text-accent-burgundy hover:bg-white/90"
          >
            <Link href="/inventory/p">
              Inventory
              <ArrowUpRight className="size-4" />
            </Link>
          </Button>

          <Button
            asChild
            variant="secondary"
            className="bg-white/10 text-white hover:bg-white/15"
          >
            <Link href="/orders">
              Orders
              <ArrowUpRight className="size-4" />
            </Link>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

export function SnapshotGrid({ dashboard }: { dashboard: DashboardOverview }) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 2xl:grid-cols-4">
      <SnapshotCard
        icon={Boxes}
        title="Inventory"
        value={dashboard.inventory.totalUnits.toLocaleString()}
        description="Units currently on hand"
        items={[
          ["Products", dashboard.inventory.totalProducts],
          ["Low stock", dashboard.inventory.lowStock],
          ["Out", dashboard.inventory.outOfStock],
        ]}
      />

      <SnapshotCard
        icon={ShoppingBag}
        title="Orders"
        value={dashboard.orders.count.toLocaleString()}
        description="Created in selected period"
        items={topBreakdownItems(dashboard.orders.byStatus, 3)}
      />

      <SnapshotCard
        icon={Truck}
        title="Shipping"
        value={dashboard.shipping.count.toLocaleString()}
        description="Shipments in selected period"
        items={topBreakdownItems(dashboard.shipping.byStatus, 3)}
      />

      <SnapshotCard
        icon={BadgePercent}
        title="Catalog"
        value={dashboard.categories.total.toLocaleString()}
        description="Categories and promotions"
        items={[
          ["Featured", dashboard.categories.featured],
          ["Live deals", dashboard.deals.running],
          ["Scheduled", dashboard.deals.scheduled],
        ]}
      />
    </div>
  );
}

function AttentionRow({
  icon: Icon,
  title,
  description,
  value,
  danger = false,
}: {
  icon: typeof AlertTriangle;
  title: string;
  description: string;
  value: number;
  danger?: boolean;
}) {
  return (
    <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.06] p-3.5">
      <div
        className={`flex size-9 shrink-0 items-center justify-center rounded-lg ${
          danger ? "bg-red-400/15 text-red-100" : "bg-white/10 text-white"
        }`}
      >
        <Icon className="size-4" />
      </div>

      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium text-white">{title}</p>
        <p className="truncate text-xs text-white/55">{description}</p>
      </div>

      <span
        className={`flex min-w-8 items-center justify-center rounded-lg px-2 py-1 text-sm font-semibold ${
          danger ? "bg-red-400/15 text-red-100" : "bg-white/10 text-white"
        }`}
      >
        {value}
      </span>
    </div>
  );
}

function SnapshotCard({
  icon: Icon,
  title,
  value,
  description,
  items,
}: {
  icon: typeof Layers3;
  title: string;
  value: string;
  description: string;
  items: Array<[string, number]>;
}) {
  const normalized = [...items];

  while (normalized.length < 3) {
    normalized.push(["—", 0]);
  }

  return (
    <Card className="min-w-0 border-border/70 bg-white shadow-sm">
      <CardContent className="p-5">
        <div className="flex items-start justify-between gap-4">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-accent-burgundy/10 text-accent-burgundy">
              <Icon className="size-[18px]" />
            </div>

            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-primary-text">
                {title}
              </p>
              <p className="truncate text-xs text-secondary-text">
                {description}
              </p>
            </div>
          </div>

          <span className="shrink-0 text-2xl font-semibold text-primary-text">
            {value}
          </span>
        </div>

        <div className="my-4 h-px bg-border" />

        <div className="grid grid-cols-3 divide-x divide-border">
          {normalized.slice(0, 3).map(([label, itemValue], index) => (
            <div
              key={`${label}-${index}`}
              className="min-w-0 px-3 first:pl-0 last:pr-0"
            >
              <p className="text-lg font-semibold text-primary-text">
                {itemValue.toLocaleString()}
              </p>

              <p className="mt-0.5 truncate text-[11px] text-secondary-text">
                {prettyStatus(label)}
              </p>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

function getStatusCount(statuses: Record<string, number>, needle: string) {
  return Object.entries(statuses).reduce((total, [status, count]) => {
    return status.toLowerCase().includes(needle.toLowerCase())
      ? total + count
      : total;
  }, 0);
}

function topBreakdownItems(
  breakdown: Record<string, number>,
  limit: number,
): Array<[string, number]> {
  return Object.entries(breakdown)
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit);
}

function prettyStatus(status: string) {
  if (status === "—") return status;

  return status
    .replace(/[_-]+/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

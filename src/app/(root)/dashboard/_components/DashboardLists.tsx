import Link from 'next/link';
import {
  Activity,
  ArrowUpRight,
  BookOpen,
  ChevronRight,
  Package,
  ShoppingBag,
  Truck,
} from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { formatRelativeDate } from '@/lib/utils';
import type {
  DashboardActivity,
  DashboardOrder,
  DashboardOverview,
  DashboardProduct,
} from '@/types/dashboard';

export function InventoryHealth({
  products,
}: {
  products: DashboardProduct[];
}) {
  return (
    <Card className="min-w-0 overflow-hidden border-border/70 bg-white shadow-sm xl:col-span-7">
      <CardHeader className="flex-row items-start justify-between space-y-0 p-5 sm:p-6">
        <div>
          <CardTitle className="text-base text-primary-text">
            Inventory health
          </CardTitle>
          <CardDescription className="mt-1 text-secondary-text">
            Products explicitly marked low or out of stock.
          </CardDescription>
        </div>

        <Button
          asChild
          variant="ghost"
          size="sm"
          className="hidden text-accent-burgundy hover:bg-accent-burgundy/10 sm:flex"
        >
          <Link href="/inventory/p">
            View all
            <ChevronRight className="size-4" />
          </Link>
        </Button>
      </CardHeader>

      <CardContent className="p-0">
        {products.length === 0 ? (
          <EmptyState
            icon={Package}
            title="Inventory looks healthy"
            description="No products are currently marked low or out of stock."
          />
        ) : (
          <>
            <div className="hidden sm:block">
              <div className="grid grid-cols-12 border-y border-border/60 bg-custom-primary-bg px-6 py-3 text-[11px] font-semibold uppercase tracking-wide text-secondary-text">
                <div className="col-span-5">Product</div>
                <div className="col-span-3">Category</div>
                <div className="col-span-2">Stock</div>
                <div className="col-span-2">Status</div>
              </div>

              {products.map((product) => (
                <div
                  key={product.id}
                  className="grid grid-cols-12 items-center border-b border-border/50 px-6 py-4 transition-colors last:border-b-0 hover:bg-custom-primary-bg/45"
                >
                  <div className="col-span-5 flex min-w-0 items-center gap-3">
                    <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-accent-burgundy/10 text-accent-burgundy">
                      <BookOpen className="size-4" />
                    </div>

                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-primary-text">
                        {product.title}
                      </p>
                      <p className="mt-0.5 truncate font-mono text-[10px] text-secondary-text">
                        {product.sku}
                      </p>
                    </div>
                  </div>

                  <div className="col-span-3 truncate pr-3 text-sm text-secondary-text">
                    {product.category}
                  </div>

                  <div className="col-span-2 text-sm font-semibold text-primary-text">
                    {product.stock}
                  </div>

                  <div className="col-span-2">
                    <StockBadge product={product} />
                  </div>
                </div>
              ))}
            </div>

            <div className="divide-y divide-border/60 sm:hidden">
              {products.map((product) => (
                <div key={product.id} className="flex items-center gap-3 px-4 py-4">
                  <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-accent-burgundy/10 text-accent-burgundy">
                    <BookOpen className="size-4" />
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-primary-text">
                      {product.title}
                    </p>
                    <p className="truncate text-xs text-secondary-text">
                      {product.category} · {product.sku}
                    </p>
                  </div>

                  <StockBadge product={product} />
                </div>
              ))}
            </div>

            <div className="border-t border-border/60 p-3 sm:hidden">
              <Button
                asChild
                variant="ghost"
                className="w-full text-accent-burgundy"
              >
                <Link href="/inventory/p">
                  View inventory
                  <ChevronRight className="size-4" />
                </Link>
              </Button>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}

export function RecentOrders({ orders }: { orders: DashboardOrder[] }) {
  return (
    <Card className="min-w-0 border-border/70 bg-white shadow-sm xl:col-span-5">
      <CardHeader className="flex-row items-start justify-between space-y-0 p-5 sm:p-6">
        <div>
          <CardTitle className="text-base text-primary-text">
            Recent orders
          </CardTitle>
          <CardDescription className="mt-1 text-secondary-text">
            Latest orders across the business.
          </CardDescription>
        </div>

        <Button
          asChild
          variant="ghost"
          size="sm"
          className="hidden text-accent-burgundy hover:bg-accent-burgundy/10 sm:flex"
        >
          <Link href="/orders">
            Orders
            <ArrowUpRight className="size-4" />
          </Link>
        </Button>
      </CardHeader>

      <CardContent className="px-5 pb-5 sm:px-6 sm:pb-6">
        {orders.length === 0 ? (
          <EmptyState
            icon={ShoppingBag}
            title="No orders yet"
            description="Recent orders will appear here once they are created."
          />
        ) : (
          <div className="space-y-2.5">
            {orders.map((order) => (
              <div
                key={order.id}
                className="flex min-w-0 items-center gap-3 rounded-xl border border-border/70 bg-section-bg p-3.5"
              >
                <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-accent-burgundy/10 text-accent-burgundy">
                  <ShoppingBag className="size-4" />
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex min-w-0 items-center gap-2">
                    <p className="truncate text-sm font-semibold text-primary-text">
                      {order.orderNumber}
                    </p>
                    <StatusBadge value={order.status} />
                  </div>

                  <p className="mt-0.5 truncate text-xs text-secondary-text">
                    {order.customerName} · {formatRelativeDate(order.createdAt)}
                  </p>
                </div>

                <div className="shrink-0 text-right">
                  <p className="text-sm font-semibold text-primary-text">
                    {formatMoney(order.currency, order.grandTotal)}
                  </p>
                  <p className="mt-0.5 text-[10px] text-secondary-text">
                    {prettyStatus(order.paymentStatus)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export function RecentActivity({
  activity,
}: {
  activity: DashboardActivity[];
}) {
  return (
    <Card className="min-w-0 border-border/70 bg-white shadow-sm">
      <CardHeader className="p-5 sm:p-6">
        <div className="flex items-center justify-between gap-4">
          <div>
            <CardTitle className="text-base text-primary-text">
              Recent operational activity
            </CardTitle>
            <CardDescription className="mt-1 text-secondary-text">
              Latest order and shipment status changes.
            </CardDescription>
          </div>

          <Activity className="size-5 shrink-0 text-secondary-text" />
        </div>
      </CardHeader>

      <CardContent className="px-5 pb-5 sm:px-6 sm:pb-6">
        {activity.length === 0 ? (
          <EmptyState
            icon={Activity}
            title="No activity yet"
            description="Order and shipment status changes will appear here."
          />
        ) : (
          <div className="grid gap-3 md:grid-cols-2 2xl:grid-cols-4">
            {activity.map((item) => (
              <ActivityItem key={item.id} item={item} />
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function ActivityItem({ item }: { item: DashboardActivity }) {
  const Icon = item.type === 'shipment' ? Truck : ShoppingBag;

  return (
    <div className="flex min-w-0 gap-3 rounded-xl border border-border/70 bg-section-bg p-4">
      <div className="flex size-9 shrink-0 items-center justify-center rounded-full border border-border bg-white text-accent-burgundy">
        <Icon className="size-3.5" />
      </div>

      <div className="min-w-0 flex-1">
        <p className="line-clamp-1 text-sm font-semibold text-primary-text">
          {item.title}
        </p>
        <p className="mt-1 line-clamp-2 text-xs leading-5 text-secondary-text">
          {item.description}
        </p>
        <p className="mt-2 text-[10px] font-medium text-secondary-text">
          {item.actor ? `${item.actor} · ` : ''}
          {formatRelativeDate(item.createdAt)}
        </p>
      </div>
    </div>
  );
}

function StockBadge({ product }: { product: DashboardProduct }) {
  if (product.status === 'out-of-stock' || product.stock === 0) {
    return (
      <Badge className="border border-red-200 bg-red-50 text-red-700 shadow-none hover:bg-red-50">
        Out
      </Badge>
    );
  }

  return (
    <Badge className="border border-amber-200 bg-amber-50 text-amber-700 shadow-none hover:bg-amber-50">
      {product.stock} left
    </Badge>
  );
}

function StatusBadge({ value }: { value: string }) {
  const normalized = value.toLowerCase();

  const success = ['paid', 'delivered', 'completed', 'fulfilled', 'active'].some(
    (word) => normalized.includes(word),
  );
  const danger = ['cancel', 'return', 'fail', 'refund'].some((word) =>
    normalized.includes(word),
  );

  const className = danger
    ? 'border-red-200 bg-red-50 text-red-700'
    : success
      ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
      : 'border-amber-200 bg-amber-50 text-amber-700';

  return (
    <Badge className={`hidden border shadow-none hover:bg-inherit sm:inline-flex ${className}`}>
      {prettyStatus(value)}
    </Badge>
  );
}

function EmptyState({
  icon: Icon,
  title,
  description,
}: {
  icon: typeof Activity;
  title: string;
  description: string;
}) {
  return (
    <div className="flex min-h-40 flex-col items-center justify-center px-5 py-8 text-center">
      <div className="flex size-11 items-center justify-center rounded-xl bg-accent-burgundy/10 text-accent-burgundy">
        <Icon className="size-5" />
      </div>
      <p className="mt-3 text-sm font-semibold text-primary-text">{title}</p>
      <p className="mt-1 max-w-xs text-xs leading-5 text-secondary-text">
        {description}
      </p>
    </div>
  );
}

function prettyStatus(value: string) {
  return value
    .replace(/[_-]+/g, ' ')
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function formatMoney(currency: '$' | '€', value: number) {
  return `${currency}${value.toLocaleString(undefined, {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  })}`;
}

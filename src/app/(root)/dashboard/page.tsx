"use client";

import React from "react";

import DataDiv from "./_components/DataDiv";
import DataFramePill from "./_components/DataFramePill";

import { TrendingUp, Truck, AlertTriangle, Package, Clock } from "lucide-react";
import { Area, AreaChart, Bar, BarChart, CartesianGrid, XAxis } from "recharts";

import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import { motion } from "framer-motion";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

const chartData = [
  { month: "January", desktop: 186 },
  { month: "February", desktop: 305 },
  { month: "March", desktop: 237 },
  { month: "April", desktop: 73 },
  { month: "May", desktop: 209 },
  { month: "June", desktop: 214 },
];

const chartConfig = {
  desktop: {
    label: "Desktop",
    color: "var(--chart-1)",
  },
} satisfies ChartConfig;

/* ✅ Demo tables that the dashboard "should" show */
const lowStockProducts = Array.from({ length: 10 }, (_, i) => ({
  id: `P-${String(i + 1).padStart(3, "0")}`,
  name: [
    "USB-C Hub",
    "Wireless Charger",
    "Gaming Chair",
    "Studio Microphone",
    "Wi-Fi Router AX3000",
    "External SSD 1TB",
    "Mechanical Keyboard",
    "Webcam 1080p",
    "Noise Cancelling Earbuds",
    "Laptop Stand",
  ][i],
  stock: [0, 2, 3, 1, 5, 4, 6, 2, 3, 7][i],
  status:
    [0, 2, 3, 1, 5, 4, 6, 2, 3, 7][i] === 0 ? "Out of Stock" : "Low Stock",
  updatedAt: [
    "Today",
    "Today",
    "Yesterday",
    "Yesterday",
    "3 days ago",
    "3 days ago",
    "1 week ago",
    "1 week ago",
    "Jan 18, 2026",
    "Jan 18, 2026",
  ][i],
}));

const orderStatusSummary = [
  { label: "Pending", value: 12 },
  { label: "Processing", value: 7 },
  { label: "Shipped", value: 18 },
  { label: "Delivered", value: 233 },
  { label: "Cancelled", value: 3 },
];

const recentActivity = [
  { icon: "order", title: "Order ORD-1023 marked as Shipped", meta: "2h ago" },
  { icon: "stock", title: "USB-C Hub is now Out of Stock", meta: "Today" },
  { icon: "deal", title: "Deal “BOGO Mouse” activated", meta: "Yesterday" },
  {
    icon: "product",
    title: "New product added: Smart Plug",
    meta: "3 days ago",
  },
  {
    icon: "shipping",
    title: "Shipment SHP-0082 delivered",
    meta: "Jan 18, 2026",
  },
];

function StatusBadge({
  variant,
  children,
}: {
  variant: "ok" | "warn" | "bad" | "neutral";
  children: React.ReactNode;
}) {
  const map: Record<
    "ok" | "warn" | "bad" | "neutral",
    "default" | "secondary" | "outline" | "destructive"
  > = {
    ok: "default",
    warn: "secondary",
    bad: "destructive",
    neutral: "outline",
  };

  return <Badge variant={map[variant]}>{children}</Badge>;
}

export default function Home() {
  return (
    <section className="flex-1 p-5 flex flex-col gap-5">
      <div className="flex flex-col gap-10">
        <div className="flex items-end justify-between gap-4">
          <div className="flex flex-col gap-1">
            <p className="text-3xl">Dashboard</p>
            <p className="text-sm text-muted-foreground">
              Store overview: revenue, operations, inventory health, and
              fulfillment.
            </p>
          </div>

          <div className="flex gap-2">
            <DataFramePill label="Day" />
            <DataFramePill label="Week" />
            <DataFramePill label="Month" />
            <DataFramePill label="Year" />
          </div>
        </div>
      </div>

      {/* KPI cards */}
      <motion.div
        initial={{ y: 100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ ease: "linear", duration: 0.4 }}
        className="flex items-center gap-5 justify-between overflow-x-hidden"
      >
        <DataDiv
          title="Total Revenue"
          value={48230}
          type="financial"
          percentage={12.4}
          percentagetype="inc"
        />
        <DataDiv
          title="Monthly Sales"
          value={1340}
          type="economical"
          percentage={3.2}
          percentagetype="inc"
        />
        <DataDiv
          title="Refunds"
          value={420}
          type="financial"
          percentage={1.8}
          percentagetype="dec"
        />
        <DataDiv
          title="Active Users"
          value={8921}
          type="economical"
          percentage={0.6}
          percentagetype="dec"
        />
      </motion.div>

      {/* Operational quick stats (what’s urgent) */}
      <div className="w-full grid grid-cols-1 md:grid-cols-3 gap-5">
        <Card className="bg-custom-primary-bg border-0">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">Needs attention</CardTitle>
            <CardDescription>
              Things that require action right now
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <AlertTriangle className="size-4" />
                <p className="text-sm">Out of stock items</p>
              </div>
              <StatusBadge variant="bad">3</StatusBadge>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Package className="size-4" />
                <p className="text-sm">Low stock items</p>
              </div>
              <StatusBadge variant="warn">7</StatusBadge>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Clock className="size-4" />
                <p className="text-sm">Orders pending</p>
              </div>
              <StatusBadge variant="neutral">12</StatusBadge>
            </div>
          </CardContent>
          <CardFooter className="pt-0">
            <Button variant="outline" className="w-full">
              Review alerts
            </Button>
          </CardFooter>
        </Card>

        <Card className="bg-custom-primary-bg border-0">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">Fulfillment</CardTitle>
            <CardDescription>Shipping snapshot (today)</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Truck className="size-4" />
                <p className="text-sm">Ready to ship</p>
              </div>
              <StatusBadge variant="warn">6</StatusBadge>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Truck className="size-4" />
                <p className="text-sm">In transit</p>
              </div>
              <StatusBadge variant="neutral">18</StatusBadge>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Truck className="size-4" />
                <p className="text-sm">Delivered</p>
              </div>
              <StatusBadge variant="ok">233</StatusBadge>
            </div>
          </CardContent>
          <CardFooter className="pt-0">
            <Button variant="outline" className="w-full">
              Go to shipping
            </Button>
          </CardFooter>
        </Card>

        <Card className="bg-custom-primary-bg border-0">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">Order status</CardTitle>
            <CardDescription>
              How orders are currently distributed
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-2">
            {orderStatusSummary.map((s) => (
              <div key={s.label} className="flex items-center justify-between">
                <p className="text-sm">{s.label}</p>
                <p className="text-sm font-medium">{s.value}</p>
              </div>
            ))}
          </CardContent>
          <CardFooter className="pt-0">
            <Button variant="outline" className="w-full">
              View orders
            </Button>
          </CardFooter>
        </Card>
      </div>

      {/* Charts */}
      <div className="w-full flex gap-5">
        {/* Bar Chart */}
        <motion.div
          initial={{ x: -100, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ ease: "linear", duration: 0.5 }}
          className="w-[40%]"
        >
          <Card className="bg-custom-primary-bg border-0">
            <CardHeader>
              <CardTitle>Total Revenue</CardTitle>
              <CardDescription>January - June 2024</CardDescription>
            </CardHeader>

            <CardContent>
              <ChartContainer config={chartConfig}>
                <BarChart accessibilityLayer data={chartData}>
                  <CartesianGrid vertical={false} />
                  <XAxis
                    dataKey="month"
                    tickLine={false}
                    tickMargin={10}
                    axisLine={false}
                    tickFormatter={(value) => value.slice(0, 3)}
                  />
                  <ChartTooltip
                    cursor={false}
                    content={<ChartTooltipContent hideLabel />}
                  />
                  <Bar
                    dataKey="desktop"
                    fill="var(--color-primary-text)"
                    radius={8}
                  />
                </BarChart>
              </ChartContainer>
            </CardContent>

            <CardFooter className="flex-col items-start gap-2 text-sm">
              <div className="flex gap-2 leading-none font-medium">
                Trending up by 5.2% this month{" "}
                <TrendingUp className="h-4 w-4" />
              </div>
              <div className="text-muted-foreground leading-none">
                Showing total revenue for the last 6 months
              </div>
            </CardFooter>
          </Card>
        </motion.div>

        {/* Area Chart */}
        <motion.div
          initial={{ x: 100, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ ease: "linear", duration: 0.5 }}
          className="w-[60%]"
        >
          <Card className="bg-custom-primary-bg border-0">
            <CardHeader>
              <CardTitle>Traffic</CardTitle>
              <CardDescription>Visitors trend (demo data)</CardDescription>
            </CardHeader>

            <CardContent>
              <ChartContainer config={chartConfig}>
                <AreaChart
                  accessibilityLayer
                  data={chartData}
                  margin={{ left: 12, right: 12 }}
                >
                  <CartesianGrid vertical={false} />
                  <XAxis
                    dataKey="month"
                    tickLine={false}
                    axisLine={false}
                    tickMargin={8}
                    tickFormatter={(value) => value.slice(0, 3)}
                  />
                  <ChartTooltip
                    cursor={false}
                    content={<ChartTooltipContent indicator="line" />}
                  />
                  <Area
                    dataKey="desktop"
                    type="natural"
                    fill="var(--color-primary-text)"
                    fillOpacity={0.4}
                    stroke="var(--color-primary-text)"
                  />
                </AreaChart>
              </ChartContainer>
            </CardContent>

            <CardFooter>
              <div className="flex w-full items-start gap-2 text-sm">
                <div className="grid gap-2">
                  <div className="flex items-center gap-2 leading-none font-medium">
                    Trending up by 5.2% this month{" "}
                    <TrendingUp className="h-4 w-4" />
                  </div>
                  <div className="text-muted-foreground flex items-center gap-2 leading-none">
                    January - June 2024
                  </div>
                </div>
              </div>
            </CardFooter>
          </Card>
        </motion.div>
      </div>

      {/* Inventory health + Activity */}
      <div className="w-full grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Low stock table */}
        <Card className="bg-custom-primary-bg border-0">
          <CardHeader className="flex flex-row items-start justify-between">
            <div className="flex flex-col gap-1">
              <CardTitle>Inventory health</CardTitle>
              <CardDescription>
                Low stock & out of stock products
              </CardDescription>
            </div>
            <Button variant="outline">View inventory</Button>
          </CardHeader>

          <CardContent className="flex flex-col gap-3">
            <div className="w-full overflow-x-auto">
              <div className="min-w-[520px] grid grid-cols-12 text-sm text-muted-foreground pb-2">
                <div className="col-span-3">Product</div>
                <div className="col-span-2">ID</div>
                <div className="col-span-2">Stock</div>
                <div className="col-span-3">Status</div>
                <div className="col-span-2">Updated</div>
              </div>

              {lowStockProducts.map((p) => (
                <div
                  key={p.id}
                  className="min-w-[520px] grid grid-cols-12 items-center text-sm py-2 border-t border-border/50"
                >
                  <div className="col-span-3 font-medium">{p.name}</div>
                  <div className="col-span-2 text-muted-foreground">{p.id}</div>
                  <div className="col-span-2">{p.stock}</div>
                  <div className="col-span-3">
                    {p.status === "Out of Stock" ? (
                      <StatusBadge variant="bad">Out of Stock</StatusBadge>
                    ) : (
                      <StatusBadge variant="warn">Low Stock</StatusBadge>
                    )}
                  </div>
                  <div className="col-span-2 text-muted-foreground">
                    {p.updatedAt}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Recent activity */}
        <Card className="bg-custom-primary-bg border-0">
          <CardHeader className="flex flex-row items-start justify-between">
            <div className="flex flex-col gap-1">
              <CardTitle>Recent activity</CardTitle>
              <CardDescription>
                Latest changes across orders & inventory
              </CardDescription>
            </div>
            <Button variant="outline">View logs</Button>
          </CardHeader>

          <CardContent className="flex flex-col gap-3">
            {recentActivity.map((a, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between border border-border/50 rounded-xl px-3 py-3"
              >
                <div className="flex flex-col">
                  <p className="text-sm font-medium">{a.title}</p>
                  <p className="text-xs text-muted-foreground">{a.meta}</p>
                </div>
                <Badge variant="outline">
                  {a.icon === "order"
                    ? "Order"
                    : a.icon === "stock"
                      ? "Inventory"
                      : a.icon === "deal"
                        ? "Deal"
                        : a.icon === "product"
                          ? "Product"
                          : "Shipping"}
                </Badge>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </section>
  );
}

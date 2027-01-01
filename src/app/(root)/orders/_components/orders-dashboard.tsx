"use client";

import * as React from "react";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { IOrder, OrderStatus, PaymentStatus } from "../action";
import { MoreHorizontalIcon, SearchIcon } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useOrderSummary, useOrders } from "@/hooks/use-orders";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import CreateOrderDialog from "./create-order-dialog";
import EditOrderDialog from "./edit-order-dialog";
import { Input } from "@/components/ui/input";
import OrderDetailsDialog from "./order-details-dialog";

function label(value: string) {
  return value
    .replaceAll("-", " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

function OrderStatusBadge({ status }: { status: OrderStatus }) {
  const variant =
    status === "completed"
      ? "default"
      : status === "cancelled"
        ? "destructive"
        : status === "processing"
          ? "secondary"
          : "outline";
  return <Badge variant={variant}>{label(status)}</Badge>;
}

function PaymentBadge({ status }: { status: PaymentStatus }) {
  return (
    <Badge variant={status === "paid" ? "default" : "outline"}>
      {label(status)}
    </Badge>
  );
}

function MobileOrderCard({
  order,
  onView,
}: {
  order: IOrder;
  onView: () => void;
}) {
  const itemCount = order.items.reduce((sum, item) => sum + item.quantity, 0);
  return (
    <Card>
      <CardContent className="space-y-4 p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="truncate font-semibold">{order.orderNumber}</p>
            <p className="truncate text-sm text-muted-foreground">
              {order.customerName}
            </p>
          </div>
          <Button variant="ghost" size="sm" onClick={onView}>
            View
          </Button>
        </div>
        <div className="flex flex-wrap gap-2">
          <OrderStatusBadge status={order.status} />
          <PaymentBadge status={order.paymentStatus} />
        </div>
        <div className="grid grid-cols-2 gap-3 text-sm">
          <div>
            <p className="text-muted-foreground">Items</p>
            <p>{itemCount}</p>
          </div>
          <div>
            <p className="text-muted-foreground">Total</p>
            <p className="font-medium">
              {order.currency}
              {Number(order.grandTotal).toFixed(2)}
            </p>
          </div>
          <div>
            <p className="text-muted-foreground">Shipping</p>
            <p>{order.shippingMethod?.name ?? "—"}</p>
          </div>
          <div>
            <p className="text-muted-foreground">Created</p>
            <p>{new Date(order.createdAt).toLocaleDateString()}</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export default function OrdersDashboard() {
  const [search, setSearch] = React.useState("");
  const [debouncedSearch, setDebouncedSearch] = React.useState("");
  const [status, setStatus] = React.useState<OrderStatus | "all">("all");
  const [paymentStatus, setPaymentStatus] = React.useState<
    PaymentStatus | "all"
  >("all");
  const [page, setPage] = React.useState(1);
  const [selectedOrderId, setSelectedOrderId] = React.useState("");
  const [editingOrderId, setEditingOrderId] = React.useState("");

  React.useEffect(() => {
    const timeout = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1);
    }, 300);
    return () => clearTimeout(timeout);
  }, [search]);

  const orders = useOrders({
    search: debouncedSearch,
    status,
    paymentStatus,
    page,
    limit: 20,
  });
  const summary = useOrderSummary();

  const summaryCards = [
    { label: "Pending", value: summary.data?.status.pending ?? 0 },
    { label: "Processing", value: summary.data?.status.processing ?? 0 },
    { label: "Completed", value: summary.data?.status.completed ?? 0 },
    { label: "Cancelled", value: summary.data?.status.cancelled ?? 0 },
    { label: "Paid", value: summary.data?.payment.paid ?? 0 },
    { label: "Unpaid", value: summary.data?.payment.unpaid ?? 0 },
  ];

  return (
    <section className="flex flex-1 flex-col gap-5 overflow-hidden p-4 sm:p-5 lg:p-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold sm:text-3xl">Orders</h1>
          <p className="mt-1 max-w-3xl text-sm text-muted-foreground">
            Create customer orders, reserve stock, manage payment, and hand
            fulfillment to Shipping.
          </p>
        </div>
        <CreateOrderDialog />
      </div>

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 xl:grid-cols-6">
        {summaryCards.map((card) => (
          <Card key={card.label} className="border-0 bg-white">
            <CardHeader className="p-4">
              <CardTitle className="text-xs font-medium text-muted-foreground sm:text-sm">
                {card.label}
              </CardTitle>
              <CardDescription className="text-2xl font-bold text-primary-text sm:text-3xl">
                {card.value}
              </CardDescription>
            </CardHeader>
          </Card>
        ))}
      </div>

      <Card className="min-w-0 border-0 bg-white">
        <CardHeader className="gap-4">
          <div>
            <CardTitle>All orders</CardTitle>
            <CardDescription>{orders.data?.total ?? 0} orders</CardDescription>
          </div>

          <div className="grid gap-2 sm:grid-cols-[minmax(0,1fr)_170px_180px]">
            <div className="relative min-w-0">
              <SearchIcon className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                className="pl-9"
                placeholder="Search order, customer, phone..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <Select
              value={status}
              onValueChange={(value) => {
                setStatus(value as OrderStatus | "all");
                setPage(1);
              }}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All statuses</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="processing">Processing</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
                <SelectItem value="cancelled">Cancelled</SelectItem>
              </SelectContent>
            </Select>

            <Select
              value={paymentStatus}
              onValueChange={(value) => {
                setPaymentStatus(value as PaymentStatus | "all");
                setPage(1);
              }}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All payments</SelectItem>
                <SelectItem value="unpaid">Unpaid</SelectItem>
                <SelectItem value="partially-paid">Partially paid</SelectItem>
                <SelectItem value="paid">Paid</SelectItem>
                <SelectItem value="refunded">Refunded</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardHeader>

        <CardContent className="min-w-0">
          {orders.isLoading && (
            <div className="py-12 text-center text-sm text-muted-foreground">
              Loading orders...
            </div>
          )}
          {orders.isError && (
            <div className="py-12 text-center text-sm text-destructive">
              {orders.error instanceof Error
                ? orders.error.message
                : "Could not load orders"}
            </div>
          )}

          {!orders.isLoading && !orders.isError && (
            <>
              <div className="grid gap-3 lg:hidden">
                {(orders.data?.orders ?? []).map((order) => (
                  <MobileOrderCard
                    key={order.id}
                    order={order}
                    onView={() => setSelectedOrderId(order.id)}
                  />
                ))}
              </div>

              <div className="hidden overflow-x-auto lg:block">
                <Table className="min-w-[1050px]">
                  <TableHeader>
                    <TableRow>
                      <TableHead>Order</TableHead>
                      <TableHead>Customer</TableHead>
                      <TableHead>Items</TableHead>
                      <TableHead>Shipping</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Payment</TableHead>
                      <TableHead>Total</TableHead>
                      <TableHead>Created</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {(orders.data?.orders ?? []).map((order) => (
                      <TableRow key={order.id}>
                        <TableCell className="font-medium">
                          {order.orderNumber}
                        </TableCell>
                        <TableCell>
                          <div>
                            <p>{order.customerName}</p>
                            <p className="text-xs text-muted-foreground">
                              {order.customerPhone ??
                                order.customerEmail ??
                                "—"}
                            </p>
                          </div>
                        </TableCell>
                        <TableCell>
                          {order.items.reduce(
                            (sum, item) => sum + item.quantity,
                            0,
                          )}
                        </TableCell>
                        <TableCell>
                          {order.shippingMethod?.name ?? "—"}
                        </TableCell>
                        <TableCell>
                          <OrderStatusBadge status={order.status} />
                        </TableCell>
                        <TableCell>
                          <PaymentBadge status={order.paymentStatus} />
                        </TableCell>
                        <TableCell className="font-medium">
                          {order.currency}
                          {Number(order.grandTotal).toFixed(2)}
                        </TableCell>
                        <TableCell>
                          {new Date(order.createdAt).toLocaleDateString()}
                        </TableCell>
                        <TableCell className="text-right">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="size-8"
                              >
                                <MoreHorizontalIcon />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem
                                onClick={() => setSelectedOrderId(order.id)}
                              >
                                View order
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                disabled={
                                  order.status === "completed" ||
                                  order.status === "cancelled"
                                }
                                onClick={() => setEditingOrderId(order.id)}
                              >
                                Edit order
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              {(orders.data?.orders.length ?? 0) === 0 && (
                <div className="py-12 text-center">
                  <p className="font-medium">No orders found</p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Try another search or filter.
                  </p>
                </div>
              )}

              {(orders.data?.totalPages ?? 0) > 1 && (
                <div className="mt-5 flex items-center justify-between gap-3">
                  <p className="text-sm text-muted-foreground">
                    Page {orders.data?.page} of {orders.data?.totalPages}
                  </p>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={page <= 1}
                      onClick={() => setPage((x) => x - 1)}
                    >
                      Previous
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={page >= (orders.data?.totalPages ?? 1)}
                      onClick={() => setPage((x) => x + 1)}
                    >
                      Next
                    </Button>
                  </div>
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>

      <OrderDetailsDialog
        orderId={selectedOrderId}
        open={Boolean(selectedOrderId)}
        onOpenChange={(value) => !value && setSelectedOrderId("")}
      />

      <EditOrderDialog
        orderId={editingOrderId}
        open={Boolean(editingOrderId)}
        onOpenChange={(value) => !value && setEditingOrderId("")}
      />
    </section>
  );
}

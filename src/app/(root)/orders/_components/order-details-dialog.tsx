"use client";

import * as React from "react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { OrderStatus, PaymentStatus } from "../action";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  useOrder,
  useUpdateOrderPaymentStatus,
  useUpdateOrderStatus,
} from "@/hooks/use-orders";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

function label(value: string) {
  return value
    .replaceAll("-", " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

export default function OrderDetailsDialog({
  orderId,
  open,
  onOpenChange,
}: {
  orderId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const orderQuery = useOrder(orderId, open);
  const statusMutation = useUpdateOrderStatus();
  const paymentMutation = useUpdateOrderPaymentStatus();
  const [error, setError] = React.useState("");

  const order = orderQuery.data;

  async function updateStatus(status: OrderStatus) {
    if (!order) return;
    setError("");
    try {
      await statusMutation.mutateAsync({ id: order.id, status });
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not update order status",
      );
    }
  }

  async function updatePayment(status: PaymentStatus) {
    if (!order) return;
    setError("");
    try {
      await paymentMutation.mutateAsync({ id: order.id, status });
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not update payment status",
      );
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92vh] overflow-y-auto sm:max-w-[760px]">
        <DialogHeader>
          <DialogTitle>{order?.orderNumber ?? "Order details"}</DialogTitle>
          <DialogDescription>
            Customer, items, totals, payment, fulfillment and order history.
          </DialogDescription>
        </DialogHeader>

        {orderQuery.isLoading && (
          <div className="py-12 text-center text-sm text-muted-foreground">
            Loading order...
          </div>
        )}

        {orderQuery.isError && (
          <div className="py-12 text-center text-sm text-destructive">
            {orderQuery.error instanceof Error
              ? orderQuery.error.message
              : "Could not load order"}
          </div>
        )}

        {order && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center gap-2">
              <Badge
                variant={
                  order.status === "cancelled" ? "destructive" : "default"
                }
              >
                {label(order.status)}
              </Badge>
              <Badge variant="outline">{label(order.paymentStatus)}</Badge>
            </div>

            <div className="grid gap-3 rounded-lg border p-4 sm:grid-cols-2">
              <div>
                <p className="text-xs text-muted-foreground">Customer</p>
                <p className="font-medium">{order.customerName}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Phone</p>
                <p>{order.customerPhone ?? "—"}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Email</p>
                <p className="break-all">{order.customerEmail ?? "—"}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Shipping method</p>
                <p>{order.shippingMethod?.name ?? "—"}</p>
              </div>
              <div className="sm:col-span-2">
                <p className="text-xs text-muted-foreground">Address</p>
                <p>
                  {[order.address, order.city, order.postalCode, order.country]
                    .filter(Boolean)
                    .join(", ") || "Pickup / no delivery address"}
                </p>
              </div>
            </div>

            <div className="rounded-lg border p-4">
              <p className="mb-3 font-medium">Items</p>
              <div className="space-y-3">
                {order.items.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-start justify-between gap-4 border-b pb-3 last:border-0 last:pb-0"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-medium">
                        {item.titleSnapshot}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {item.skuSnapshot} · {order.currency}
                        {Number(item.unitPrice).toFixed(2)} × {item.quantity}
                      </p>
                    </div>
                    <p className="shrink-0 font-medium">
                      {order.currency}
                      {Number(item.lineTotal).toFixed(2)}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="ml-auto grid max-w-sm gap-2 text-sm">
              <div className="flex justify-between gap-6">
                <span className="text-muted-foreground">Subtotal</span>
                <span>
                  {order.currency}
                  {Number(order.subtotal).toFixed(2)}
                </span>
              </div>
              <div className="flex justify-between gap-6">
                <span className="text-muted-foreground">Discount</span>
                <span>
                  -{order.currency}
                  {Number(order.discountTotal).toFixed(2)}
                </span>
              </div>
              <div className="flex justify-between gap-6">
                <span className="text-muted-foreground">Shipping</span>
                <span>
                  {order.currency}
                  {Number(order.shippingTotal).toFixed(2)}
                </span>
              </div>
              <div className="flex justify-between gap-6 border-t pt-2 text-base font-semibold">
                <span>Total</span>
                <span>
                  {order.currency}
                  {Number(order.grandTotal).toFixed(2)}
                </span>
              </div>
            </div>

            <div className="grid gap-3 rounded-lg border p-4 sm:grid-cols-2">
              <div className="grid gap-2">
                <p className="text-sm font-medium">Payment status</p>
                <Select
                  value={order.paymentStatus}
                  onValueChange={(value) =>
                    updatePayment(value as PaymentStatus)
                  }
                  disabled={paymentMutation.isPending}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="unpaid">Unpaid</SelectItem>
                    <SelectItem value="partially-paid">
                      Partially paid
                    </SelectItem>
                    <SelectItem value="paid">Paid</SelectItem>
                    <SelectItem value="refunded">Refunded</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="grid gap-2">
                {order.status === "pending" && (
                  <p className="text-sm font-medium">Order actions</p>
                )}
                <div className="flex flex-wrap gap-2">
                  {order.status === "pending" && (
                    <Button
                      size="sm"
                      onClick={() => updateStatus("processing")}
                      disabled={statusMutation.isPending}
                    >
                      Start processing
                    </Button>
                  )}
                  {order.status === "processing" && (
                    <Button
                      size="sm"
                      onClick={() => updateStatus("completed")}
                      disabled={statusMutation.isPending}
                    >
                      Complete
                    </Button>
                  )}
                  {(order.status === "pending" ||
                    order.status === "processing") && (
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => updateStatus("cancelled")}
                      disabled={statusMutation.isPending}
                    >
                      Cancel order
                    </Button>
                  )}
                </div>
              </div>
            </div>

            <div className="rounded-lg border p-4">
              <p className="mb-3 font-medium">Shipments</p>
              <div className="space-y-2">
                {(order.shipments ?? []).map((shipment) => (
                  <div
                    key={shipment.id}
                    className="flex flex-col justify-between gap-1 rounded-md bg-muted/40 p-3 text-sm sm:flex-row sm:items-center"
                  >
                    <div>
                      <p className="font-medium">{shipment.shipmentNumber}</p>
                      <p className="text-xs text-muted-foreground">
                        {shipment.carrier ?? "No carrier"} ·{" "}
                        {shipment.trackingNumber ?? "No tracking"}
                      </p>
                    </div>
                    <Badge variant="outline">{label(shipment.status)}</Badge>
                  </div>
                ))}
                {(order.shipments ?? []).length === 0 && (
                  <p className="text-sm text-muted-foreground">
                    No shipment has been created yet.
                  </p>
                )}
              </div>
            </div>

            <div className="rounded-lg border p-4">
              <p className="mb-3 font-medium">Status history</p>
              <div className="space-y-3">
                {(order.statusHistory ?? []).map((entry) => (
                  <div key={entry.id} className="text-sm">
                    <p className="font-medium">
                      {entry.fromStatus ? `${label(entry.fromStatus)} → ` : ""}
                      {label(entry.toStatus)}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(entry.createdAt).toLocaleString()}
                      {entry.note ? ` · ${entry.note}` : ""}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {error && <p className="text-sm text-destructive">{error}</p>}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

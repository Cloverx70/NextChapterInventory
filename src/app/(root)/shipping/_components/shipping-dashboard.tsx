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
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { IShipment, ShipmentStatus } from "../action";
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  useShipmentSummary,
  useShipments,
  useUpdateShipmentStatus,
} from "@/hooks/use-shipping";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import CreateShipmentDialog from "./create-shipment-dialog";
import { Input } from "@/components/ui/input";
import ShippingSettings from "./shipping-settings";
import UpdateShipmentDialog from "./update-shipment-dialog";

const statuses: Array<ShipmentStatus | "all"> = [
  "all",
  "pending",
  "ready",
  "shipped",
  "delivered",
  "returned",
  "cancelled",
];

function humanize(value: string) {
  return value
    .replaceAll("-", " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

function StatusBadge({ status }: { status: ShipmentStatus }) {
  const variant =
    status === "delivered"
      ? "default"
      : status === "shipped"
        ? "secondary"
        : status === "returned" || status === "cancelled"
          ? "destructive"
          : "outline";

  return <Badge variant={variant}>{humanize(status)}</Badge>;
}

function formatEta(shipment: IShipment) {
  if (shipment.method.isPickup) return "Pickup";
  const min = shipment.etaMinDays;
  const max = shipment.etaMaxDays;
  if (min == null && max == null) return "—";
  if (min === max) return `${min} day${min === 1 ? "" : "s"}`;
  if (min == null) return `Up to ${max} days`;
  if (max == null) return `${min}+ days`;
  return `${min}–${max} days`;
}

function formatDate(date: string) {
  return new Intl.DateTimeFormat(undefined, { dateStyle: "medium" }).format(
    new Date(date),
  );
}

function ShipmentActions({ shipment }: { shipment: IShipment }) {
  const update = useUpdateShipmentStatus();
  const [editOpen, setEditOpen] = React.useState(false);

  async function setStatus(status: ShipmentStatus) {
    await update.mutateAsync({ id: shipment.id, status });
  }

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon" className="size-8">
            <MoreHorizontalIcon />
          </Button>
        </DropdownMenuTrigger>

        <DropdownMenuContent align="end">
          {shipment.status !== "cancelled" && (
            <DropdownMenuItem onSelect={() => setEditOpen(true)}>
              Edit shipment
            </DropdownMenuItem>
          )}

          <DropdownMenuSeparator />

          {shipment.trackingNumber && (
            <DropdownMenuItem
              onSelect={() =>
                navigator.clipboard.writeText(shipment.trackingNumber!)
              }
            >
              Copy tracking
            </DropdownMenuItem>
          )}

          <DropdownMenuSeparator />

          {shipment.status === "pending" && (
            <DropdownMenuItem onSelect={() => setStatus("ready")}>
              Mark ready
            </DropdownMenuItem>
          )}

          {shipment.status === "ready" && !shipment.method.isPickup && (
            <DropdownMenuItem onSelect={() => setStatus("shipped")}>
              Mark shipped
            </DropdownMenuItem>
          )}

          {shipment.status === "ready" && shipment.method.isPickup && (
            <DropdownMenuItem onSelect={() => setStatus("delivered")}>
              Mark picked up
            </DropdownMenuItem>
          )}

          {shipment.status === "shipped" && (
            <DropdownMenuItem onSelect={() => setStatus("delivered")}>
              Mark delivered
            </DropdownMenuItem>
          )}

          {(shipment.status === "shipped" ||
            shipment.status === "delivered") && (
            <DropdownMenuItem onSelect={() => setStatus("returned")}>
              Mark returned
            </DropdownMenuItem>
          )}

          {(shipment.status === "pending" || shipment.status === "ready") && (
            <>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                variant="destructive"
                onSelect={() => setStatus("cancelled")}
              >
                Cancel shipment
              </DropdownMenuItem>
            </>
          )}
        </DropdownMenuContent>
      </DropdownMenu>

      <UpdateShipmentDialog
        open={editOpen}
        onOpenChange={setEditOpen}
        shipment={shipment}
      />
    </>
  );
}

function MobileShipmentCard({ shipment }: { shipment: IShipment }) {
  return (
    <Card>
      <CardContent className="space-y-4 p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="truncate font-semibold">{shipment.shipmentNumber}</p>
            <p className="text-sm text-muted-foreground">
              {shipment.order?.orderNumber ?? shipment.orderId}
            </p>
          </div>
          <ShipmentActions shipment={shipment} />
        </div>

        <div className="flex items-center justify-between gap-3">
          <StatusBadge status={shipment.status} />
          <span className="text-sm font-medium">
            {shipment.order?.currency ?? "$"}
            {shipment.shippingCost.toFixed(2)}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
          <div>
            <p className="text-muted-foreground">Customer</p>
            <p className="truncate">{shipment.recipientName}</p>
          </div>
          <div>
            <p className="text-muted-foreground">Method</p>
            <p>{shipment.method.name}</p>
          </div>
          <div>
            <p className="text-muted-foreground">City</p>
            <p>{shipment.city ?? "—"}</p>
          </div>
          <div>
            <p className="text-muted-foreground">ETA</p>
            <p>{formatEta(shipment)}</p>
          </div>
          <div className="col-span-2">
            <p className="text-muted-foreground">Tracking</p>
            <p className="break-all">{shipment.trackingNumber ?? "—"}</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export default function ShippingDashboard() {
  const [search, setSearch] = React.useState("");
  const [status, setStatus] = React.useState<ShipmentStatus | "all">("all");
  const [page, setPage] = React.useState(1);
  const [debouncedSearch, setDebouncedSearch] = React.useState("");

  React.useEffect(() => {
    const timeout = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1);
    }, 300);
    return () => clearTimeout(timeout);
  }, [search]);

  const shipments = useShipments({
    search: debouncedSearch,
    status,
    page,
    limit: 20,
  });
  const summary = useShipmentSummary();

  const summaryCards: Array<{ key: ShipmentStatus; label: string }> = [
    { key: "pending", label: "Pending" },
    { key: "ready", label: "Ready" },
    { key: "shipped", label: "Shipped" },
    { key: "delivered", label: "Delivered" },
    { key: "returned", label: "Returned" },
    { key: "cancelled", label: "Cancelled" },
  ];

  return (
    <section className="flex flex-1 flex-col gap-5 overflow-hidden p-4 sm:p-5 lg:p-6">
      <div>
        <h1 className="text-2xl font-semibold sm:text-3xl">Shipping</h1>
        <p className="mt-1 max-w-3xl text-sm text-muted-foreground">
          Fulfill orders, monitor deliveries, configure shipping methods and
          manage regional rates.
        </p>
      </div>

      <Tabs defaultValue="shipments" className="w-full">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <TabsList className="w-full sm:w-auto">
            <TabsTrigger className="flex-1 sm:flex-none" value="shipments">
              Shipments
            </TabsTrigger>
            <TabsTrigger className="flex-1 sm:flex-none" value="settings">
              Settings
            </TabsTrigger>
          </TabsList>
          <CreateShipmentDialog />
        </div>

        <TabsContent value="shipments" className="mt-5 space-y-4">
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 xl:grid-cols-6">
            {summaryCards.map((card) => (
              <Card key={card.key} className="border-0 bg-white">
                <CardHeader className="p-4">
                  <CardTitle className="text-xs font-medium text-muted-foreground sm:text-sm">
                    {card.label}
                  </CardTitle>
                  <CardDescription className="text-2xl font-bold text-primary-text sm:text-3xl">
                    {summary.data?.[card.key] ?? 0}
                  </CardDescription>
                </CardHeader>
              </Card>
            ))}
          </div>

          <Card className="min-w-0 border-0 bg-white">
            <CardHeader className="gap-4">
              <div>
                <CardTitle>Shipments</CardTitle>
                <CardDescription>
                  {shipments.data?.total ?? 0} shipment
                  {(shipments.data?.total ?? 0) === 1 ? "" : "s"}
                </CardDescription>
              </div>

              <div className="flex flex-col gap-2 sm:flex-row">
                <div className="relative min-w-0 flex-1 sm:max-w-sm">
                  <SearchIcon className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    className="w-full pl-9"
                    placeholder="Search shipment, order, customer..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                </div>

                <Select
                  value={status}
                  onValueChange={(value) => {
                    setStatus(value as ShipmentStatus | "all");
                    setPage(1);
                  }}
                >
                  <SelectTrigger className="w-full sm:w-[170px]">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {statuses.map((value) => (
                      <SelectItem key={value} value={value}>
                        {value === "all" ? "All statuses" : humanize(value)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </CardHeader>

            <CardContent className="min-w-0">
              {shipments.isLoading && (
                <div className="py-12 text-center text-sm text-muted-foreground">
                  Loading shipments...
                </div>
              )}

              {shipments.isError && (
                <div className="py-12 text-center text-sm text-destructive">
                  {shipments.error instanceof Error
                    ? shipments.error.message
                    : "Could not load shipments"}
                </div>
              )}

              {!shipments.isLoading && !shipments.isError && (
                <>
                  <div className="grid gap-3 lg:hidden">
                    {shipments.data?.items.map((shipment) => (
                      <MobileShipmentCard
                        key={shipment.id}
                        shipment={shipment}
                      />
                    ))}
                  </div>

                  <div className="hidden overflow-x-auto lg:block">
                    <Table className="min-w-[1180px]">
                      <TableHeader>
                        <TableRow>
                          <TableHead>Shipment</TableHead>
                          <TableHead>Order</TableHead>
                          <TableHead>Customer</TableHead>
                          <TableHead>City</TableHead>
                          <TableHead>Carrier</TableHead>
                          <TableHead>Method</TableHead>
                          <TableHead>Tracking</TableHead>
                          <TableHead>Status</TableHead>
                          <TableHead>ETA</TableHead>
                          <TableHead>Price</TableHead>
                          <TableHead>Created</TableHead>
                          <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                      </TableHeader>

                      <TableBody>
                        {shipments.data?.items.map((shipment) => (
                          <TableRow key={shipment.id}>
                            <TableCell className="font-medium">
                              {shipment.shipmentNumber}
                            </TableCell>
                            <TableCell>
                              {shipment.order?.orderNumber ?? shipment.orderId}
                            </TableCell>
                            <TableCell>{shipment.recipientName}</TableCell>
                            <TableCell>{shipment.city ?? "—"}</TableCell>
                            <TableCell>{shipment.carrier ?? "—"}</TableCell>
                            <TableCell>{shipment.method.name}</TableCell>
                            <TableCell className="max-w-[170px] truncate">
                              {shipment.trackingNumber ?? "—"}
                            </TableCell>
                            <TableCell>
                              <StatusBadge status={shipment.status} />
                            </TableCell>
                            <TableCell>{formatEta(shipment)}</TableCell>
                            <TableCell>
                              {shipment.order?.currency ?? "$"}
                              {shipment.shippingCost.toFixed(2)}
                            </TableCell>
                            <TableCell>
                              {formatDate(shipment.createdAt)}
                            </TableCell>
                            <TableCell className="text-right">
                              <ShipmentActions shipment={shipment} />
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>

                  {shipments.data?.items.length === 0 && (
                    <div className="py-12 text-center">
                      <p className="font-medium">No shipments found</p>
                      <p className="mt-1 text-sm text-muted-foreground">
                        Try another search or filter.
                      </p>
                    </div>
                  )}

                  {(shipments.data?.totalPages ?? 0) > 1 && (
                    <div className="mt-5 flex items-center justify-between gap-3">
                      <p className="text-sm text-muted-foreground">
                        Page {shipments.data?.page} of{" "}
                        {shipments.data?.totalPages}
                      </p>
                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          disabled={page <= 1}
                          onClick={() => setPage((current) => current - 1)}
                        >
                          Previous
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          disabled={page >= (shipments.data?.totalPages ?? 1)}
                          onClick={() => setPage((current) => current + 1)}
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
        </TabsContent>

        <TabsContent value="settings" className="mt-5">
          <ShippingSettings />
        </TabsContent>
      </Tabs>
    </section>
  );
}

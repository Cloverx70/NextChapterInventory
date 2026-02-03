"use client";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { MoreHorizontalIcon, PlusIcon, SearchIcon } from "lucide-react";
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

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import React from "react";

/* ---------------------- DEMO DATA ---------------------- */

type ShipmentStatus =
  | "Pending"
  | "Ready"
  | "Shipped"
  | "Delivered"
  | "Returned"
  | "Cancelled";

type ShippingMethod = "Standard" | "Express" | "Pickup";
type Carrier = "Aramex" | "DHL" | "UPS" | "Local Courier" | "Pickup";

type ShipmentRow = {
  shipmentId: string;
  orderId: string;
  customer: string;
  city: string;
  address: string;
  carrier: Carrier;
  method: ShippingMethod;
  tracking: string;
  status: ShipmentStatus;
  eta: string;
  createdAt: string;
  updatedAt: string;
};

const customers = [
  "Kamal Tabaja",
  "Sara Haddad",
  "Ali Nasser",
  "Maya Khalil",
  "Omar Saad",
  "Rita Younes",
  "Jad Mouawad",
  "Nour Salem",
  "Hadi Mansour",
  "Lina Farah",
  "Fadi Karam",
  "Aya Daher",
];

const cities = [
  "Beirut",
  "Mount Lebanon",
  "Tripoli",
  "Sidon",
  "Tyre",
  "Zahle",
  "Jounieh",
  "Byblos",
  "Nabatieh",
  "Baalbek",
];

const carriers: Carrier[] = ["Aramex", "DHL", "UPS", "Local Courier", "Pickup"];
const methods: ShippingMethod[] = ["Standard", "Express", "Pickup"];
const statuses: ShipmentStatus[] = [
  "Pending",
  "Ready",
  "Shipped",
  "Delivered",
  "Returned",
  "Cancelled",
];

const demoShipments: ShipmentRow[] = Array.from({ length: 42 }, (_, i) => {
  const n = i + 1;
  const pad = String(n).padStart(4, "0");
  const carrier = carriers[i % carriers.length];
  const method = carrier === "Pickup" ? "Pickup" : methods[i % methods.length];
  const status = statuses[i % statuses.length];
  const customer = customers[i % customers.length];
  const city = cities[i % cities.length];

  const tracking =
    carrier === "Pickup"
      ? "—"
      : `${carrier.slice(0, 3).toUpperCase()}-${100000 + i * 37}`;

  const eta =
    method === "Pickup"
      ? "—"
      : method === "Express"
        ? `${1 + (i % 2)} day`
        : `${2 + (i % 4)} days`;

  const createdAt =
    i % 5 === 0
      ? "Today"
      : i % 5 === 1
        ? "Yesterday"
        : `Jan ${5 + (i % 20)}, 2026`;

  const updatedAt =
    i % 4 === 0
      ? "Today"
      : i % 4 === 1
        ? "Yesterday"
        : `Jan ${8 + (i % 18)}, 2026`;

  return {
    shipmentId: `SHP-${pad}`,
    orderId: `ORD-${String(900 + n).padStart(4, "0")}`,
    customer,
    city,
    address: `${10 + (i % 90)} ${city} Street`,
    carrier,
    method,
    tracking,
    status,
    eta,
    createdAt,
    updatedAt,
  };
});

type ShippingMethodRow = {
  id: string;
  name: ShippingMethod;
  description: string;
  price: number;
  eta: string;
  active: boolean;
};

const demoMethods: ShippingMethodRow[] = [
  {
    id: "M-001",
    name: "Standard",
    description: "Affordable delivery for most orders",
    price: 3.99,
    eta: "2–4 days",
    active: true,
  },
  {
    id: "M-002",
    name: "Express",
    description: "Fast delivery (priority handling)",
    price: 7.99,
    eta: "1–2 days",
    active: true,
  },
  {
    id: "M-003",
    name: "Pickup",
    description: "Customer picks up from store",
    price: 0,
    eta: "Same day",
    active: true,
  },
];

type ShippingZoneRow = {
  id: string;
  zone: string;
  cities: string;
  standard: number;
  express: number;
  active: boolean;
};

const demoZones: ShippingZoneRow[] = [
  {
    id: "Z-001",
    zone: "Beirut",
    cities: "Beirut",
    standard: 2.99,
    express: 5.99,
    active: true,
  },
  {
    id: "Z-002",
    zone: "Mount Lebanon",
    cities: "Jounieh, Byblos, Baabda",
    standard: 3.99,
    express: 7.99,
    active: true,
  },
  {
    id: "Z-003",
    zone: "North",
    cities: "Tripoli + nearby",
    standard: 4.99,
    express: 9.99,
    active: true,
  },
  {
    id: "Z-004",
    zone: "South",
    cities: "Sidon, Tyre",
    standard: 4.99,
    express: 9.99,
    active: true,
  },
  {
    id: "Z-005",
    zone: "Bekaa",
    cities: "Zahle + nearby",
    standard: 5.99,
    express: 10.99,
    active: true,
  },
];

/* ---------------------- SMALL UI HELPERS ---------------------- */

function StatusBadge({ status }: { status: ShipmentStatus }) {
  const variant =
    status === "Delivered"
      ? "default"
      : status === "Shipped"
        ? "secondary"
        : status === "Ready"
          ? "outline"
          : status === "Returned" || status === "Cancelled"
            ? "destructive"
            : "outline";

  return <Badge variant={variant}>{status}</Badge>;
}

function Money({ value }: { value: number }) {
  return <span>${value.toFixed(2)}</span>;
}

/* ---------------------- MAIN PAGE ---------------------- */

export default function ShippingPage() {
  const [q, setQ] = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState<
    ShipmentStatus | "all"
  >("all");

  const filteredShipments = React.useMemo(() => {
    const query = q.trim().toLowerCase();
    return demoShipments.filter((s) => {
      const matchesQuery =
        !query ||
        s.shipmentId.toLowerCase().includes(query) ||
        s.orderId.toLowerCase().includes(query) ||
        s.customer.toLowerCase().includes(query) ||
        s.tracking.toLowerCase().includes(query) ||
        s.city.toLowerCase().includes(query);

      const matchesStatus = statusFilter === "all" || s.status === statusFilter;

      return matchesQuery && matchesStatus;
    });
  }, [q, statusFilter]);

  const summary = React.useMemo(() => {
    const base = {
      Pending: 0,
      Ready: 0,
      Shipped: 0,
      Delivered: 0,
      Returned: 0,
      Cancelled: 0,
    } as Record<ShipmentStatus, number>;

    for (const s of demoShipments) base[s.status] += 1;
    return base;
  }, []);

  return (
    <section className="flex-1 p-5 flex flex-col gap-5">
      <div className="flex flex-col gap-2">
        <p className="text-3xl">Shipping</p>
        <p className="text-sm text-muted-foreground">
          Create shipments from orders, manage tracking, and configure shipping
          methods & zones.
        </p>
      </div>

      <Tabs defaultValue="shipments" className="w-full">
        <div className="flex items-center justify-between gap-3">
          <TabsList>
            <TabsTrigger value="shipments">Shipments</TabsTrigger>
            <TabsTrigger value="settings">Settings</TabsTrigger>
          </TabsList>

          <div className="flex items-center gap-2">
            <CreateShipmentDialog />
          </div>
        </div>

        {/* ---------------- Shipments ---------------- */}
        <TabsContent value="shipments" className="mt-4">
          <div className="grid grid-cols-2 md:grid-cols-6 gap-2">
            <Card className="bg-custom-primary-bg border-0">
              <CardHeader className="">
                <CardTitle className="text-sm font-thin text-primary-text">
                  Pending
                </CardTitle>
                <CardDescription className="text-3xl font-bold text-primary-text">
                  {summary.Pending}
                </CardDescription>
              </CardHeader>
            </Card>
            <Card className="bg-custom-primary-bg border-0">
              <CardHeader className="">
                <CardTitle className="text-sm font-thin text-primary-text">
                  Ready
                </CardTitle>
                <CardDescription className="text-3xl font-bold text-primary-text">
                  {summary.Ready}
                </CardDescription>
              </CardHeader>
            </Card>
            <Card className="bg-custom-primary-bg border-0">
              <CardHeader className="">
                <CardTitle className="text-sm font-thin text-primary-text">
                  Shipped
                </CardTitle>
                <CardDescription className="text-3xl font-bold text-primary-text">
                  {summary.Shipped}
                </CardDescription>
              </CardHeader>
            </Card>
            <Card className="bg-custom-primary-bg border-0">
              <CardHeader className="">
                <CardTitle className="text-sm font-thin text-primary-text">
                  Delivered
                </CardTitle>
                <CardDescription className="text-3xl font-bold text-primary-text">
                  {summary.Delivered}
                </CardDescription>
              </CardHeader>
            </Card>
            <Card className="bg-custom-primary-bg border-0">
              <CardHeader className="">
                <CardTitle className="text-sm font-thin text-primary-text">
                  Returned
                </CardTitle>
                <CardDescription className="text-3xl font-bold text-primary-text">
                  {summary.Returned}
                </CardDescription>
              </CardHeader>
            </Card>
            <Card className="bg-custom-primary-bg border-0">
              <CardHeader className="">
                <CardTitle className="text-sm font-thin text-primary-text">
                  Cancelled
                </CardTitle>
                <CardDescription className="text-3xl font-bold text-primary-text">
                  {summary.Cancelled}
                </CardDescription>
              </CardHeader>
            </Card>
          </div>

          <Card className="mt-4 bg-custom-primary-bg border-0">
            <CardHeader className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
              <div className="flex flex-col gap-1">
                <CardTitle>Shipments</CardTitle>
                <CardDescription>
                  Each shipment is linked to an order and tracks carrier,
                  method, and delivery status.
                </CardDescription>
              </div>

              <div className="flex items-center gap-2">
                <div className="relative w-[260px]">
                  <SearchIcon className="absolute left-2 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                  <Input
                    className="pl-8"
                    placeholder="Search order, tracking, customer..."
                    value={q}
                    onChange={(e) => setQ(e.target.value)}
                  />
                </div>

                <Select
                  value={statusFilter}
                  onValueChange={(v) =>
                    setStatusFilter(v as ShipmentStatus | "all")
                  }
                >
                  <SelectTrigger className="w-[160px]">
                    <SelectValue placeholder="Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All statuses</SelectItem>
                    {statuses.map((s) => (
                      <SelectItem key={s} value={s}>
                        {s}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </CardHeader>

            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow className="text-primary-text">
                    <TableHead>Shipment</TableHead>
                    <TableHead>Order</TableHead>
                    <TableHead>Customer</TableHead>
                    <TableHead>City</TableHead>
                    <TableHead>Carrier</TableHead>
                    <TableHead>Method</TableHead>
                    <TableHead>Tracking</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>ETA</TableHead>
                    <TableHead>Created</TableHead>
                    <TableHead>Updated</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>

                <TableBody>
                  {filteredShipments.map((s) => (
                    <TableRow key={s.shipmentId}>
                      <TableCell className="font-medium">
                        {s.shipmentId}
                      </TableCell>
                      <TableCell className="font-medium">{s.orderId}</TableCell>
                      <TableCell>{s.customer}</TableCell>
                      <TableCell className="text-muted-foreground">
                        {s.city}
                      </TableCell>
                      <TableCell>{s.carrier}</TableCell>
                      <TableCell>{s.method}</TableCell>
                      <TableCell className="text-muted-foreground">
                        {s.tracking}
                      </TableCell>
                      <TableCell>
                        <StatusBadge status={s.status} />
                      </TableCell>
                      <TableCell>{s.eta}</TableCell>
                      <TableCell className="text-muted-foreground">
                        {s.createdAt}
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {s.updatedAt}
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
                              <span className="sr-only">Open menu</span>
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem>View shipment</DropdownMenuItem>
                            <DropdownMenuItem>View order</DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem>Copy tracking</DropdownMenuItem>
                            <DropdownMenuItem>Print label</DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem>Mark as shipped</DropdownMenuItem>
                            <DropdownMenuItem>
                              Mark as delivered
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem variant="destructive">
                              Cancel shipment
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))}

                  {filteredShipments.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={12} className="text-center py-10">
                        <p className="font-medium">No shipments found</p>
                        <p className="text-sm text-muted-foreground">
                          Try a different search or filter.
                        </p>
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ---------------- Settings ---------------- */}
        <TabsContent value="settings" className="mt-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <Card className="bg-custom-primary-bg border-0">
              <CardHeader className="flex flex-row items-center justify-between">
                <div className="flex flex-col gap-1">
                  <CardTitle>Shipping methods</CardTitle>
                  <CardDescription>
                    Configure Standard, Express, and Pickup rules.
                  </CardDescription>
                </div>
                <Button className="bg-primary-text">
                  <PlusIcon className="mr-2 size-4" />
                  Add method
                </Button>
              </CardHeader>

              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow className="text-primary-text">
                      <TableHead>ID</TableHead>
                      <TableHead>Method</TableHead>
                      <TableHead>Description</TableHead>
                      <TableHead>Price</TableHead>
                      <TableHead>ETA</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>

                  <TableBody>
                    {demoMethods.map((m) => (
                      <TableRow key={m.id}>
                        <TableCell className="font-medium">{m.id}</TableCell>
                        <TableCell className="font-medium">{m.name}</TableCell>
                        <TableCell className="text-muted-foreground">
                          {m.description}
                        </TableCell>
                        <TableCell>
                          <Money value={m.price} />
                        </TableCell>
                        <TableCell>{m.eta}</TableCell>
                        <TableCell>
                          <Badge variant={m.active ? "default" : "secondary"}>
                            {m.active ? "Active" : "Disabled"}
                          </Badge>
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
                                <span className="sr-only">Open menu</span>
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem>Edit</DropdownMenuItem>
                              <DropdownMenuItem>Duplicate</DropdownMenuItem>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem variant="destructive">
                                Disable
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>

            <Card className="bg-custom-primary-bg border-0">
              <CardHeader className="flex flex-row items-center justify-between">
                <div className="flex flex-col gap-1">
                  <CardTitle>Shipping zones</CardTitle>
                  <CardDescription>
                    Set rates per region (Lebanon example) for Standard &
                    Express.
                  </CardDescription>
                </div>
                <Button className="bg-primary-text">
                  <PlusIcon className="mr-2 size-4" />
                  Add zone
                </Button>
              </CardHeader>

              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow className="text-primary-text">
                      <TableHead>ID</TableHead>
                      <TableHead>Zone</TableHead>
                      <TableHead>Cities</TableHead>
                      <TableHead>Standard</TableHead>
                      <TableHead>Express</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>

                  <TableBody>
                    {demoZones.map((z) => (
                      <TableRow key={z.id}>
                        <TableCell className="font-medium">{z.id}</TableCell>
                        <TableCell className="font-medium">{z.zone}</TableCell>
                        <TableCell className="text-muted-foreground">
                          {z.cities}
                        </TableCell>
                        <TableCell>
                          <Money value={z.standard} />
                        </TableCell>
                        <TableCell>
                          <Money value={z.express} />
                        </TableCell>
                        <TableCell>
                          <Badge variant={z.active ? "default" : "secondary"}>
                            {z.active ? "Active" : "Disabled"}
                          </Badge>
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
                                <span className="sr-only">Open menu</span>
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem>Edit</DropdownMenuItem>
                              <DropdownMenuItem>Duplicate</DropdownMenuItem>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem variant="destructive">
                                Disable
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </section>
  );
}

/* ---------------------- CREATE SHIPMENT UI ---------------------- */

function CreateShipmentDialog() {
  const [open, setOpen] = React.useState(false);

  // demo form state (UI only)
  const [orderId, setOrderId] = React.useState("");
  const [carrier, setCarrier] = React.useState<Carrier>("Aramex");
  const [method, setMethod] = React.useState<ShippingMethod>("Standard");
  const [tracking, setTracking] = React.useState("");
  const [notes, setNotes] = React.useState("");

  const isPickup = carrier === "Pickup" || method === "Pickup";

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="bg-primary-text">
          <PlusIcon className="mr-2 size-4" />
          Create shipment
        </Button>
      </DialogTrigger>

      <DialogContent className="sm:max-w-[560px]">
        <DialogHeader>
          <DialogTitle>Create shipment</DialogTitle>
          <DialogDescription>
            Shipments are created when you’re ready to fulfill an order (pack,
            label, and send).
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-4">
          <div className="grid gap-2">
            <Label htmlFor="orderId">Order ID</Label>
            <Input
              id="orderId"
              placeholder="e.g. ORD-1023"
              value={orderId}
              onChange={(e) => setOrderId(e.target.value)}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="grid gap-2">
              <Label>Carrier</Label>
              <Select
                value={carrier}
                onValueChange={(v) => setCarrier(v as Carrier)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select carrier" />
                </SelectTrigger>
                <SelectContent>
                  {carriers.map((c) => (
                    <SelectItem key={c} value={c}>
                      {c}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid gap-2">
              <Label>Shipping method</Label>
              <Select
                value={method}
                onValueChange={(v) => setMethod(v as ShippingMethod)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select method" />
                </SelectTrigger>
                <SelectContent>
                  {methods.map((m) => (
                    <SelectItem key={m} value={m}>
                      {m}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid gap-2">
            <Label htmlFor="tracking">Tracking number</Label>
            <Input
              id="tracking"
              placeholder={
                isPickup ? "Not required for pickup" : "e.g. ARX-123456"
              }
              value={tracking}
              onChange={(e) => setTracking(e.target.value)}
              disabled={isPickup}
            />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="notes">Notes (optional)</Label>
            <Input
              id="notes"
              placeholder="e.g. Leave at reception"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>

          <div className="text-xs text-muted-foreground">
            UI demo: this dialog doesn’t submit anywhere yet. When you wire the
            backend, you’ll create a Shipment linked to the Order ID.
          </div>
        </div>

        <DialogFooter className="gap-2 sm:gap-0">
          <Button
            variant="outline"
            onClick={() => {
              setOpen(false);
            }}
          >
            Cancel
          </Button>
          <Button
            className="bg-primary-text"
            onClick={() => {
              // demo "save"
              setOrderId("");
              setCarrier("Aramex");
              setMethod("Standard");
              setTracking("");
              setNotes("");
              setOpen(false);
            }}
            disabled={!orderId.trim()}
          >
            Create
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

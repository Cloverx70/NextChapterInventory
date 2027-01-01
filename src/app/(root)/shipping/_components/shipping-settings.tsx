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
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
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
import {
  useCreateShippingMethod,
  useCreateShippingZone,
  useShippingMethods,
  useShippingZones,
  useUpdateShippingMethod,
  useUpdateShippingZone,
} from "@/hooks/use-shipping";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PlusIcon } from "lucide-react";

function MethodDialog() {
  const create = useCreateShippingMethod();
  const [open, setOpen] = React.useState(false);
  const [name, setName] = React.useState("");
  const [code, setCode] = React.useState("");
  const [description, setDescription] = React.useState("");
  const [price, setPrice] = React.useState("");
  const [currency, setCurrency] = React.useState<"$" | "€">("$");
  const [etaMin, setEtaMin] = React.useState("");
  const [etaMax, setEtaMax] = React.useState("");

  async function submit() {
    await create.mutateAsync({
      name,
      code,
      description: description || undefined,
      basePrice: Number(price) || 0,
      currency,
      etaMinDays: etaMin === "" ? undefined : Number(etaMin),
      etaMaxDays: etaMax === "" ? undefined : Number(etaMax),
      isPickup: code.toLowerCase() === "pickup",
    });

    setName("");
    setCode("");
    setDescription("");
    setPrice("");
    setCurrency("$");
    setEtaMin("");
    setEtaMax("");
    setOpen(false);
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm" className="w-full sm:w-auto">
          <PlusIcon className="mr-2 size-4" />
          Add method
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Shipping method</DialogTitle>
        </DialogHeader>
        <div className="grid gap-4">
          <div className="grid gap-2">
            <Label>Name</Label>
            <Input
              placeholder="Standard"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
          <div className="grid gap-2">
            <Label>Code</Label>
            <Input
              placeholder="standard"
              value={code}
              onChange={(e) =>
                setCode(
                  e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-"),
                )
              }
            />
          </div>
          <div className="grid gap-2">
            <Label>Description</Label>
            <Input
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-4">
            <div className="grid gap-2">
              <Label>Currency</Label>
              <Select
                value={currency}
                onValueChange={(value) => setCurrency(value as "$" | "€")}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="$">USD ($)</SelectItem>
                  <SelectItem value="€">EUR (€)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-2">
              <Label>Base price</Label>
              <Input
                type="number"
                min="0"
                step="0.01"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
              />
            </div>
            <div className="grid gap-2">
              <Label>ETA min</Label>
              <Input
                type="number"
                min="0"
                value={etaMin}
                onChange={(e) => setEtaMin(e.target.value)}
              />
            </div>
            <div className="grid gap-2">
              <Label>ETA max</Label>
              <Input
                type="number"
                min="0"
                value={etaMax}
                onChange={(e) => setEtaMax(e.target.value)}
              />
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button
            disabled={!name || !code || create.isPending}
            onClick={submit}
          >
            Save method
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function ZoneDialog() {
  const methods = useShippingMethods();
  const create = useCreateShippingZone();
  const [open, setOpen] = React.useState(false);
  const [name, setName] = React.useState("");
  const [cities, setCities] = React.useState("");
  const [rates, setRates] = React.useState<Record<string, string>>({});

  async function submit() {
    await create.mutateAsync({
      name,
      cities: cities
        .split(",")
        .map((city) => city.trim())
        .filter(Boolean),
      rates:
        methods.data
          ?.filter(
            (method) =>
              !method.isPickup &&
              rates[method.id] !== undefined &&
              rates[method.id] !== "",
          )
          .map((method) => ({
            methodId: method.id,
            price: Number(rates[method.id]),
          })) ?? [],
    });

    setName("");
    setCities("");
    setRates({});
    setOpen(false);
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm" className="w-full sm:w-auto">
          <PlusIcon className="mr-2 size-4" />
          Add zone
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Shipping zone</DialogTitle>
        </DialogHeader>
        <div className="grid gap-4">
          <div className="grid gap-2">
            <Label>Zone name</Label>
            <Input
              placeholder="Mount Lebanon"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
          <div className="grid gap-2">
            <Label>Cities</Label>
            <Input
              placeholder="Jounieh, Byblos, Baabda"
              value={cities}
              onChange={(e) => setCities(e.target.value)}
            />
            <p className="text-xs text-muted-foreground">
              Separate cities with commas.
            </p>
          </div>
          <div className="grid gap-3">
            <Label>Method rates</Label>
            {methods.data
              ?.filter((method) => !method.isPickup)
              .map((method) => (
                <div
                  key={method.id}
                  className="grid grid-cols-[1fr_130px] items-center gap-3"
                >
                  <div>
                    <p className="text-sm font-medium">{method.name}</p>
                    <p className="text-xs text-muted-foreground">
                      Base {method.currency}
                      {method.basePrice.toFixed(2)}
                    </p>
                  </div>
                  <Input
                    type="number"
                    min="0"
                    step="0.01"
                    placeholder="Price"
                    value={rates[method.id] ?? ""}
                    onChange={(e) =>
                      setRates((current) => ({
                        ...current,
                        [method.id]: e.target.value,
                      }))
                    }
                  />
                </div>
              ))}
          </div>
        </div>
        <DialogFooter>
          <Button
            disabled={!name || !cities || create.isPending}
            onClick={submit}
          >
            Save zone
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export default function ShippingSettings() {
  const methods = useShippingMethods();
  const zones = useShippingZones();
  const updateMethod = useUpdateShippingMethod();
  const updateZone = useUpdateShippingZone();

  return (
    <div className="grid min-w-0 gap-4 xl:grid-cols-2">
      <Card className="min-w-0 border-0 bg-white">
        <CardHeader className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle>Shipping methods</CardTitle>
            <CardDescription>
              Configure fulfillment options, default prices and estimated
              delivery times.
            </CardDescription>
          </div>
          <MethodDialog />
        </CardHeader>

        <CardContent className="min-w-0">
          <div className="overflow-x-auto">
            <Table className="min-w-[680px]">
              <TableHeader>
                <TableRow>
                  <TableHead>Method</TableHead>
                  <TableHead>Description</TableHead>
                  <TableHead>Base price</TableHead>
                  <TableHead>ETA</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {methods.data?.map((method) => (
                  <TableRow key={method.id}>
                    <TableCell className="font-medium">{method.name}</TableCell>
                    <TableCell className="max-w-[220px] truncate text-muted-foreground">
                      {method.description ?? "—"}
                    </TableCell>
                    <TableCell>
                      {method.currency}
                      {method.basePrice.toFixed(2)}
                    </TableCell>
                    <TableCell>
                      {method.etaMinDays == null && method.etaMaxDays == null
                        ? "—"
                        : `${method.etaMinDays ?? "?"}–${method.etaMaxDays ?? "?"} days`}
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          method.status === "active" ? "default" : "secondary"
                        }
                      >
                        {method.status === "active" ? "Active" : "Disabled"}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() =>
                          updateMethod.mutate({
                            id: method.id,
                            payload: {
                              status:
                                method.status === "active"
                                  ? "inactive"
                                  : "active",
                            },
                          })
                        }
                      >
                        {method.status === "active" ? "Disable" : "Enable"}
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      <Card className="min-w-0 border-0 bg-white">
        <CardHeader className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle>Shipping zones</CardTitle>
            <CardDescription>
              Regional prices for Lebanon and supported shipping methods.
            </CardDescription>
          </div>
          <ZoneDialog />
        </CardHeader>

        <CardContent className="min-w-0">
          <div className="space-y-3">
            {zones.data?.map((zone) => (
              <div key={zone.id} className="rounded-lg border p-4">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-semibold">{zone.name}</p>
                      <Badge
                        variant={
                          zone.status === "active" ? "default" : "secondary"
                        }
                      >
                        {zone.status}
                      </Badge>
                    </div>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {zone.cities.join(", ")}
                    </p>
                  </div>

                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() =>
                      updateZone.mutate({
                        id: zone.id,
                        payload: {
                          status:
                            zone.status === "active" ? "inactive" : "active",
                        },
                      })
                    }
                  >
                    {zone.status === "active" ? "Disable" : "Enable"}
                  </Button>
                </div>

                <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {zone.rates.map((rate) => (
                    <div
                      key={rate.id}
                      className="flex items-center justify-between rounded-md bg-muted/40 px-3 py-2 text-sm"
                    >
                      <span>{rate.method.name}</span>
                      <span className="font-medium">
                        {rate.method.currency}
                        {rate.price.toFixed(2)}
                      </span>
                    </div>
                  ))}

                  {zone.rates.length === 0 && (
                    <p className="text-sm text-muted-foreground">
                      No zone-specific rates configured.
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

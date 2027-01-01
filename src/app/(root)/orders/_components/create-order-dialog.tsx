'use client';

import * as React from 'react';
import { PlusIcon, Trash2Icon } from 'lucide-react';

import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useCreateOrder, useOrderProducts } from '@/hooks/use-orders';
import { useShippingMethods, useShippingZones } from '@/hooks/use-shipping';
import type {
  ICreateOrderItemPayload,
  OrderCurrency,
  PaymentMethod,
  PaymentStatus,
} from '../action';

function sellingPrice(product: {
  totalPrice: number | null;
  wholesalePrice: number;
  profitPrice: number | string;
}) {
  if (product.totalPrice !== null && product.totalPrice !== undefined) {
    return Number(product.totalPrice);
  }
  return Number(product.wholesalePrice) + Number(product.profitPrice);
}

export default function CreateOrderDialog() {
  const [open, setOpen] = React.useState(false);
  const createOrder = useCreateOrder();
  const products = useOrderProducts('');
  const methods = useShippingMethods();
  const zones = useShippingZones();

  const [customerName, setCustomerName] = React.useState('');
  const [customerPhone, setCustomerPhone] = React.useState('');
  const [customerEmail, setCustomerEmail] = React.useState('');
  const [city, setCity] = React.useState('');
  const [address, setAddress] = React.useState('');
  const [postalCode, setPostalCode] = React.useState('');
  const [country, setCountry] = React.useState('Lebanon');
  const [currency, setCurrency] = React.useState<OrderCurrency>('$');
  const [shippingMethodId, setShippingMethodId] = React.useState('');
  const [shippingZoneId, setShippingZoneId] = React.useState('');
  const [paymentMethod, setPaymentMethod] = React.useState<PaymentMethod>('cash');
  const [paymentStatus, setPaymentStatus] = React.useState<PaymentStatus>('unpaid');
  const [notes, setNotes] = React.useState('');
  const [selectedProductId, setSelectedProductId] = React.useState('');
  const [items, setItems] = React.useState<ICreateOrderItemPayload[]>([]);
  const [error, setError] = React.useState('');

  const selectedMethod = methods.data?.find((method) => method.id === shippingMethodId);
  const isPickup = selectedMethod?.isPickup ?? false;

  const availableProducts = (products.data?.products ?? []).filter(
    (product) =>
      product.status !== 'inactive' &&
      product.stock > 0 &&
      product.currency === currency,
  );

  const previewSubtotal = items.reduce((sum, item) => {
    const product = availableProducts.find((candidate) => candidate.id === item.productId);
    if (!product) return sum;
    return sum + sellingPrice(product) * item.quantity;
  }, 0);

  function reset() {
    setCustomerName('');
    setCustomerPhone('');
    setCustomerEmail('');
    setCity('');
    setAddress('');
    setPostalCode('');
    setCountry('Lebanon');
    setCurrency('$');
    setShippingMethodId('');
    setShippingZoneId('');
    setPaymentMethod('cash');
    setPaymentStatus('unpaid');
    setNotes('');
    setSelectedProductId('');
    setItems([]);
    setError('');
  }

  function addProduct() {
    if (!selectedProductId) return;

    const product = availableProducts.find((item) => item.id === selectedProductId);
    if (!product) return;

    setItems((current) => {
      const existing = current.find((item) => item.productId === selectedProductId);
      if (existing) {
        return current.map((item) =>
          item.productId === selectedProductId
            ? { ...item, quantity: Math.min(item.quantity + 1, product.stock) }
            : item,
        );
      }
      return [...current, { productId: selectedProductId, quantity: 1 }];
    });

    setSelectedProductId('');
  }

  function updateQuantity(productId: string, quantity: number) {
    const product = availableProducts.find((item) => item.id === productId);
    const max = product?.stock ?? 1;
    const safe = Math.max(1, Math.min(quantity || 1, max));
    setItems((current) =>
      current.map((item) =>
        item.productId === productId ? { ...item, quantity: safe } : item,
      ),
    );
  }

  async function submit() {
    setError('');
    try {
      await createOrder.mutateAsync({
        customerName,
        customerPhone: customerPhone || undefined,
        customerEmail: customerEmail || undefined,
        city: isPickup ? undefined : city || undefined,
        address: isPickup ? undefined : address || undefined,
        postalCode: isPickup ? undefined : postalCode || undefined,
        country: isPickup ? undefined : country || undefined,
        currency,
        shippingMethodId,
        shippingZoneId: isPickup || !shippingZoneId ? undefined : shippingZoneId,
        paymentMethod,
        paymentStatus,
        notes: notes || undefined,
        items,
      });
      reset();
      setOpen(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not create order');
    }
  }

  const canSubmit =
    customerName.trim() &&
    shippingMethodId &&
    items.length > 0 &&
    (isPickup || (city.trim() && address.trim()));

  return (
    <Dialog
      open={open}
      onOpenChange={(value) => {
        setOpen(value);
        if (!value) setError('');
      }}
    >
      <DialogTrigger asChild>
        <Button className="w-full sm:w-auto">
          <PlusIcon className="mr-2 size-4" />
          Create order
        </Button>
      </DialogTrigger>

      <DialogContent className="max-h-[92vh] overflow-y-auto sm:max-w-[760px]">
        <DialogHeader>
          <DialogTitle>Create order</DialogTitle>
          <DialogDescription>
            Product prices and final totals are recalculated by the backend.
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="grid gap-2">
              <Label>Customer name</Label>
              <Input value={customerName} onChange={(e) => setCustomerName(e.target.value)} />
            </div>
            <div className="grid gap-2">
              <Label>Phone</Label>
              <Input value={customerPhone} onChange={(e) => setCustomerPhone(e.target.value)} />
            </div>
            <div className="grid gap-2">
              <Label>Email</Label>
              <Input
                type="email"
                value={customerEmail}
                onChange={(e) => setCustomerEmail(e.target.value)}
              />
            </div>
            <div className="grid gap-2">
              <Label>Currency</Label>
              <Select
                value={currency}
                onValueChange={(value) => {
                  setCurrency(value as OrderCurrency);
                  setItems([]);
                  setSelectedProductId('');
                  setShippingMethodId('');
                  setShippingZoneId('');
                }}
              >
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="$">USD ($)</SelectItem>
                  <SelectItem value="€">EUR (€)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="rounded-lg border p-4">
            <div className="mb-3">
              <p className="font-medium">Products</p>
              <p className="text-xs text-muted-foreground">
                Stock is reserved when the order is created and restored if the order is cancelled.
              </p>
            </div>

            <div className="flex flex-col gap-2 sm:flex-row">
              <Select value={selectedProductId} onValueChange={setSelectedProductId}>
                <SelectTrigger className="min-w-0 flex-1">
                  <SelectValue placeholder="Select product" />
                </SelectTrigger>
                <SelectContent>
                  {availableProducts.map((product) => (
                    <SelectItem key={product.id} value={product.id}>
                      {product.title} · {product.sku} · stock {product.stock}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Button type="button" variant="outline" onClick={addProduct} disabled={!selectedProductId}>
                Add
              </Button>
            </div>

            <div className="mt-4 space-y-2">
              {items.map((item) => {
                const product = availableProducts.find((candidate) => candidate.id === item.productId);
                if (!product) return null;
                return (
                  <div
                    key={item.productId}
                    className="grid grid-cols-[minmax(0,1fr)_90px_40px] items-center gap-2 rounded-md bg-muted/40 p-3"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">{product.title}</p>
                      <p className="text-xs text-muted-foreground">
                        {product.sku} · {currency}{sellingPrice(product).toFixed(2)} each
                      </p>
                    </div>
                    <Input
                      type="number"
                      min={1}
                      max={product.stock}
                      value={item.quantity}
                      onChange={(e) => updateQuantity(item.productId, Number(e.target.value))}
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() =>
                        setItems((current) => current.filter((x) => x.productId !== item.productId))
                      }
                    >
                      <Trash2Icon className="size-4" />
                    </Button>
                  </div>
                );
              })}

              {items.length === 0 && (
                <p className="py-4 text-center text-sm text-muted-foreground">No products added.</p>
              )}
            </div>

            <div className="mt-3 flex justify-end text-sm">
              <span className="font-medium">Preview subtotal: {currency}{previewSubtotal.toFixed(2)}</span>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="grid gap-2">
              <Label>Shipping method</Label>
              <Select
                value={shippingMethodId}
                onValueChange={(value) => {
                  setShippingMethodId(value);
                  setShippingZoneId('');
                }}
              >
                <SelectTrigger><SelectValue placeholder="Select method" /></SelectTrigger>
                <SelectContent>
                  {(methods.data ?? [])
                    .filter((method) => method.status === 'active' && method.currency === currency)
                    .map((method) => (
                      <SelectItem key={method.id} value={method.id}>{method.name}</SelectItem>
                    ))}
                </SelectContent>
              </Select>
            </div>

            {!isPickup && (
              <div className="grid gap-2">
                <Label>Shipping zone</Label>
                <Select value={shippingZoneId} onValueChange={setShippingZoneId}>
                  <SelectTrigger><SelectValue placeholder="Use base rate / select zone" /></SelectTrigger>
                  <SelectContent>
                    {(zones.data ?? [])
                      .filter((zone) => zone.status === 'active')
                      .map((zone) => (
                        <SelectItem key={zone.id} value={zone.id}>{zone.name}</SelectItem>
                      ))}
                  </SelectContent>
                </Select>
              </div>
            )}
          </div>

          {!isPickup && (
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="grid gap-2">
                <Label>City</Label>
                <Input value={city} onChange={(e) => setCity(e.target.value)} />
              </div>
              <div className="grid gap-2">
                <Label>Postal code</Label>
                <Input value={postalCode} onChange={(e) => setPostalCode(e.target.value)} />
              </div>
              <div className="grid gap-2 sm:col-span-2">
                <Label>Address</Label>
                <Input value={address} onChange={(e) => setAddress(e.target.value)} />
              </div>
              <div className="grid gap-2 sm:col-span-2">
                <Label>Country</Label>
                <Input value={country} onChange={(e) => setCountry(e.target.value)} />
              </div>
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="grid gap-2">
              <Label>Payment method</Label>
              <Select value={paymentMethod} onValueChange={(v) => setPaymentMethod(v as PaymentMethod)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="cash">Cash</SelectItem>
                  <SelectItem value="card">Card</SelectItem>
                  <SelectItem value="bank-transfer">Bank transfer</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-2">
              <Label>Payment status</Label>
              <Select value={paymentStatus} onValueChange={(v) => setPaymentStatus(v as PaymentStatus)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="unpaid">Unpaid</SelectItem>
                  <SelectItem value="partially-paid">Partially paid</SelectItem>
                  <SelectItem value="paid">Paid</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid gap-2">
            <Label>Notes</Label>
            <Input value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Optional" />
          </div>

          {error && <p className="text-sm text-destructive">{error}</p>}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
          <Button disabled={!canSubmit || createOrder.isPending} onClick={submit}>
            {createOrder.isPending ? 'Creating...' : 'Create order'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

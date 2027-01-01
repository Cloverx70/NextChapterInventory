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
import { useOrder, useOrderProducts, useUpdateOrder } from '@/hooks/use-orders';
import { useShippingMethods, useShippingZones } from '@/hooks/use-shipping';
import type { ICreateOrderItemPayload, PaymentMethod } from '../action';

export default function EditOrderDialog({
  orderId,
  open,
  onOpenChange,
}: {
  orderId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const orderQuery = useOrder(orderId, open);
  const products = useOrderProducts('');
  const methods = useShippingMethods();
  const zones = useShippingZones();
  const updateOrder = useUpdateOrder();

  const [customerName, setCustomerName] = React.useState('');
  const [customerPhone, setCustomerPhone] = React.useState('');
  const [customerEmail, setCustomerEmail] = React.useState('');
  const [city, setCity] = React.useState('');
  const [address, setAddress] = React.useState('');
  const [postalCode, setPostalCode] = React.useState('');
  const [country, setCountry] = React.useState('');
  const [shippingMethodId, setShippingMethodId] = React.useState('');
  const [shippingZoneId, setShippingZoneId] = React.useState('');
  const [paymentMethod, setPaymentMethod] = React.useState<PaymentMethod>('cash');
  const [notes, setNotes] = React.useState('');
  const [selectedProductId, setSelectedProductId] = React.useState('');
  const [items, setItems] = React.useState<ICreateOrderItemPayload[]>([]);
  const [error, setError] = React.useState('');

  const order = orderQuery.data;

  React.useEffect(() => {
    if (!order) return;
    setCustomerName(order.customerName);
    setCustomerPhone(order.customerPhone ?? '');
    setCustomerEmail(order.customerEmail ?? '');
    setCity(order.city ?? '');
    setAddress(order.address ?? '');
    setPostalCode(order.postalCode ?? '');
    setCountry(order.country ?? '');
    setShippingMethodId(order.shippingMethodId);
    setShippingZoneId(order.shippingZoneId ?? '');
    setPaymentMethod(order.paymentMethod ?? 'cash');
    setNotes(order.notes ?? '');
    setItems(order.items.map((item) => ({ productId: item.productId, quantity: item.quantity })));
    setError('');
  }, [order]);

  const hasActiveShipment = (order?.shipments ?? []).some((shipment) => shipment.status !== 'cancelled');
  const canEditFulfillment = order?.status === 'pending' && !hasActiveShipment;
  const selectedMethod = methods.data?.find((method) => method.id === shippingMethodId);
  const isPickup = selectedMethod?.isPickup ?? false;

  const selectableProducts = (products.data?.products ?? []).filter(
    (product) =>
      product.currency === order?.currency &&
      product.status !== 'inactive' &&
      product.stock > 0 &&
      !items.some((item) => item.productId === product.id),
  );

  function addProduct() {
    if (!selectedProductId) return;
    setItems((current) => [...current, { productId: selectedProductId, quantity: 1 }]);
    setSelectedProductId('');
  }

  async function submit() {
    if (!order) return;
    setError('');
    try {
      await updateOrder.mutateAsync({
        id: order.id,
        payload: {
          customerName,
          customerPhone: customerPhone || undefined,
          customerEmail: customerEmail || undefined,
          paymentMethod,
          notes: notes || undefined,
          ...(canEditFulfillment
            ? {
                city: isPickup ? undefined : city || undefined,
                address: isPickup ? undefined : address || undefined,
                postalCode: isPickup ? undefined : postalCode || undefined,
                country: isPickup ? undefined : country || undefined,
                shippingMethodId,
                shippingZoneId: isPickup || !shippingZoneId ? undefined : shippingZoneId,
                items,
              }
            : {}),
        },
      });
      onOpenChange(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not update order');
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92vh] overflow-y-auto sm:max-w-[760px]">
        <DialogHeader>
          <DialogTitle>Edit order</DialogTitle>
          <DialogDescription>
            Customer details stay editable. Products, address and shipping lock once fulfillment begins.
          </DialogDescription>
        </DialogHeader>

        {orderQuery.isLoading && <div className="py-10 text-center text-sm text-muted-foreground">Loading order...</div>}

        {order && (
          <div className="grid gap-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="grid gap-2"><Label>Customer name</Label><Input value={customerName} onChange={(e) => setCustomerName(e.target.value)} /></div>
              <div className="grid gap-2"><Label>Phone</Label><Input value={customerPhone} onChange={(e) => setCustomerPhone(e.target.value)} /></div>
              <div className="grid gap-2"><Label>Email</Label><Input type="email" value={customerEmail} onChange={(e) => setCustomerEmail(e.target.value)} /></div>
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
            </div>

            <div className="rounded-lg border p-4">
              <div className="mb-3 flex items-start justify-between gap-3">
                <div>
                  <p className="font-medium">Products</p>
                  <p className="text-xs text-muted-foreground">Currency: {order.currency}</p>
                </div>
                {!canEditFulfillment && <span className="text-xs text-muted-foreground">Locked after fulfillment starts</span>}
              </div>

              {canEditFulfillment && (
                <div className="mb-4 flex flex-col gap-2 sm:flex-row">
                  <Select value={selectedProductId} onValueChange={setSelectedProductId}>
                    <SelectTrigger className="min-w-0 flex-1"><SelectValue placeholder="Add product" /></SelectTrigger>
                    <SelectContent>
                      {selectableProducts.map((product) => (
                        <SelectItem key={product.id} value={product.id}>{product.title} · {product.sku}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Button type="button" variant="outline" disabled={!selectedProductId} onClick={addProduct}>
                    <PlusIcon className="mr-2 size-4" /> Add
                  </Button>
                </div>
              )}

              <div className="space-y-2">
                {items.map((item) => {
                  const existing = order.items.find((orderItem) => orderItem.productId === item.productId);
                  const product = products.data?.products.find((candidate) => candidate.id === item.productId);
                  return (
                    <div key={item.productId} className="grid grid-cols-[minmax(0,1fr)_90px_40px] items-center gap-2 rounded-md bg-muted/40 p-3">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium">{existing?.titleSnapshot ?? product?.title ?? item.productId}</p>
                        <p className="text-xs text-muted-foreground">{existing?.skuSnapshot ?? product?.sku ?? ''}</p>
                      </div>
                      <Input
                        type="number"
                        min={1}
                        disabled={!canEditFulfillment}
                        value={item.quantity}
                        onChange={(e) =>
                          setItems((current) =>
                            current.map((row) =>
                              row.productId === item.productId
                                ? { ...row, quantity: Math.max(1, Number(e.target.value) || 1) }
                                : row,
                            ),
                          )
                        }
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        disabled={!canEditFulfillment}
                        onClick={() => setItems((current) => current.filter((row) => row.productId !== item.productId))}
                      >
                        <Trash2Icon className="size-4" />
                      </Button>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="grid gap-2">
                <Label>Shipping method</Label>
                <Select
                  disabled={!canEditFulfillment}
                  value={shippingMethodId}
                  onValueChange={(value) => {
                    setShippingMethodId(value);
                    setShippingZoneId('');
                  }}
                >
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {(methods.data ?? []).filter(
                      (method) => method.status === 'active' && method.currency === order.currency,
                    ).map((method) => (
                      <SelectItem key={method.id} value={method.id}>{method.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {!isPickup && (
                <div className="grid gap-2">
                  <Label>Shipping zone</Label>
                  <Select disabled={!canEditFulfillment} value={shippingZoneId} onValueChange={setShippingZoneId}>
                    <SelectTrigger><SelectValue placeholder="Base rate / zone" /></SelectTrigger>
                    <SelectContent>
                      {(zones.data ?? []).filter((zone) => zone.status === 'active').map((zone) => (
                        <SelectItem key={zone.id} value={zone.id}>{zone.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}
            </div>

            {!isPickup && (
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="grid gap-2"><Label>City</Label><Input disabled={!canEditFulfillment} value={city} onChange={(e) => setCity(e.target.value)} /></div>
                <div className="grid gap-2"><Label>Postal code</Label><Input disabled={!canEditFulfillment} value={postalCode} onChange={(e) => setPostalCode(e.target.value)} /></div>
                <div className="grid gap-2 sm:col-span-2"><Label>Address</Label><Input disabled={!canEditFulfillment} value={address} onChange={(e) => setAddress(e.target.value)} /></div>
                <div className="grid gap-2 sm:col-span-2"><Label>Country</Label><Input disabled={!canEditFulfillment} value={country} onChange={(e) => setCountry(e.target.value)} /></div>
              </div>
            )}

            <div className="grid gap-2"><Label>Notes</Label><Input value={notes} onChange={(e) => setNotes(e.target.value)} /></div>
            {error && <p className="text-sm text-destructive">{error}</p>}
          </div>
        )}

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button disabled={!order || !customerName.trim() || updateOrder.isPending || (canEditFulfillment && items.length === 0)} onClick={submit}>
            {updateOrder.isPending ? 'Saving...' : 'Save changes'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

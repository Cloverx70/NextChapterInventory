'use client';

import * as React from 'react';
import { PlusIcon } from 'lucide-react';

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
import { useOrders } from '@/hooks/use-orders';
import { useCreateShipment } from '@/hooks/use-shipping';

export default function CreateShipmentDialog() {
  const [open, setOpen] = React.useState(false);
  const [orderId, setOrderId] = React.useState('');
  const [carrier, setCarrier] = React.useState('');
  const [trackingNumber, setTrackingNumber] = React.useState('');
  const [notes, setNotes] = React.useState('');
  const [error, setError] = React.useState('');

  const orders = useOrders({ status: 'all', page: 1, limit: 100 });
  const createShipment = useCreateShipment();
  const selectedOrder = orders.data?.orders.find((order) => order.id === orderId);
  const isPickup = selectedOrder?.shippingMethod?.isPickup ?? false;

  async function submit() {
    setError('');
    try {
      await createShipment.mutateAsync({
        orderId,
        carrier: isPickup ? undefined : carrier || undefined,
        trackingNumber: isPickup ? undefined : trackingNumber || undefined,
        notes: notes || undefined,
      });
      setOrderId('');
      setCarrier('');
      setTrackingNumber('');
      setNotes('');
      setOpen(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not create shipment');
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="w-full sm:w-auto">
          <PlusIcon className="mr-2 size-4" />
          Create shipment
        </Button>
      </DialogTrigger>

      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>Create shipment</DialogTitle>
          <DialogDescription>
            Choose a pending order. Recipient, address, method and shipping cost are copied from the order.
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-4">
          <div className="grid gap-2">
            <Label>Order</Label>
            <Select value={orderId} onValueChange={setOrderId}>
              <SelectTrigger><SelectValue placeholder="Select order" /></SelectTrigger>
              <SelectContent>
                {(orders.data?.orders ?? [])
                  .filter((order) => order.status === 'pending' || order.status === 'processing')
                  .map((order) => (
                  <SelectItem key={order.id} value={order.id}>
                    {order.orderNumber} · {order.customerName} · {order.shippingMethod?.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {selectedOrder && (
            <div className="rounded-md bg-muted/40 p-3 text-sm">
              <p className="font-medium">{selectedOrder.customerName}</p>
              <p className="text-muted-foreground">
                {selectedOrder.shippingMethod?.name} · {selectedOrder.currency}{Number(selectedOrder.shippingTotal).toFixed(2)}
              </p>
              {!isPickup && (
                <p className="mt-1 text-muted-foreground">
                  {[selectedOrder.address, selectedOrder.city].filter(Boolean).join(', ')}
                </p>
              )}
            </div>
          )}

          {!isPickup && (
            <>
              <div className="grid gap-2">
                <Label>Carrier</Label>
                <Input placeholder="e.g. Aramex" value={carrier} onChange={(e) => setCarrier(e.target.value)} />
              </div>
              <div className="grid gap-2">
                <Label>Tracking number</Label>
                <Input
                  placeholder="Can be added later"
                  value={trackingNumber}
                  onChange={(e) => setTrackingNumber(e.target.value)}
                />
              </div>
            </>
          )}

          <div className="grid gap-2">
            <Label>Notes</Label>
            <Input placeholder="Optional" value={notes} onChange={(e) => setNotes(e.target.value)} />
          </div>

          {error && <p className="text-sm text-destructive">{error}</p>}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
          <Button disabled={!orderId || createShipment.isPending} onClick={submit}>
            {createShipment.isPending ? 'Creating...' : 'Create shipment'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

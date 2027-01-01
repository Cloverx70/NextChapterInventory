"use client";

import * as React from "react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

import { Button } from "@/components/ui/button";
import type { IShipment } from "../action";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useUpdateShipment } from "@/hooks/use-shipping";

interface UpdateShipmentDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  shipment: IShipment;
}

export default function UpdateShipmentDialog({
  open,
  onOpenChange,
  shipment,
}: UpdateShipmentDialogProps) {
  const [carrier, setCarrier] = React.useState("");
  const [trackingNumber, setTrackingNumber] = React.useState("");
  const [notes, setNotes] = React.useState("");
  const [error, setError] = React.useState("");

  const updateShipment = useUpdateShipment();

  const isPickup = shipment.method.isPickup;

  React.useEffect(() => {
    if (!open) return;

    setCarrier(shipment.carrier ?? "");
    setTrackingNumber(shipment.trackingNumber ?? "");
    setNotes(
      "notes" in shipment && typeof shipment.notes === "string"
        ? shipment.notes
        : "",
    );
    setError("");
  }, [open, shipment]);

  async function submit() {
    setError("");

    try {
      await updateShipment.mutateAsync({
        shipmentId: shipment.id,
        carrier: isPickup ? undefined : carrier.trim() || undefined,
        trackingNumber: isPickup
          ? undefined
          : trackingNumber.trim() || undefined,
        notes: notes.trim() || undefined,
      });

      onOpenChange(false);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not update shipment",
      );
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[550px]">
        <DialogHeader>
          <DialogTitle>Edit shipment</DialogTitle>
          <DialogDescription>
            Update the delivery information for this shipment. Your changes will
            be saved to the existing shipment.
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-5">
          <div className="rounded-lg border bg-muted/30 p-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-xs text-muted-foreground">Shipment</p>
                <p className="font-medium">{shipment.shipmentNumber}</p>
              </div>

              <div>
                <p className="text-xs text-muted-foreground">Order</p>
                <p className="font-medium">
                  {shipment.order?.orderNumber ?? shipment.orderId}
                </p>
              </div>

              <div>
                <p className="text-xs text-muted-foreground">Recipient</p>
                <p className="font-medium">{shipment.recipientName}</p>
              </div>

              <div>
                <p className="text-xs text-muted-foreground">Shipping method</p>
                <p className="font-medium">{shipment.method.name}</p>
              </div>

              <div>
                <p className="text-xs text-muted-foreground">Shipping cost</p>
                <p className="font-medium">
                  {shipment.order?.currency ?? "$"}
                  {shipment.shippingCost.toFixed(2)}
                </p>
              </div>

              <div>
                <p className="text-xs text-muted-foreground">City</p>
                <p className="font-medium">{shipment.city ?? "—"}</p>
              </div>
            </div>
          </div>

          {!isPickup && (
            <>
              <div className="grid gap-2">
                <Label htmlFor="carrier">Shipping carrier</Label>
                <Input
                  id="carrier"
                  placeholder="Enter carrier (e.g. Aramex, DHL)"
                  value={carrier}
                  onChange={(e) => setCarrier(e.target.value)}
                />
              </div>

              <div className="grid gap-2">
                <Label htmlFor="trackingNumber">Tracking number</Label>
                <Input
                  id="trackingNumber"
                  placeholder="Enter tracking number"
                  value={trackingNumber}
                  onChange={(e) => setTrackingNumber(e.target.value)}
                />
              </div>
            </>
          )}

          {isPickup && (
            <div className="rounded-md bg-muted/40 p-3 text-sm text-muted-foreground">
              This shipment uses pickup. Carrier and tracking information are
              not applicable.
            </div>
          )}

          <div className="grid gap-2">
            <Label htmlFor="notes">Internal notes</Label>
            <Textarea
              id="notes"
              placeholder="Add shipment notes or delivery instructions..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={3}
            />
          </div>

          {error && <p className="text-sm text-destructive">{error}</p>}
        </div>

        <DialogFooter>
          <Button
            variant="outline"
            disabled={updateShipment.isPending}
            onClick={() => onOpenChange(false)}
          >
            Cancel
          </Button>

          <Button disabled={updateShipment.isPending} onClick={submit}>
            {updateShipment.isPending ? "Saving changes..." : "Save changes"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

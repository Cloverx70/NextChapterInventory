export type ShipmentStatus =
  | 'pending'
  | 'ready'
  | 'shipped'
  | 'delivered'
  | 'returned'
  | 'cancelled';

export type ShippingStatus = 'active' | 'inactive';

export type ShippingMethod = {
  id: string;
  code: string;
  name: string;
  description: string | null;
  basePrice: number;
  etaMinDays: number | null;
  etaMaxDays: number | null;
  isPickup: boolean;
  status: ShippingStatus;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
};

export type ShippingZoneRate = {
  id: string;
  zoneId: string;
  methodId: string;
  price: number;
  etaMinDays: number | null;
  etaMaxDays: number | null;
  method: ShippingMethod;
};

export type ShippingZone = {
  id: string;
  name: string;
  cities: string[];
  status: ShippingStatus;
  rates: ShippingZoneRate[];
  createdAt: string;
  updatedAt: string;
};

export type Shipment = {
  id: string;
  shipmentNumber: string;
  orderReference: string;
  recipientName: string;
  recipientPhone: string | null;
  city: string | null;
  address: string | null;
  carrier: string | null;
  trackingNumber: string | null;
  status: ShipmentStatus;
  methodId: string;
  zoneId: string | null;
  shippingCost: number;
  etaMinDays: number | null;
  etaMaxDays: number | null;
  notes: string | null;
  shippedAt: string | null;
  deliveredAt: string | null;
  cancelledAt: string | null;
  method: ShippingMethod;
  zone: ShippingZone | null;
  createdAt: string;
  updatedAt: string;
};

export type ShipmentSummary = Record<ShipmentStatus, number>;

export type PaginatedShipments = {
  items: Shipment[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
};

export type CreateShipmentPayload = {
  orderReference: string;
  recipientName: string;
  recipientPhone?: string;
  city?: string;
  address?: string;
  carrier?: string;
  methodId: string;
  zoneId?: string;
  trackingNumber?: string;
  notes?: string;
};

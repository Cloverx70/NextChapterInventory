import { AxiosInstance } from "@/lib/constants";
import { AxiosResponse } from "axios";
import { handleError } from "@/lib/utils";

export type ShipmentStatus =
  | "pending"
  | "ready"
  | "shipped"
  | "delivered"
  | "returned"
  | "cancelled";
export type ShippingStatus = "active" | "inactive";

export interface IShippingMethod {
  id: string;
  code: string;
  name: string;
  description: string | null;
  basePrice: number;
  currency: "$" | "€";
  etaMinDays: number | null;
  etaMaxDays: number | null;
  isPickup: boolean;
  status: ShippingStatus;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface IShippingZoneRate {
  id: string;
  zoneId: string;
  methodId: string;
  price: number;
  etaMinDays: number | null;
  etaMaxDays: number | null;
  method: IShippingMethod;
}

export interface IShippingZone {
  id: string;
  name: string;
  cities: string[];
  status: ShippingStatus;
  rates: IShippingZoneRate[];
  createdAt: string;
  updatedAt: string;
}

export interface IShipmentOrder {
  id: string;
  orderNumber: string;
  customerName: string;
  currency: "$" | "€";
}

export interface IShipment {
  id: string;
  shipmentNumber: string;
  orderId: string;
  order: IShipmentOrder;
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
  method: IShippingMethod;
  zone: IShippingZone | null;
  createdAt: string;
  updatedAt: string;
}

export interface IShipmentSummary {
  pending: number;
  ready: number;
  shipped: number;
  delivered: number;
  returned: number;
  cancelled: number;
}

export interface ShipmentFilters {
  search?: string;
  status?: ShipmentStatus | "all";
  page?: number;
  limit?: number;
}

interface IResponse<T> {
  data: T;
  message: string;
  code: number;
}

interface IShipmentsData {
  items: IShipment[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export async function GetAllShipments(filters: ShipmentFilters = {}) {
  try {
    const search = filters.search?.trim();
    const res: AxiosResponse<IResponse<IShipmentsData>> =
      await AxiosInstance.get("/shipping/shipments", {
        params: {
          search: search || undefined,
          status:
            filters.status && filters.status !== "all"
              ? filters.status
              : undefined,
          page: filters.page ?? 1,
          limit: filters.limit ?? 20,
        },
        withCredentials: true,
      });
    return res.data.data;
  } catch (error) {
    handleError(error);
    throw error;
  }
}

export async function GetShipmentSummary() {
  try {
    const res: AxiosResponse<IResponse<IShipmentSummary>> =
      await AxiosInstance.get("/shipping/shipments/summary", {
        withCredentials: true,
      });
    return res.data.data;
  } catch (error) {
    handleError(error);
    throw error;
  }
}

export async function CreateShipment(payload: {
  orderId: string;
  carrier?: string;
  trackingNumber?: string;
  notes?: string;
}) {
  try {
    const res: AxiosResponse<IResponse<IShipment>> = await AxiosInstance.post(
      "/shipping/shipments",
      payload,
      { withCredentials: true },
    );
    return res.data.data;
  } catch (error) {
    handleError(error);
    throw error;
  }
}

export async function UpdateShipment(
  orderId: string,
  carrier?: string,
  trackingNumber?: string,
  notes?: string,
) {
  try {
    const res: AxiosResponse<IResponse<IShipment>> = await AxiosInstance.patch(
      `/shipping/shipments/${orderId}`,
      { carrier, trackingNumber, notes },
      { withCredentials: true },
    );
    return res.data.data;
  } catch (error) {
    handleError(error);
    throw error;
  }
}

export async function UpdateShipmentStatus(
  id: string,
  payload: { status: ShipmentStatus; trackingNumber?: string; note?: string },
) {
  try {
    const res: AxiosResponse<IResponse<IShipment>> = await AxiosInstance.patch(
      `/shipping/shipments/${id}/status`,
      payload,
      { withCredentials: true },
    );
    return res.data.data;
  } catch (error) {
    handleError(error);
    throw error;
  }
}

export async function GetShippingMethods() {
  try {
    const res: AxiosResponse<IResponse<IShippingMethod[]>> =
      await AxiosInstance.get("/shipping/methods", { withCredentials: true });
    return res.data.data;
  } catch (error) {
    handleError(error);
    throw error;
  }
}

export async function CreateShippingMethod(payload: {
  code: string;
  name: string;
  description?: string;
  basePrice: number;
  currency?: "$" | "€";
  etaMinDays?: number;
  etaMaxDays?: number;
  isPickup?: boolean;
}) {
  try {
    const res: AxiosResponse<IResponse<IShippingMethod>> =
      await AxiosInstance.post("/shipping/methods", payload, {
        withCredentials: true,
      });
    return res.data.data;
  } catch (error) {
    handleError(error);
    throw error;
  }
}

export async function UpdateShippingMethod(
  id: string,
  payload: Partial<IShippingMethod>,
) {
  try {
    const res: AxiosResponse<IResponse<IShippingMethod>> =
      await AxiosInstance.patch(`/shipping/methods/${id}`, payload, {
        withCredentials: true,
      });
    return res.data.data;
  } catch (error) {
    handleError(error);
    throw error;
  }
}

export async function GetShippingZones() {
  try {
    const res: AxiosResponse<IResponse<IShippingZone[]>> =
      await AxiosInstance.get("/shipping/zones", { withCredentials: true });
    return res.data.data;
  } catch (error) {
    handleError(error);
    throw error;
  }
}

export async function CreateShippingZone(payload: {
  name: string;
  cities: string[];
  rates: Array<{
    methodId: string;
    price: number;
    etaMinDays?: number;
    etaMaxDays?: number;
  }>;
}) {
  try {
    const res: AxiosResponse<IResponse<IShippingZone>> =
      await AxiosInstance.post("/shipping/zones", payload, {
        withCredentials: true,
      });
    return res.data.data;
  } catch (error) {
    handleError(error);
    throw error;
  }
}

export async function UpdateShippingZone(
  id: string,
  payload: Partial<IShippingZone>,
) {
  try {
    const res: AxiosResponse<IResponse<IShippingZone>> =
      await AxiosInstance.patch(`/shipping/zones/${id}`, payload, {
        withCredentials: true,
      });
    return res.data.data;
  } catch (error) {
    handleError(error);
    throw error;
  }
}

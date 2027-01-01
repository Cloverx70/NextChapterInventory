import { AxiosInstance } from '@/lib/constants';
import { handleError } from '@/lib/utils';
import { AxiosResponse } from 'axios';

export type OrderStatus = 'pending' | 'processing' | 'completed' | 'cancelled';
export type PaymentStatus = 'unpaid' | 'partially-paid' | 'paid' | 'refunded';
export type PaymentMethod = 'cash' | 'card' | 'bank-transfer' | 'other';
export type OrderCurrency = '$' | '€';
export type ShippingStatus = 'active' | 'inactive';
export type ShipmentStatus =
  | 'pending'
  | 'ready'
  | 'shipped'
  | 'delivered'
  | 'returned'
  | 'cancelled';

export interface IOrderProduct {
  id: string;
  ImageURL: string | null;
  title: string;
  sku: string;
  stock: number;
  status: 'active' | 'out-of-stock' | 'low-on-stock' | 'inactive';
  totalPrice: number | null;
  wholesalePrice: number;
  profitPrice: number | string;
  currency: OrderCurrency;
}

export interface IOrderShippingMethod {
  id: string;
  code: string;
  name: string;
  description: string | null;
  basePrice: number;
  currency: OrderCurrency;
  etaMinDays: number | null;
  etaMaxDays: number | null;
  isPickup: boolean;
  status: ShippingStatus;
}

export interface IOrderShippingZone {
  id: string;
  name: string;
  cities: string[];
  status: ShippingStatus;
}

export interface IOrderItem {
  id: string;
  orderId: string;
  productId: string;
  titleSnapshot: string;
  skuSnapshot: string;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
  product?: IOrderProduct;
}

export interface IOrderShipment {
  id: string;
  shipmentNumber: string;
  status: ShipmentStatus;
  carrier: string | null;
  trackingNumber: string | null;
  createdAt: string;
}

export interface IOrderStatusHistory {
  id: string;
  fromStatus: OrderStatus | null;
  toStatus: OrderStatus;
  note: string | null;
  createdAt: string;
}

export interface IOrder {
  id: string;
  orderNumber: string;
  customerName: string;
  customerPhone: string | null;
  customerEmail: string | null;
  city: string | null;
  address: string | null;
  postalCode: string | null;
  country: string | null;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  paymentMethod: PaymentMethod | null;
  currency: OrderCurrency;
  shippingMethodId: string;
  shippingZoneId: string | null;
  subtotal: number;
  discountTotal: number;
  shippingTotal: number;
  shippingEtaMinDays: number | null;
  shippingEtaMaxDays: number | null;
  grandTotal: number;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
  items: IOrderItem[];
  shippingMethod: IOrderShippingMethod;
  shippingZone: IOrderShippingZone | null;
  shipments?: IOrderShipment[];
  statusHistory?: IOrderStatusHistory[];
}

export interface IOrderSummary {
  status: Record<OrderStatus, number>;
  payment: Record<PaymentStatus, number>;
  revenue: Record<OrderCurrency, number>;
}

export interface OrderFilters {
  search?: string;
  status?: OrderStatus | 'all';
  paymentStatus?: PaymentStatus | 'all';
  page?: number;
  limit?: number;
}

export interface ICreateOrderItemPayload {
  productId: string;
  quantity: number;
}

export interface ICreateOrderPayload {
  customerName: string;
  customerPhone?: string;
  customerEmail?: string;
  city?: string;
  address?: string;
  postalCode?: string;
  country?: string;
  currency: OrderCurrency;
  shippingMethodId: string;
  shippingZoneId?: string;
  paymentMethod?: PaymentMethod;
  paymentStatus?: PaymentStatus;
  notes?: string;
  items: ICreateOrderItemPayload[];
}

export type IUpdateOrderPayload = Partial<ICreateOrderPayload>;

interface IResponse<T> {
  data: T;
  message: string;
  code: number;
}

interface IOrdersData {
  orders: IOrder[];
  page: number;
  limit: number;
  total: number;
  hasMore: boolean;
  totalPages: number;
}

interface IProductsData {
  products: IOrderProduct[];
  page: number;
  limit: number;
  total: number;
  hasMore: boolean;
}

export async function GetAllOrders(filters: OrderFilters = {}) {
  try {
    const search = filters.search?.trim();
    const res: AxiosResponse<IResponse<IOrdersData>> = await AxiosInstance.get(
      '/orders',
      {
        params: {
          search: search || undefined,
          status:
            filters.status && filters.status !== 'all'
              ? filters.status
              : undefined,
          paymentStatus:
            filters.paymentStatus && filters.paymentStatus !== 'all'
              ? filters.paymentStatus
              : undefined,
          page: filters.page ?? 1,
          limit: filters.limit ?? 20,
        },
        withCredentials: true,
      },
    );

    return res.data.data;
  } catch (error) {
    handleError(error);
    throw error;
  }
}

export async function GetOrderSummary() {
  try {
    const res: AxiosResponse<IResponse<IOrderSummary>> = await AxiosInstance.get(
      '/orders/summary',
      { withCredentials: true },
    );
    return res.data.data;
  } catch (error) {
    handleError(error);
    throw error;
  }
}

export async function GetOrderById(id: string) {
  try {
    const res: AxiosResponse<IResponse<IOrder>> = await AxiosInstance.get(
      `/orders/${id}`,
      { withCredentials: true },
    );
    return res.data.data;
  } catch (error) {
    handleError(error);
    throw error;
  }
}

export async function CreateOrder(payload: ICreateOrderPayload) {
  try {
    const res: AxiosResponse<IResponse<IOrder>> = await AxiosInstance.post(
      '/orders',
      payload,
      { withCredentials: true },
    );
    return res.data.data;
  } catch (error) {
    handleError(error);
    throw error;
  }
}

export async function UpdateOrder(id: string, payload: IUpdateOrderPayload) {
  try {
    const res: AxiosResponse<IResponse<IOrder>> = await AxiosInstance.patch(
      `/orders/${id}`,
      payload,
      { withCredentials: true },
    );
    return res.data.data;
  } catch (error) {
    handleError(error);
    throw error;
  }
}

export async function UpdateOrderStatus(
  id: string,
  payload: { status: OrderStatus; note?: string },
) {
  try {
    const res: AxiosResponse<IResponse<IOrder>> = await AxiosInstance.patch(
      `/orders/${id}/status`,
      payload,
      { withCredentials: true },
    );
    return res.data.data;
  } catch (error) {
    handleError(error);
    throw error;
  }
}

export async function UpdateOrderPaymentStatus(
  id: string,
  status: PaymentStatus,
) {
  try {
    const res: AxiosResponse<IResponse<IOrder>> = await AxiosInstance.patch(
      `/orders/${id}/payment-status`,
      { status },
      { withCredentials: true },
    );
    return res.data.data;
  } catch (error) {
    handleError(error);
    throw error;
  }
}

// Reuses your existing Product API; prices are display-only here.
// The backend Order service recalculates prices from Product records.
export async function GetOrderProducts(q = '', limit = 100, page = 1) {
  try {
    const query = q.trim();
    const res: AxiosResponse<IResponse<IProductsData>> = await AxiosInstance.get(
      '/product',
      {
        params: { q: query || undefined, l: limit, p: page },
        withCredentials: true,
      },
    );
    return res.data.data;
  } catch (error) {
    handleError(error);
    throw error;
  }
}

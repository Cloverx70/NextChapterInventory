import {
  CreateOrder,
  GetAllOrders,
  GetOrderById,
  GetOrderProducts,
  GetOrderSummary,
  ICreateOrderPayload,
  IUpdateOrderPayload,
  OrderFilters,
  OrderStatus,
  PaymentStatus,
  UpdateOrder,
  UpdateOrderPaymentStatus,
  UpdateOrderStatus,
} from '@/app/(root)/orders/action';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

const ORDERS_KEY = ['orders'] as const;

export const orderKeys = {
  all: ORDERS_KEY,
  list: (filters: OrderFilters) => [...ORDERS_KEY, 'list', filters] as const,
  detail: (id: string) => [...ORDERS_KEY, 'detail', id] as const,
  summary: [...ORDERS_KEY, 'summary'] as const,
  products: (q: string) => [...ORDERS_KEY, 'products', q] as const,
};

export function useOrders(filters: OrderFilters) {
  return useQuery({
    queryKey: orderKeys.list(filters),
    queryFn: () => GetAllOrders(filters),
  });
}

export function useOrderSummary() {
  return useQuery({
    queryKey: orderKeys.summary,
    queryFn: GetOrderSummary,
  });
}

export function useOrder(id: string, enabled = true) {
  return useQuery({
    queryKey: orderKeys.detail(id),
    queryFn: () => GetOrderById(id),
    enabled: enabled && Boolean(id),
  });
}

export function useOrderProducts(q = '') {
  return useQuery({
    queryKey: orderKeys.products(q),
    queryFn: () => GetOrderProducts(q),
  });
}

export function useCreateOrder() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: ICreateOrderPayload) => CreateOrder(payload),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: orderKeys.all }),
        queryClient.invalidateQueries({ queryKey: ['products'] }),
      ]);
    },
  });
}

export function useUpdateOrder() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: IUpdateOrderPayload }) =>
      UpdateOrder(id, payload),
    onSuccess: async (_, variables) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: orderKeys.all }),
        queryClient.invalidateQueries({ queryKey: orderKeys.detail(variables.id) }),
        queryClient.invalidateQueries({ queryKey: ['products'] }),
      ]);
    },
  });
}

export function useUpdateOrderStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      status,
      note,
    }: {
      id: string;
      status: OrderStatus;
      note?: string;
    }) => UpdateOrderStatus(id, { status, note }),
    onSuccess: async (_, variables) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: orderKeys.all }),
        queryClient.invalidateQueries({ queryKey: orderKeys.detail(variables.id) }),
        queryClient.invalidateQueries({ queryKey: ['shipping'] }),
        queryClient.invalidateQueries({ queryKey: ['products'] }),
      ]);
    },
  });
}

export function useUpdateOrderPaymentStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: PaymentStatus }) =>
      UpdateOrderPaymentStatus(id, status),
    onSuccess: async (_, variables) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: orderKeys.all }),
        queryClient.invalidateQueries({ queryKey: orderKeys.detail(variables.id) }),
      ]);
    },
  });
}

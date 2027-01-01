import {
  CreateShipment,
  CreateShippingMethod,
  CreateShippingZone,
  GetAllShipments,
  GetShipmentSummary,
  GetShippingMethods,
  GetShippingZones,
  IShippingMethod,
  IShippingZone,
  ShipmentFilters,
  ShipmentStatus,
  UpdateShipment,
  UpdateShipmentStatus,
  UpdateShippingMethod,
  UpdateShippingZone,
} from "@/app/(root)/shipping/action";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

const SHIPPING_KEY = ["shipping"] as const;

export const shippingKeys = {
  all: SHIPPING_KEY,
  shipments: (filters: ShipmentFilters) =>
    [...SHIPPING_KEY, "shipments", filters] as const,
  summary: [...SHIPPING_KEY, "summary"] as const,
  methods: [...SHIPPING_KEY, "methods"] as const,
  zones: [...SHIPPING_KEY, "zones"] as const,
};

export function useShipments(filters: ShipmentFilters) {
  return useQuery({
    queryKey: shippingKeys.shipments(filters),
    queryFn: () => GetAllShipments(filters),
  });
}

export function useShipmentSummary() {
  return useQuery({
    queryKey: shippingKeys.summary,
    queryFn: GetShipmentSummary,
  });
}

export function useShippingMethods() {
  return useQuery({
    queryKey: shippingKeys.methods,
    queryFn: GetShippingMethods,
  });
}

export function useShippingZones() {
  return useQuery({ queryKey: shippingKeys.zones, queryFn: GetShippingZones });
}

export function useCreateShipment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: CreateShipment,
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: shippingKeys.all }),
        queryClient.invalidateQueries({ queryKey: ["orders"] }),
      ]);
    },
  });
}

export function useUpdateShipment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: {
      shipmentId: string;
      carrier?: string;
      trackingNumber?: string;
      notes?: string;
    }) =>
      UpdateShipment(
        data.shipmentId,
        data.carrier,
        data.trackingNumber,
        data.notes,
      ),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: shippingKeys.all }),
        queryClient.invalidateQueries({ queryKey: ["orders"] }),
      ]);
    },
  });
}

export function useUpdateShipmentStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      ...payload
    }: {
      id: string;
      status: ShipmentStatus;
      trackingNumber?: string;
      note?: string;
    }) => UpdateShipmentStatus(id, payload),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: shippingKeys.all }),
        queryClient.invalidateQueries({ queryKey: ["orders"] }),
      ]);
    },
  });
}

export function useCreateShippingMethod() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: CreateShippingMethod,
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: shippingKeys.methods }),
  });
}

export function useUpdateShippingMethod() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: Partial<IShippingMethod>;
    }) => UpdateShippingMethod(id, payload),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: shippingKeys.methods }),
  });
}

export function useCreateShippingZone() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: CreateShippingZone,
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: shippingKeys.zones }),
  });
}

export function useUpdateShippingZone() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: Partial<IShippingZone>;
    }) => UpdateShippingZone(id, payload),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: shippingKeys.zones }),
  });
}

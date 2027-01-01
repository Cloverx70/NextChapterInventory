"use client";

import { StoreProduct } from "@/types/storefront";
import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface LocalCartItem {
  product: StoreProduct;
  quantity: number;
}

interface StoreCartState {
  items: LocalCartItem[];
  promoCode: string;
  add: (product: StoreProduct, quantity?: number) => void;
  setQuantity: (productId: string, quantity: number) => void;
  remove: (productId: string) => void;
  clear: () => void;
  setPromoCode: (code: string) => void;
}

export const useStoreCart = create<StoreCartState>()(
  persist(
    (set) => ({
      items: [],
      promoCode: "",

      add: (product, quantity = 1) =>
        set((state) => {
          const maxStock = Math.max(0, Number(product.stock ?? 0));
          if (maxStock <= 0) return state;
          const safeQuantity = Math.min(
            maxStock,
            Math.max(1, Math.floor(quantity)),
          );
          const existing = state.items.find(
            (item) => item.product.id === product.id,
          );

          if (existing) {
            return {
              items: state.items.map((item) =>
                item.product.id === product.id
                  ? {
                      ...item,
                      product,
                      quantity: Math.min(
                        99,
                        maxStock,
                        item.quantity + safeQuantity,
                      ),
                    }
                  : item,
              ),
            };
          }

          return {
            items: [...state.items, { product, quantity: safeQuantity }],
          };
        }),

      setQuantity: (productId, quantity) =>
        set((state) => ({
          items:
            quantity <= 0
              ? state.items.filter((item) => item.product.id !== productId)
              : state.items.map((item) =>
                  item.product.id === productId
                    ? {
                        ...item,
                        quantity: Math.min(
                          99,
                          Math.max(1, Number(item.product.stock ?? 1)),
                          Math.floor(quantity),
                        ),
                      }
                    : item,
                ),
        })),

      remove: (productId) =>
        set((state) => ({
          items: state.items.filter((item) => item.product.id !== productId),
        })),

      clear: () => set({ items: [], promoCode: "" }),

      setPromoCode: (code) => set({ promoCode: code.trim().toUpperCase() }),
    }),
    {
      name: "nextchapter-store-cart-v1",
      partialize: (state) => ({
        items: state.items,
        promoCode: state.promoCode,
      }),
    },
  ),
);

export function getCartItemCount(items: LocalCartItem[]) {
  return items.reduce((total, item) => total + item.quantity, 0);
}

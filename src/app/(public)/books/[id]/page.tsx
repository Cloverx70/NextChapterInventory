"use client";

import {
  ArrowLeft,
  BookOpen,
  Check,
  Minus,
  Plus,
  ShoppingBag,
  Truck,
} from "lucide-react";
import { useParams, useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import Image from "next/image";
import Link from "next/link";
import { NoImageAddress } from "@/lib/constants";
import { formatStoreMoney } from "@/components/storefront/storefront-utils";
import { getStoreProduct } from "@/lib/storefront";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { useStoreCart } from "@/stores/store-cart";

export default function ProductDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const add = useStoreCart((state) => state.add);
  const [quantity, setQuantity] = useState(1);

  const productQuery = useQuery({
    queryKey: ["STORE_PRODUCT", params.id],
    queryFn: () => getStoreProduct(params.id),
    enabled: Boolean(params.id),
  });

  if (productQuery.isLoading) {
    return (
      <main className="min-h-screen bg-[#FAF7F2] px-4 py-10">
        <div className="mx-auto grid max-w-[1200px] gap-8 md:grid-cols-2">
          <div className="aspect-[4/5] animate-pulse rounded-[28px] bg-[#E9DED2]" />
          <div className="space-y-5 py-8">
            <div className="h-4 w-32 animate-pulse rounded bg-[#E9DED2]" />
            <div className="h-12 w-3/4 animate-pulse rounded bg-[#E9DED2]" />
            <div className="h-8 w-36 animate-pulse rounded bg-[#E9DED2]" />
            <div className="h-40 animate-pulse rounded bg-[#E9DED2]" />
          </div>
        </div>
      </main>
    );
  }

  if (!productQuery.data) {
    return (
      <main className="flex min-h-[70vh] items-center justify-center bg-[#FAF7F2] px-4 text-center">
        <div>
          <div className="mx-auto flex size-16 items-center justify-center rounded-2xl bg-[#F0E5D8] text-[#76202B]">
            <BookOpen className="size-7" />
          </div>
          <h1 className="mt-5 font-serif text-3xl text-[#352720]">
            Book not found
          </h1>
          <p className="mt-2 text-sm text-[#8B7A6D]">
            This book may have been removed or is no longer available.
          </p>
          <Button asChild className="mt-6 rounded-xl bg-[#76202B] text-white">
            <Link href="/books">Back to collection</Link>
          </Button>
        </div>
      </main>
    );
  }

  const product = productQuery.data;
  const unavailable = product.availability === "out-of-stock";
  const maxQuantity = Math.max(0, product.stock);
  const category = product.category?.name ?? "Next Chapter collection";

  function addToCart() {
    if (unavailable || quantity > maxQuantity) return;
    add(product, quantity);
  }

  return (
    <main className="min-h-screen bg-[#FAF7F2] text-[#352720]">
      <div className="mx-auto max-w-[1280px] px-4 py-8 sm:px-6 lg:px-10">
        <div className="mb-8 flex items-center justify-between">
          <button
            type="button"
            onClick={() => router.back()}
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#806F62] transition hover:text-[#76202B]"
          >
            <ArrowLeft className="size-4" />
            Back
          </button>

          <Link
            href="/books"
            className="text-xs font-semibold uppercase tracking-wider text-[#8A2735] hover:underline"
          >
            Browse collection
          </Link>
        </div>

        <div className="grid gap-10 lg:grid-cols-[0.95fr_1.05fr] lg:gap-16">
          <div className="relative">
            <div className="absolute -inset-3 rounded-[32px] bg-[#EDE1D3]" />
            <div className="relative mx-auto aspect-[4/5] w-full max-w-[510px] overflow-hidden rounded-[24px] bg-[#E9DED2] shadow-[0_20px_60px_rgba(53,39,32,0.12)]">
              <Image
                src={product.ImageURL || NoImageAddress}
                alt={product.title}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 45vw"
                className="object-contain"
              />
            </div>
            <div className="relative mt-6 flex items-center justify-center gap-2 text-xs text-[#8B7A6D]">
              <BookOpen className="size-4" />
              <span>Discover your next chapter.</span>
            </div>
          </div>

          <div className="flex flex-col justify-center py-3 lg:py-8">
            <div className="flex flex-wrap items-center gap-3">
              <span className="rounded-full bg-[#F0E5D8] px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.15em] text-[#8A2735]">
                {category}
              </span>

              <span
                className={`flex items-center gap-1.5 text-xs font-semibold ${
                  unavailable
                    ? "text-red-700"
                    : product.availability === "low-stock"
                      ? "text-amber-700"
                      : "text-emerald-700"
                }`}
              >
                <span
                  className={`size-2 rounded-full ${
                    unavailable
                      ? "bg-red-500"
                      : product.availability === "low-stock"
                        ? "bg-amber-500"
                        : "bg-emerald-500"
                  }`}
                />
                {unavailable
                  ? "Currently unavailable"
                  : product.availability === "low-stock"
                    ? "Almost sold out"
                    : "Available now"}
              </span>
            </div>

            <h1 className="mt-6 font-serif text-4xl leading-[1.1] tracking-tight text-[#352720] sm:text-5xl lg:text-[3.5rem]">
              {product.title}
            </h1>

            <p className="mt-4 font-mono text-xs tracking-wide text-[#9B897B]">
              REFERENCE · {product.sku}
            </p>

            <div className="my-8 border-y border-[#E8DDD1] py-6">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#8B7A6D]">
                Our price
              </p>
              <p className="mt-2 font-serif text-4xl font-bold text-[#76202B]">
                {formatStoreMoney(product.currency, product.price)}
              </p>
            </div>

            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-[#F0E5D8] text-[#8A2735]">
                  <Check className="size-4" />
                </div>
                <div>
                  <p className="text-sm font-semibold">A new story awaits</p>
                  <p className="mt-1 text-xs leading-5 text-[#8B7A6D]">
                    Find your next favorite read in the Next Chapter collection.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-[#F0E5D8] text-[#8A2735]">
                  <Truck className="size-4" />
                </div>
                <div>
                  <p className="text-sm font-semibold">Simple ordering</p>
                  <p className="mt-1 text-xs leading-5 text-[#8B7A6D]">
                    Add your book to the cart and complete your order through
                    WhatsApp.
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-9 rounded-2xl border border-[#E8DDD1] bg-white p-4 sm:p-5">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-bold">Quantity</p>
                  <p className="mt-1 text-xs text-[#8B7A6D]">
                    {unavailable
                      ? "Currently out of stock"
                      : `${product.stock} available`}
                  </p>
                </div>

                <div className="flex items-center gap-3 rounded-xl border border-[#E8DDD1] p-1">
                  <button
                    type="button"
                    disabled={quantity <= 1 || unavailable}
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="flex size-9 items-center justify-center rounded-lg text-[#6C5144] transition hover:bg-[#F5EBDD] disabled:opacity-30"
                  >
                    <Minus className="size-4" />
                  </button>
                  <span className="w-6 text-center text-sm font-bold tabular-nums">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    disabled={unavailable || quantity >= maxQuantity}
                    onClick={() =>
                      setQuantity((q) => Math.min(maxQuantity, q + 1))
                    }
                    className="flex size-9 items-center justify-center rounded-lg text-[#6C5144] transition hover:bg-[#F5EBDD] disabled:opacity-30"
                  >
                    <Plus className="size-4" />
                  </button>
                </div>
              </div>

              <div className="mt-5 grid gap-2 sm:grid-cols-2">
                <Button
                  type="button"
                  disabled={unavailable || quantity > maxQuantity}
                  onClick={addToCart}
                  className="h-12 rounded-xl bg-[#76202B] font-semibold text-white hover:bg-[#5F1721]"
                >
                  <ShoppingBag className="mr-2 size-4" />
                  Add to cart
                </Button>

                <Button
                  type="button"
                  variant="outline"
                  disabled={unavailable || quantity > maxQuantity}
                  onClick={() => {
                    addToCart();
                    router.push("/cart");
                  }}
                  className="h-12 rounded-xl border-[#E4D7CA] bg-[#FAF7F2] font-semibold text-[#76202B] hover:bg-[#F0E5D8]"
                >
                  Buy now
                </Button>
              </div>
            </div>

            <p className="mt-5 text-center text-[11px] leading-5 text-[#9B897B]">
              Prices and availability are subject to change.
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}

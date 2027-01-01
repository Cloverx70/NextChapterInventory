"use client";

import {
  ArrowLeft,
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
  Tag,
  Trash2,
} from "lucide-react";
import {
  formatStoreMoney,
  storefrontErrorMessage,
} from "@/components/storefront/storefront-utils";
import { useEffect, useMemo, useState } from "react";

import { Button } from "@/components/ui/button";
import Image from "next/image";
import { Input } from "@/components/ui/input";
import Link from "next/link";
import { NoImageAddress } from "@/lib/constants";
import type { StoreQuote } from "@/types/storefront";
import { quoteStoreCart } from "@/lib/storefront";
import { useQuery } from "@tanstack/react-query";
import { useStoreCart } from "@/stores/store-cart";

const DEFAULT_WHATSAPP_NUMBER = "96181674891";

export default function CartPage() {
  const items = useStoreCart((state) => state.items);
  const promoCode = useStoreCart((state) => state.promoCode);
  const setPromoCode = useStoreCart((state) => state.setPromoCode);
  const setQuantity = useStoreCart((state) => state.setQuantity);
  const remove = useStoreCart((state) => state.remove);
  const clear = useStoreCart((state) => state.clear);
  const [promoInput, setPromoInput] = useState(promoCode);

  useEffect(() => {
    setPromoInput(promoCode);
  }, [promoCode]);

  const quoteInput = useMemo(
    () => ({
      items: items.map((item) => ({
        productId: item.product.id,
        quantity: item.quantity,
      })),
      promoCode: promoCode || undefined,
    }),
    [items, promoCode],
  );

  const quoteQuery = useQuery({
    queryKey: ["STORE_CART_QUOTE", quoteInput],
    queryFn: () => quoteStoreCart(quoteInput),
    enabled: items.length > 0,
    retry: false,
    staleTime: 0,
  });

  async function checkoutWhatsApp() {
    const result = await quoteQuery.refetch();
    if (!result.data) return;

    const number = (
      process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || DEFAULT_WHATSAPP_NUMBER
    ).replace(/\D/g, "");
    const message = createWhatsAppOrderMessage(result.data);
    const url = `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
    window.open(url, "_blank", "noopener,noreferrer");
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto flex min-h-[68vh] max-w-[1000px] items-center justify-center px-4 py-10 text-center">
        <div>
          <div className="mx-auto flex size-16 items-center justify-center rounded-2xl bg-soft-bg text-accent-burgundy">
            <ShoppingBag className="size-7" />
          </div>
          <h1 className="mt-5 text-2xl font-black">Your cart is empty</h1>
          <p className="mt-2 text-sm text-secondary-text">
            Browse books or current deals and add something you like.
          </p>
          <Button
            asChild
            className="mt-5 rounded-xl bg-accent-burgundy text-white hover:bg-accent-burgundy/90"
          >
            <Link href="/books">Browse books</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1350px] px-4 py-8 sm:px-6 lg:px-8">
      <Link
        href="/books"
        className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-secondary-text hover:text-primary-text"
      >
        <ArrowLeft className="size-4" /> Continue shopping
      </Link>

      <div className="mb-7 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.15em] text-accent-burgundy">
            Local cart
          </p>
          <h1 className="mt-1 text-3xl font-black sm:text-4xl">
            Review your order
          </h1>
          <p className="mt-2 text-sm text-secondary-text">
            Stock, pricing and active deals are revalidated by the server before
            checkout.
          </p>
        </div>

        <button
          type="button"
          onClick={clear}
          className="inline-flex items-center gap-2 text-sm font-semibold text-red-600"
        >
          <Trash2 className="size-4" /> Clear cart
        </button>
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_390px] lg:items-start">
        <div className="space-y-3">
          {items.map((item) => {
            const quoted = quoteQuery.data?.items.find(
              (quoteItem) => quoteItem.productId === item.product.id,
            );

            return (
              <article
                key={item.product.id}
                className="rounded-2xl border border-border/70 bg-white p-4 shadow-sm sm:p-5"
              >
                <div className="flex gap-4">
                  <div className="relative size-24 shrink-0 overflow-hidden rounded-xl bg-soft-bg sm:size-28">
                    <Image
                      src={item.product.ImageURL || NoImageAddress}
                      alt={item.product.title}
                      fill
                      sizes="112px"
                      className="object-cover"
                    />
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-4">
                      <div className="min-w-0">
                        <h2 className="line-clamp-2 font-bold text-primary-text sm:text-lg">
                          {item.product.title}
                        </h2>
                        <p className="mt-1 text-xs text-secondary-text">
                          {item.product.category?.name ?? "Book"} ·{" "}
                          {item.product.sku}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => remove(item.product.id)}
                        className="shrink-0 rounded-lg p-2 text-secondary-text transition hover:bg-red-50 hover:text-red-600"
                        aria-label={`Remove ${item.product.title}`}
                      >
                        <Trash2 className="size-4" />
                      </button>
                    </div>

                    <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                      <div className="flex items-center gap-2">
                        <Button
                          variant="outline"
                          size="icon"
                          onClick={() =>
                            setQuantity(item.product.id, item.quantity - 1)
                          }
                          className="size-9 rounded-xl"
                        >
                          <Minus className="size-4" />
                        </Button>
                        <span className="min-w-9 text-center font-bold">
                          {item.quantity}
                        </span>
                        <Button
                          variant="outline"
                          size="icon"
                          disabled={item.quantity >= item.product.stock}
                          onClick={() =>
                            setQuantity(item.product.id, item.quantity + 1)
                          }
                          className="size-9 rounded-xl"
                        >
                          <Plus className="size-4" />
                        </Button>
                      </div>

                      <div className="text-left sm:text-right">
                        {quoted ? (
                          <>
                            {quoted.discount > 0 && (
                              <p className="text-xs text-secondary-text line-through">
                                {formatStoreMoney(
                                  quoted.currency,
                                  quoted.subtotal,
                                )}
                              </p>
                            )}
                            <p className="text-lg font-black text-accent-burgundy">
                              {formatStoreMoney(quoted.currency, quoted.total)}
                            </p>
                            {quoted.discount > 0 && (
                              <p className="text-xs font-semibold text-emerald-700">
                                Save{" "}
                                {formatStoreMoney(
                                  quoted.currency,
                                  quoted.discount,
                                )}
                              </p>
                            )}
                          </>
                        ) : (
                          <p className="text-lg font-black text-accent-burgundy">
                            {formatStoreMoney(
                              item.product.currency,
                              item.product.price * item.quantity,
                            )}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        <aside className="sticky top-[92px] rounded-[24px] border border-border/70 bg-white p-5 shadow-sm sm:p-6">
          <h2 className="text-xl font-black">Order summary</h2>

          <div className="mt-5">
            <label className="text-xs font-bold uppercase tracking-[0.1em] text-secondary-text">
              Promo code
            </label>
            <div className="mt-2 flex gap-2">
              <div className="relative flex-1">
                <Tag className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-secondary-text" />
                <Input
                  value={promoInput}
                  onChange={(event) =>
                    setPromoInput(event.target.value.toUpperCase())
                  }
                  placeholder="SAVE10"
                  className="h-11 rounded-xl pl-9 uppercase"
                />
              </div>
              <Button
                type="button"
                variant="outline"
                className="h-11 rounded-xl"
                onClick={() => setPromoCode(promoInput)}
              >
                Apply
              </Button>
            </div>
            {promoCode && (
              <button
                type="button"
                onClick={() => {
                  setPromoCode("");
                  setPromoInput("");
                }}
                className="mt-2 text-xs font-semibold text-accent-burgundy"
              >
                Remove applied code {promoCode}
              </button>
            )}
          </div>

          <div className="my-5 h-px bg-border" />

          {quoteQuery.isFetching ? (
            <div className="space-y-3">
              <div className="h-5 animate-pulse rounded bg-soft-bg" />
              <div className="h-5 animate-pulse rounded bg-soft-bg" />
              <div className="h-9 animate-pulse rounded bg-soft-bg" />
            </div>
          ) : quoteQuery.isError ? (
            <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm leading-5 text-red-700">
              {storefrontErrorMessage(quoteQuery.error)}
            </div>
          ) : quoteQuery.data ? (
            <QuoteSummary quote={quoteQuery.data} />
          ) : null}

          <Button
            type="button"
            disabled={quoteQuery.isFetching || !quoteQuery.data}
            onClick={checkoutWhatsApp}
            className="mt-6 h-12 w-full rounded-xl bg-[#25D366] font-bold text-white hover:bg-[#20bd5a]"
          >
            <MessageCircle className="size-5" />
            Order via WhatsApp
          </Button>

          <p className="mt-3 text-center text-[11px] leading-4 text-secondary-text">
            This opens WhatsApp with your validated cart. The order is not final
            until Next Chapter confirms it.
          </p>
        </aside>
      </div>
    </div>
  );
}

function QuoteSummary({ quote }: { quote: StoreQuote }) {
  return (
    <div>
      {quote.appliedDeals.length > 0 && (
        <div className="mb-5 rounded-xl bg-[#F7F1E8] p-3">
          <p className="text-xs font-bold uppercase tracking-[0.1em] text-accent-burgundy">
            Applied deals
          </p>
          <div className="mt-2 space-y-1.5">
            {quote.appliedDeals.map((deal) => (
              <div key={deal.id} className="text-sm">
                <span className="font-semibold">{deal.title}</span>
                <span className="text-secondary-text"> · {deal.summary}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="space-y-5">
        {quote.totals.map((total) => (
          <div key={total.currency} className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="text-secondary-text">Subtotal</span>
              <span>{formatStoreMoney(total.currency, total.subtotal)}</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-secondary-text">Discounts</span>
              <span className="font-semibold text-emerald-700">
                −{formatStoreMoney(total.currency, total.discount)}
              </span>
            </div>
            <div className="flex items-center justify-between border-t border-border pt-3">
              <span className="font-bold">Total</span>
              <span className="text-xl font-black text-accent-burgundy">
                {formatStoreMoney(total.currency, total.total)}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function createWhatsAppOrderMessage(quote: StoreQuote) {
  const lines: string[] = [
    "Hello Next Chapter 👋",
    "",
    "I'd like to place an order:",
    "",
  ];

  quote.items.forEach((item, index) => {
    lines.push(`${index + 1}. ${item.title}`);
    lines.push(`   Qty: ${item.quantity}`);
    lines.push(
      `   Unit price: ${formatStoreMoney(item.currency, item.unitPrice)}`,
    );
    if (item.discount > 0) {
      lines.push(
        `   Discount: -${formatStoreMoney(item.currency, item.discount)}`,
      );
    }
    lines.push(`   Total: ${formatStoreMoney(item.currency, item.total)}`);
    lines.push("");
  });

  if (quote.appliedDeals.length > 0) {
    lines.push("Applied deals:");
    quote.appliedDeals.forEach((deal) => {
      lines.push(`• ${deal.title} — ${deal.summary}`);
    });
    lines.push("");
  }

  lines.push("------------------------");
  quote.totals.forEach((total) => {
    lines.push(
      `${total.currency} subtotal: ${formatStoreMoney(total.currency, total.subtotal)}`,
    );
    if (total.discount > 0) {
      lines.push(
        `${total.currency} discounts: -${formatStoreMoney(total.currency, total.discount)}`,
      );
    }
    lines.push(
      `${total.currency} total: ${formatStoreMoney(total.currency, total.total)}`,
    );
  });
  lines.push("------------------------");
  lines.push("");
  lines.push("Please confirm availability and delivery details.");

  return lines.join("\n");
}

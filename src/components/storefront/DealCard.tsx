"use client";

import {
  ArrowRight,
  BadgePercent,
  Gift,
  Layers,
  ShoppingBag,
  TicketPercent,
} from "lucide-react";
import type { StoreDeal, StoreProduct } from "@/types/storefront";

import { Button } from "@/components/ui/button";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useStoreCart } from "@/stores/store-cart";

export default function DealCard({
  deal,
  products = [],
}: {
  deal: StoreDeal;
  products?: StoreProduct[];
}) {
  const router = useRouter();
  const add = useStoreCart((state) => state.add);
  const setPromoCode = useStoreCart((state) => state.setPromoCode);

  const productMap = new Map(products.map((product) => [product.id, product]));

  function actOnDeal() {
    const config = deal.config;

    if (deal.type === "BOGO") {
      const buyId = String(config.buyProductId ?? "");
      const getId = String(config.getProductId ?? "");
      const buyQty = Number(config.buyQty ?? 1);
      const getQty = Number(config.getQty ?? 1);
      const buyProduct = productMap.get(buyId);
      const getProduct = productMap.get(getId);

      if (!buyProduct || !getProduct) {
        router.push(`/deals/${deal.id}`);
        return;
      }

      if (buyId === getId) {
        add(buyProduct, buyQty + getQty);
      } else {
        add(buyProduct, buyQty);
        add(getProduct, getQty);
      }

      router.push("/cart");
      return;
    }

    if (deal.type === "QUANTITY_PRICE") {
      const target = deal.products[0];
      const product = target ? productMap.get(target.id) : undefined;

      const tiers = Array.isArray(config.tiers)
        ? (config.tiers as Array<Record<string, unknown>>)
        : [];

      const firstTier = [...tiers].sort(
        (a, b) => Number(a.minQty ?? 0) - Number(b.minQty ?? 0),
      )[0];

      if (product && firstTier) {
        add(product, Math.max(1, Number(firstTier.minQty ?? 1)));
        router.push("/cart");
        return;
      }
    }

    if (deal.type === "PROMO_CODE") {
      const code = String(config.code ?? "");

      if (code) {
        setPromoCode(code);
        router.push("/cart");
        return;
      }
    }

    router.push(`/deals/${deal.id}`);
  }

  const dealTypes = {
    BOGO: {
      label: "Buy one, get one",
      icon: Gift,
      description: "A special combination of books.",
    },
    PROMO_CODE: {
      label: "Promo code",
      icon: TicketPercent,
      description: "Use a code to unlock your offer.",
    },
    QUANTITY_PRICE: {
      label: "Quantity offer",
      icon: Layers,
      description: "Better pricing when you buy more.",
    },
    PERCENT_OFF: {
      label: "Special discount",
      icon: BadgePercent,
      description: "Save on selected books.",
    },
  } as const;

  const dealInfo = dealTypes[deal.type] ?? {
    label: deal.type.replaceAll("_", " "),
    icon: BadgePercent,
    description: "A special offer from Next Chapter.",
  };

  const DealIcon = dealInfo.icon;

  const actionLabel =
    deal.type === "BOGO" || deal.type === "QUANTITY_PRICE"
      ? "Add deal"
      : deal.type === "PROMO_CODE"
        ? "Apply code"
        : "Explore offer";

  return (
    <article className="group flex h-full flex-col rounded-[24px] border border-[#E7DCD0] bg-white p-5 transition duration-300 hover:-translate-y-1 hover:border-[#D6B9A9] hover:shadow-lg hover:shadow-[#352720]/5 sm:p-6">
      {/* Card heading */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#F3EAE1] text-[#76202B]">
            <DealIcon className="size-5" />
          </div>

          <span className="text-[11px] font-bold uppercase tracking-[0.13em] text-[#76202B]">
            {dealInfo.label}
          </span>
        </div>

        <span className="rounded-full bg-[#F7F2EC] px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-[#796D64]">
          Active offer
        </span>
      </div>

      {/* Main content */}
      <div className="mt-6 flex-1">
        <h3 className="font-serif text-2xl leading-snug text-[#352720] transition group-hover:text-[#76202B]">
          {deal.title}
        </h3>

        <p className="mt-2 text-sm font-semibold leading-6 text-[#76202B]">
          {deal.summary}
        </p>

        <p className="mt-3 line-clamp-3 text-sm leading-6 text-[#796D64]">
          {deal.description ||
            "Discover this special offer from the Next Chapter collection."}
        </p>
      </div>

      {/* Footer */}
      <div className="mt-6 border-t border-[#EDE5DB] pt-4">
        <div className="mb-4 flex items-center gap-2 text-xs text-[#796D64]">
          <DealIcon className="size-3.5 text-[#A58D7B]" />
          <span>{dealInfo.description}</span>
        </div>

        <div className="flex items-center gap-2">
          <Button
            type="button"
            onClick={actOnDeal}
            className="h-11 flex-1 rounded-full bg-[#76202B] text-white hover:bg-[#5E1822]"
          >
            {deal.type === "BOGO" || deal.type === "QUANTITY_PRICE" ? (
              <ShoppingBag className="mr-1.5 size-4" />
            ) : null}
            {actionLabel}
          </Button>

          <Button
            variant="outline"
            size="icon"
            asChild
            className="size-11 shrink-0 rounded-full border-[#E7DCD0] text-[#352720] hover:border-[#76202B] hover:bg-[#F7F2EC]"
          >
            <Link href={`/deals/${deal.id}`} aria-label={`View ${deal.title}`}>
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </Button>
        </div>
      </div>
    </article>
  );
}

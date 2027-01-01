"use client";

import {
  ArrowLeft,
  ArrowRight,
  BadgePercent,
  BookOpen,
  Tag,
} from "lucide-react";

import Link from "next/link";
import ProductCard from "@/components/storefront/ProductCard";
import { getStoreDeal } from "@/lib/storefront";
import { useParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";

export default function DealDetailPage() {
  const params = useParams<{ id: string }>();

  const query = useQuery({
    queryKey: ["STORE_DEAL", params.id],
    queryFn: () => getStoreDeal(params.id),
    enabled: Boolean(params.id),
  });

  if (query.isLoading) {
    return (
      <main className="min-h-screen bg-[#FAF7F2]">
        <div className="mx-auto max-w-[1500px] px-4 py-10 sm:px-6 lg:px-8">
          <div className="h-5 w-28 animate-pulse rounded bg-[#EDE5DB]" />
          <div className="mt-8 h-64 animate-pulse rounded-[28px] bg-[#EDE5DB]" />
          <div className="mt-10 grid grid-cols-2 gap-4 md:grid-cols-4">
            {Array.from({ length: 4 }).map((_, index) => (
              <div
                key={index}
                className="aspect-[4/6] animate-pulse rounded-[24px] bg-[#EDE5DB]"
              />
            ))}
          </div>
        </div>
      </main>
    );
  }

  if (query.isError || !query.data) {
    return (
      <main className="flex min-h-[70vh] items-center justify-center bg-[#FAF7F2] px-4 text-center">
        <div className="max-w-md">
          <div className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-[#F0E3D9] text-[#76202B]">
            <BadgePercent className="size-7" />
          </div>
          <h1 className="mt-5 font-serif text-3xl text-[#352720]">
            This offer is unavailable.
          </h1>
          <p className="mt-3 text-sm leading-6 text-[#796D64]">
            This offer may have ended, been paused, or is no longer available.
          </p>
          <Link
            href="/deals"
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#76202B] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#5E1822]"
          >
            <ArrowLeft className="size-4" />
            View current deals
          </Link>
        </div>
      </main>
    );
  }

  const { deal, eligibleProducts } = query.data;

  return (
    <main className="min-h-screen bg-[#FAF7F2]">
      <div className="mx-auto max-w-[1500px] px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
        <Link
          href="/deals"
          className="mb-8 inline-flex items-center gap-2 text-sm font-semibold text-[#796D64] transition hover:text-[#76202B]"
        >
          <ArrowLeft className="size-4" />
          All offers
        </Link>

        {/* Deal information */}
        <section className="overflow-hidden rounded-[30px] border border-[#E7DCD0] bg-white">
          <div className="grid lg:grid-cols-[1fr_320px]">
            <div className="p-6 sm:p-9 lg:p-12">
              <div className="inline-flex items-center gap-2 rounded-full bg-[#F3EAE1] px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-[#76202B]">
                <Tag className="size-3.5" />
                Special offer
              </div>

              <h1 className="mt-6 max-w-3xl font-serif text-4xl leading-tight text-[#352720] sm:text-5xl lg:text-6xl">
                {deal.title}
              </h1>

              <p className="mt-4 max-w-2xl text-lg font-semibold leading-7 text-[#76202B]">
                {deal.summary}
              </p>

              <p className="mt-5 max-w-2xl text-sm leading-7 text-[#796D64] sm:text-base">
                {deal.description ||
                  "This offer is currently active in the Next Chapter storefront."}
              </p>

              {deal.categories.length > 0 && (
                <div className="mt-8 border-t border-[#EDE5DB] pt-6">
                  <p className="mb-3 text-xs font-bold uppercase tracking-wider text-[#796D64]">
                    Included categories
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {deal.categories.map((category) => (
                      <Link
                        key={category.id}
                        href={`/categories/${category.slug}`}
                        className="rounded-full border border-[#E7DCD0] bg-[#FAF7F2] px-4 py-2 text-sm font-semibold text-[#352720] transition hover:border-[#76202B] hover:text-[#76202B]"
                      >
                        {category.name}
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Offer summary panel */}
            <aside className="flex flex-col justify-between border-t border-[#E7DCD0] bg-[#F7F1E9] p-6 sm:p-8 lg:border-l lg:border-t-0">
              <div>
                <div className="flex size-12 items-center justify-center rounded-2xl bg-white text-[#76202B]">
                  <BadgePercent className="size-6" />
                </div>

                <p className="mt-6 text-xs font-bold uppercase tracking-wider text-[#796D64]">
                  Your offer
                </p>

                <h2 className="mt-2 font-serif text-2xl text-[#352720]">
                  Make the most of your next read.
                </h2>

                <p className="mt-3 text-sm leading-6 text-[#796D64]">
                  {eligibleProducts.length > 0
                    ? "Explore the books included in this offer and find your next read."
                    : deal.scope === "cart"
                      ? "This offer applies to your cart. Browse the collection to get started."
                      : "Check back soon for eligible books."}
                </p>
              </div>

              <div className="mt-8 border-t border-[#E2D5C8] pt-5">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-[#796D64]">Offer type</span>
                  <span className="font-semibold capitalize text-[#352720]">
                    {deal.scope === "cart" ? "Cart-wide" : "Selected books"}
                  </span>
                </div>

                <div className="mt-3 flex items-center justify-between text-sm">
                  <span className="text-[#796D64]">Eligible books</span>
                  <span className="font-semibold text-[#352720]">
                    {eligibleProducts.length || "All applicable"}
                  </span>
                </div>

                <Link
                  href={
                    eligibleProducts.length > 0 ? "#eligible-books" : "/books"
                  }
                  className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-[#76202B] px-5 py-3.5 text-sm font-bold text-white transition hover:bg-[#5E1822]"
                >
                  {eligibleProducts.length > 0
                    ? "Explore eligible books"
                    : "Browse books"}
                  <ArrowRight className="size-4" />
                </Link>
              </div>
            </aside>
          </div>
        </section>

        {/* Eligible books */}
        {eligibleProducts.length > 0 && (
          <section id="eligible-books" className="scroll-mt-8 py-12">
            <div className="mb-7 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#76202B]">
                  Shop the offer
                </p>
                <h2 className="mt-2 font-serif text-3xl text-[#352720] sm:text-4xl">
                  Books included in this deal
                </h2>
                <p className="mt-2 text-sm text-[#796D64]">
                  Explore the collection and find something worth reading.
                </p>
              </div>

              <span className="text-sm font-medium text-[#796D64]">
                {eligibleProducts.length} books
              </span>
            </div>

            <div className="grid grid-cols-1 gap-4 min-[420px]:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
              {eligibleProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </section>
        )}

        {deal.scope === "cart" && eligibleProducts.length === 0 && (
          <section className="mt-10 rounded-[28px] border border-[#E7DCD0] bg-white px-6 py-12 text-center">
            <div className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-[#F3EAE1] text-[#76202B]">
              <BookOpen className="size-6" />
            </div>
            <h2 className="mt-5 font-serif text-2xl text-[#352720]">
              An offer for your entire cart.
            </h2>
            <p className="mx-auto mt-2 max-w-lg text-sm leading-6 text-[#796D64]">
              This deal applies at cart level. Browse the collection and add
              books to see whether your order qualifies.
            </p>
            <Link
              href={`/books?deal=${deal.id}`}
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#76202B] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#5E1822]"
            >
              Browse all books
              <ArrowRight className="size-4" />
            </Link>
          </section>
        )}
      </div>
    </main>
  );
}

"use client";

import { ArrowRight, BadgePercent, Flame } from "lucide-react";

import DealCard from "@/components/storefront/DealCard";
import Link from "next/link";
import { getStoreDeals } from "@/lib/storefront";
import { useQuery } from "@tanstack/react-query";

export default function DealsPage() {
  const query = useQuery({
    queryKey: ["STORE_DEALS"],
    queryFn: getStoreDeals,
    staleTime: 30_000,
  });

  return (
    <main className="min-h-screen bg-[#FAF7F2]">
      <div className="mx-auto max-w-[1500px] px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
        <section className="mb-10 flex flex-col justify-between gap-6 border-b border-[#E7DCD0] pb-9 sm:flex-row sm:items-end">
          <div className="max-w-2xl">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-[#F0E3D9] px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-[#76202B]">
              <Flame className="size-3.5" />
              Special offers
            </div>

            <h1 className="font-serif text-4xl leading-tight text-[#352720] sm:text-5xl lg:text-6xl">
              A little more
              <br className="hidden sm:block" /> for your money.
            </h1>

            <p className="mt-4 max-w-xl text-sm leading-7 text-[#796D64] sm:text-base">
              {
                "Discover current offers across the Next Chapter collection. Find something you love, and enjoy a better deal while you're at it."
              }
            </p>
          </div>

          <Link
            href="/books"
            className="inline-flex w-fit items-center gap-2 text-sm font-bold text-[#76202B] transition hover:gap-3"
          >
            Browse all books
            <ArrowRight className="size-4" />
          </Link>
        </section>

        <section>
          <div className="mb-6 flex items-center justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#76202B]">
                The current collection
              </p>
              <h2 className="mt-1 font-serif text-2xl text-[#352720] sm:text-3xl">
                Offers worth exploring
              </h2>
            </div>

            {query.data?.length ? (
              <span className="text-sm text-[#796D64]">
                {query.data.length}{" "}
                {query.data.length === 1 ? "offer" : "offers"}
              </span>
            ) : null}
          </div>

          {query.isLoading ? (
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 6 }).map((_, index) => (
                <div
                  key={index}
                  className="h-64 animate-pulse rounded-[24px] bg-[#EDE5DB]"
                />
              ))}
            </div>
          ) : query.isError ? (
            <div className="rounded-[24px] border border-[#E7DCD0] bg-white p-10 text-center">
              <p className="font-serif text-2xl text-[#352720]">
                Offers are taking a break.
              </p>
              <p className="mt-2 text-sm text-[#796D64]">
                ${"We couldn't load the current deals. Please try again."}
              </p>
              <button
                onClick={() => query.refetch()}
                className="mt-5 rounded-full bg-[#76202B] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#5E1822]"
              >
                Try again
              </button>
            </div>
          ) : query.data?.length ? (
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {query.data.map((deal) => (
                <DealCard key={deal.id} deal={deal} />
              ))}
            </div>
          ) : (
            <div className="rounded-[24px] border border-[#E7DCD0] bg-white px-6 py-16 text-center">
              <div className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-[#F3EAE1] text-[#76202B]">
                <BadgePercent className="size-6" />
              </div>
              <h3 className="mt-5 font-serif text-2xl text-[#352720]">
                No special offers right now.
              </h3>
              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#796D64]">
                Check back soon for new offers, bundles and discounts.
              </p>
              <Link
                href="/books"
                className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#76202B] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#5E1822]"
              >
                Explore books
                <ArrowRight className="size-4" />
              </Link>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}

"use client";

import { ArrowRight, BookOpen } from "lucide-react";

import CategoryCard from "@/components/storefront/CategoryCard";
import Link from "next/link";
import { getStoreCategories } from "@/lib/storefront";
import { useQuery } from "@tanstack/react-query";

export default function CategoriesPage() {
  const query = useQuery({
    queryKey: ["STORE_CATEGORIES"],
    queryFn: getStoreCategories,
    staleTime: 60_000,
  });

  return (
    <main className="min-h-screen bg-[#FAF7F2]">
      <div className="mx-auto max-w-[1500px] px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
        <section className="relative mb-10 overflow-hidden rounded-[32px] bg-[#352720] px-6 py-10 text-white sm:px-10 sm:py-14">
          <div className="pointer-events-none absolute -right-16 -top-24 size-80 rounded-full border border-white/10" />
          <div className="pointer-events-none absolute -right-4 -top-12 size-56 rounded-full border border-white/10" />

          <div className="relative max-w-2xl">
            <p className="mb-4 text-xs font-bold uppercase tracking-[0.2em] text-[#E6B8A5]">
              Find your next chapter
            </p>

            <h1 className="font-serif text-4xl font-medium leading-tight sm:text-5xl lg:text-6xl">
              Stories for
              <br />
              every interest.
            </h1>

            <p className="mt-5 max-w-xl text-sm leading-7 text-white/70 sm:text-base">
              Explore our collection by category. From timeless classics to
              fresh perspectives, there is always something worth discovering.
            </p>

            <Link
              href="/books"
              className="mt-7 inline-flex items-center gap-2 rounded-full bg-[#FAF7F2] px-5 py-3 text-sm font-bold text-[#352720] transition hover:bg-white"
            >
              Explore all books
              <ArrowRight className="size-4" />
            </Link>
          </div>
        </section>

        <section>
          <div className="mb-7 flex items-end justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#76202B]">
                Browse the collection
              </p>
              <h2 className="mt-2 font-serif text-3xl text-[#352720] sm:text-4xl">
                Explore categories
              </h2>
              <p className="mt-2 max-w-xl text-sm leading-6 text-[#796D64]">
                Choose a subject and discover books selected for curious minds.
              </p>
            </div>

            <span className="hidden items-center gap-2 text-sm font-medium text-[#796D64] sm:inline-flex">
              <BookOpen className="size-4" />
              Our collection
            </span>
          </div>

          {query.isLoading ? (
            <div className="grid grid-cols-1 gap-4 min-[430px]:grid-cols-2 md:grid-cols-3 xl:grid-cols-4">
              {Array.from({ length: 8 }).map((_, index) => (
                <div
                  key={index}
                  className="h-48 animate-pulse rounded-[24px] bg-[#EDE5DB]"
                />
              ))}
            </div>
          ) : query.isError ? (
            <div className="rounded-[24px] border border-[#E7DCD0] bg-white p-10 text-center">
              <p className="font-serif text-2xl text-[#352720]">
                Something went wrong.
              </p>
              <p className="mt-2 text-sm text-[#796D64]">
                {" We couldn't load the categories. Please try again."}
              </p>
              <button
                onClick={() => query.refetch()}
                className="mt-5 rounded-full bg-[#76202B] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#5E1822]"
              >
                Try again
              </button>
            </div>
          ) : query.data?.length ? (
            <div className="grid grid-cols-1 gap-4 min-[430px]:grid-cols-2 md:grid-cols-3 xl:grid-cols-4">
              {query.data.map((category) => (
                <CategoryCard key={category.id} category={category} />
              ))}
            </div>
          ) : (
            <div className="rounded-[24px] border border-[#E7DCD0] bg-white px-6 py-14 text-center">
              <BookOpen className="mx-auto size-8 text-[#A58D7B]" />
              <h3 className="mt-4 font-serif text-2xl text-[#352720]">
                A new collection is coming.
              </h3>
              <p className="mt-2 text-sm text-[#796D64]">
                There are no public categories available just yet.
              </p>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}

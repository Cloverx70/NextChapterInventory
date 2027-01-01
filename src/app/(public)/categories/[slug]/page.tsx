"use client";

import { ArrowLeft, ArrowRight, BookOpen } from "lucide-react";
import { getStoreCategory, getStoreProducts } from "@/lib/storefront";
import { useInfiniteQuery, useQuery } from "@tanstack/react-query";

import { Button } from "@/components/ui/button";
import Link from "next/link";
import ProductCard from "@/components/storefront/ProductCard";
import { useMemo } from "react";
import { useParams } from "next/navigation";

export default function CategoryDetailPage() {
  const params = useParams<{ slug: string }>();

  const categoryQuery = useQuery({
    queryKey: ["STORE_CATEGORY", params.slug],
    queryFn: () => getStoreCategory(params.slug),
    enabled: Boolean(params.slug),
  });

  const booksQuery = useInfiniteQuery({
    queryKey: ["STORE_PRODUCTS", "category", params.slug],
    initialPageParam: 1,
    enabled: Boolean(params.slug),
    queryFn: ({ pageParam }) =>
      getStoreProducts({
        category: params.slug,
        page: pageParam,
        limit: 20,
      }),
    getNextPageParam: (lastPage) =>
      lastPage.hasMore ? lastPage.page + 1 : undefined,
  });

  const products = useMemo(
    () => booksQuery.data?.pages.flatMap((page) => page.products) ?? [],
    [booksQuery.data],
  );

  const total = booksQuery.data?.pages[0]?.total ?? 0;
  const categoryName = categoryQuery.data?.name ?? "Category";

  return (
    <main className="min-h-screen bg-[#FAF7F2]">
      <div className="mx-auto max-w-[1500px] px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
        <Link
          href="/categories"
          className="mb-8 inline-flex items-center gap-2 text-sm font-semibold text-[#796D64] transition hover:text-[#76202B]"
        >
          <ArrowLeft className="size-4" />
          All categories
        </Link>

        <section className="relative mb-10 overflow-hidden rounded-[32px] bg-[#EADCCB] px-6 py-9 sm:px-10 sm:py-12">
          <div className="pointer-events-none absolute -right-12 -top-16 size-64 rounded-full border border-[#352720]/10" />
          <div className="pointer-events-none absolute right-10 top-10 size-36 rounded-full border border-[#352720]/10" />

          <div className="relative max-w-3xl">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#76202B]">
              Explore the collection
            </p>

            {categoryQuery.isLoading ? (
              <div className="mt-4 h-12 w-64 animate-pulse rounded-lg bg-white/40" />
            ) : (
              <h1 className="mt-3 font-serif text-4xl leading-tight text-[#352720] sm:text-5xl lg:text-6xl">
                {categoryName}
              </h1>
            )}

            <p className="mt-4 max-w-xl text-sm leading-7 text-[#796D64] sm:text-base">
              Discover books from this collection and find your next great read.
            </p>

            {!booksQuery.isLoading && !booksQuery.isError && (
              <div className="mt-6 inline-flex items-center gap-2 rounded-full border border-[#352720]/10 bg-white/50 px-4 py-2 text-sm font-semibold text-[#352720]">
                <BookOpen className="size-4 text-[#76202B]" />
                {total} {total === 1 ? "book" : "books"} available
              </div>
            )}
          </div>
        </section>

        <section>
          <div className="mb-6 flex items-end justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#76202B]">
                Curated reading
              </p>
              <h2 className="mt-2 font-serif text-3xl text-[#352720] sm:text-4xl">
                Books in this category
              </h2>
            </div>

            {!booksQuery.isLoading && !booksQuery.isError && (
              <span className="hidden text-sm text-[#796D64] sm:block">
                Showing {products.length} of {total}
              </span>
            )}
          </div>

          {booksQuery.isLoading ? (
            <div className="grid grid-cols-1 gap-4 min-[420px]:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
              {Array.from({ length: 10 }).map((_, index) => (
                <div
                  key={index}
                  className="aspect-[4/6] animate-pulse rounded-[24px] bg-[#EDE5DB]"
                />
              ))}
            </div>
          ) : booksQuery.isError ? (
            <div className="rounded-[24px] border border-[#E7DCD0] bg-white p-10 text-center">
              <p className="font-serif text-2xl text-[#352720]">
                {"  We couldn't load these books."}
              </p>
              <p className="mt-2 text-sm text-[#796D64]">
                Please try again in a moment.
              </p>
              <button
                onClick={() => booksQuery.refetch()}
                className="mt-5 rounded-full bg-[#76202B] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#5E1822]"
              >
                Try again
              </button>
            </div>
          ) : products.length ? (
            <>
              <div className="grid grid-cols-1 gap-4 min-[420px]:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
                {products.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>

              {booksQuery.hasNextPage && (
                <div className="mt-10 flex justify-center">
                  <Button
                    variant="outline"
                    className="h-12 rounded-full border-[#DCCFC1] bg-white px-7 text-[#352720] hover:bg-[#F2EAE1]"
                    disabled={booksQuery.isFetchingNextPage}
                    onClick={() => booksQuery.fetchNextPage()}
                  >
                    {booksQuery.isFetchingNextPage ? (
                      "Loading books..."
                    ) : (
                      <>
                        Load more books
                        <ArrowRight className="ml-2 size-4" />
                      </>
                    )}
                  </Button>
                </div>
              )}
            </>
          ) : (
            <div className="rounded-[24px] border border-[#E7DCD0] bg-white px-6 py-14 text-center">
              <BookOpen className="mx-auto size-8 text-[#A58D7B]" />
              <h3 className="mt-4 font-serif text-2xl text-[#352720]">
                Nothing on the shelves yet.
              </h3>
              <p className="mt-2 text-sm text-[#796D64]">
                There are currently no public books assigned to this category.
              </p>
              <Link
                href="/books"
                className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#76202B] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#5E1822]"
              >
                Browse all books
                <ArrowRight className="size-4" />
              </Link>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}

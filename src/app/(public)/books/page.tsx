"use client";

import {
  ArrowRight,
  BookOpen,
  ChevronDown,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { Suspense, useEffect, useMemo, useState } from "react";
import { getStoreCategories, getStoreProducts } from "@/lib/storefront";
import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { useRouter, useSearchParams } from "next/navigation";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import ProductCard from "@/components/storefront/ProductCard";
import { useDebounce } from "@/lib/utils";

export default function BooksPage() {
  return (
    <Suspense fallback={<ProductGridSkeleton />}>
      <BooksPageContent />
    </Suspense>
  );
}

function BooksPageContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const [query, setQuery] = useState(searchParams.get("q") ?? "");
  const [category, setCategory] = useState(searchParams.get("category") ?? "");
  const deal = searchParams.get("deal") ?? "";

  const debouncedQuery = useDebounce(query, 300);

  useEffect(() => {
    setQuery(searchParams.get("q") ?? "");
    setCategory(searchParams.get("category") ?? "");
  }, [searchParams]);

  useEffect(() => {
    const params = new URLSearchParams(searchParams.toString());

    if (debouncedQuery.trim()) {
      params.set("q", debouncedQuery.trim());
    } else {
      params.delete("q");
    }

    if (category) {
      params.set("category", category);
    } else {
      params.delete("category");
    }

    const next = params.toString();
    const current = searchParams.toString();

    if (next !== current) {
      router.replace(next ? `/books?${next}` : "/books", {
        scroll: false,
      });
    }
  }, [debouncedQuery, category, deal, router, searchParams]);

  const categoriesQuery = useQuery({
    queryKey: ["STORE_CATEGORIES"],
    queryFn: getStoreCategories,
    staleTime: 60_000,
  });

  const booksQuery = useInfiniteQuery({
    queryKey: ["STORE_PRODUCTS", debouncedQuery.trim(), category, deal],
    initialPageParam: 1,
    queryFn: ({ pageParam }) =>
      getStoreProducts({
        q: debouncedQuery.trim(),
        category: category || undefined,
        deal: deal || undefined,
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
  const hasFilters = Boolean(query || category || deal);

  function clearFilters() {
    setQuery("");
    setCategory("");
    router.replace("/books");
  }

  return (
    <main className="min-h-screen bg-[#FAF7F2] text-[#352720]">
      <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:px-10">
        <section className="relative mb-9 overflow-hidden rounded-[28px] bg-[#76202B] px-6 py-10 text-white sm:px-10 sm:py-14">
          <div className="absolute -right-20 -top-32 size-80 rounded-full border border-white/10" />
          <div className="absolute -right-4 -top-20 size-60 rounded-full border border-white/10" />

          <div className="relative max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#EBCBAF]">
              The collection
            </p>
            <h1 className="mt-4 font-serif text-4xl leading-tight sm:text-6xl">
              Stories for every
              <br />
              <span className="italic text-[#EBCBAF]">chapter of life.</span>
            </h1>
            <p className="mt-4 max-w-lg text-sm leading-6 text-white/65 sm:text-base">
              Explore our collection and discover your next favorite read.
            </p>
          </div>
        </section>

        <section className="mb-8">
          <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.17em] text-[#8A2735]">
                Find your next read
              </p>
              <h2 className="mt-2 font-serif text-3xl sm:text-4xl">
                Browse all books
              </h2>
              <p className="mt-2 text-sm text-[#8B7A6D]">
                {booksQuery.isLoading
                  ? "Finding your next read..."
                  : `${total} ${total === 1 ? "book" : "books"} in our collection`}
                {deal ? " · Special offer collection" : ""}
              </p>
            </div>

            <div className="flex w-full flex-col gap-2 sm:flex-row lg:max-w-[650px]">
              <div className="relative min-w-0 flex-1">
                <Search className="absolute left-4 top-1/2 size-4 -translate-y-1/2 text-[#9B897B]" />
                <Input
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Search books or SKU..."
                  className="h-12 rounded-xl border-[#E8DDD1] bg-white pl-11 text-sm shadow-sm focus-visible:ring-[#8A2735]/20"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery("")}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#9B897B] hover:text-[#76202B]"
                  >
                    <X className="size-4" />
                  </button>
                )}
              </div>

              <div className="relative sm:w-[220px]">
                <SlidersHorizontal className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-[#9B897B]" />
                <select
                  value={category}
                  onChange={(event) => setCategory(event.target.value)}
                  className="h-12 w-full appearance-none rounded-xl border border-[#E8DDD1] bg-white pl-11 pr-10 text-sm text-[#49382F] outline-none transition focus:border-[#8A2735] focus:ring-2 focus:ring-[#8A2735]/10"
                >
                  <option value="">All categories</option>
                  {(categoriesQuery.data ?? []).map((item) => (
                    <option key={item.id} value={item.slug}>
                      {item.name}
                    </option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute right-4 top-1/2 size-4 -translate-y-1/2 text-[#9B897B]" />
              </div>
            </div>
          </div>

          {hasFilters && (
            <div className="mt-5 flex flex-wrap items-center gap-2">
              {query && (
                <span className="inline-flex items-center gap-2 rounded-full border border-[#E8DDD1] bg-white px-3 py-1.5 text-xs text-[#6C5144]">
                  Search: {query}
                  <button onClick={() => setQuery("")}>
                    <X className="size-3" />
                  </button>
                </span>
              )}

              {category && (
                <span className="inline-flex items-center gap-2 rounded-full border border-[#E8DDD1] bg-white px-3 py-1.5 text-xs text-[#6C5144]">
                  {categoriesQuery.data?.find((item) => item.slug === category)
                    ?.name ?? category}
                  <button onClick={() => setCategory("")}>
                    <X className="size-3" />
                  </button>
                </span>
              )}

              <button
                type="button"
                onClick={clearFilters}
                className="text-xs font-semibold text-[#8A2735] hover:underline"
              >
                Clear filters
              </button>
            </div>
          )}
        </section>

        {booksQuery.isLoading ? (
          <ProductGridSkeleton />
        ) : booksQuery.isError ? (
          <div className="rounded-2xl border border-red-200 bg-red-50 p-8 text-center text-sm text-red-700">
            {" We couldn't load the books. Please try again."}
            <Button
              variant="outline"
              className="mx-auto mt-4"
              onClick={() => booksQuery.refetch()}
            >
              Try again
            </Button>
          </div>
        ) : products.length === 0 ? (
          <div className="flex min-h-[380px] flex-col items-center justify-center rounded-[28px] border border-[#E8DDD1] bg-white px-6 text-center">
            <div className="flex size-16 items-center justify-center rounded-2xl bg-[#F5EBDD] text-[#8A2735]">
              <BookOpen className="size-7" />
            </div>
            <h2 className="mt-5 font-serif text-2xl">No books found</h2>
            <p className="mt-2 max-w-sm text-sm leading-6 text-[#8B7A6D]">
              {
                "  We couldn't find anything matching your search. Try another title or browse all our books."
              }
            </p>
            <Button
              onClick={clearFilters}
              className="mt-6 rounded-xl bg-[#76202B] text-white hover:bg-[#5F1721]"
            >
              Explore all books
              <ArrowRight className="ml-2 size-4" />
            </Button>
          </div>
        ) : (
          <>
            <div className="mb-5 flex items-center justify-between border-b border-[#E8DDD1] pb-3">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#8B7A6D]">
                Showing {products.length} of {total}
              </span>
              <span className="flex items-center gap-1.5 text-xs text-[#8B7A6D]">
                <BookOpen className="size-3.5" />
                Our collection
              </span>
            </div>

            <div className="grid grid-cols-1 gap-4 min-[420px]:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>

            {booksQuery.hasNextPage && (
              <div className="mt-12 flex justify-center">
                <Button
                  type="button"
                  variant="outline"
                  disabled={booksQuery.isFetchingNextPage}
                  onClick={() => booksQuery.fetchNextPage()}
                  className="h-12 rounded-xl border-[#E4D7CA] bg-white px-8 text-[#76202B] hover:bg-[#F5EBDD]"
                >
                  {booksQuery.isFetchingNextPage
                    ? "Loading books..."
                    : "Load more books"}
                  <ArrowRight className="ml-2 size-4" />
                </Button>
              </div>
            )}
          </>
        )}
      </div>
    </main>
  );
}

function ProductGridSkeleton() {
  return (
    <div className="mx-auto max-w-[1440px] px-4 py-10 sm:px-6 lg:px-10">
      <div className="mb-8 h-52 animate-pulse rounded-[28px] bg-[#E9DED2]" />
      <div className="mb-8 h-16 animate-pulse rounded-xl bg-[#E9DED2]" />
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
        {Array.from({ length: 10 }).map((_, index) => (
          <div
            key={index}
            className="aspect-[4/6] animate-pulse rounded-2xl bg-[#EEE5DC]"
          />
        ))}
      </div>
    </div>
  );
}

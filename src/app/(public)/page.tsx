"use client";

import {
  ArrowRight,
  BookOpen,
  Check,
  ChevronRight,
  Flame,
  Search,
  Sparkles,
} from "lucide-react";
import { FormEvent, ReactNode, useState } from "react";

import { Button } from "@/components/ui/button";
import CategoryCard from "@/components/storefront/CategoryCard";
import DealCard from "@/components/storefront/DealCard";
import { Input } from "@/components/ui/input";
import Link from "next/link";
import ProductCard from "@/components/storefront/ProductCard";
import { getStoreHome } from "@/lib/storefront";
import { useQuery } from "@tanstack/react-query";
import { useRouter } from "next/navigation";

export default function StoreHomePage() {
  const router = useRouter();
  const [query, setQuery] = useState("");

  const { data, isLoading, isError } = useQuery({
    queryKey: ["STORE_HOME"],
    queryFn: getStoreHome,
    staleTime: 30_000,
  });

  function submitSearch(event: FormEvent) {
    event.preventDefault();
    const value = query.trim();
    router.push(value ? `/books?q=${encodeURIComponent(value)}` : "/books");
  }

  return (
    <main className="min-h-screen bg-[#FAF7F2] text-[#30251F]">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
        <section className="relative overflow-hidden py-8 sm:py-12 lg:py-16">
          <div className="absolute -right-24 -top-20 size-[420px] rounded-full bg-[#EBDCCB]/40 blur-3xl" />
          <div className="absolute -bottom-24 left-1/3 size-[300px] rounded-full bg-[#F0E5D7]/60 blur-3xl" />

          <div className="relative grid gap-10 lg:grid-cols-[1.2fr_0.8fr] lg:items-center">
            <div className="max-w-3xl">
              <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-[#E8D9C9] bg-white/70 px-4 py-2 text-xs font-semibold tracking-wide text-[#7A1F2B]">
                <Sparkles className="size-3.5" />
                YOUR NEXT FAVORITE BOOK IS HERE
              </div>

              <h1 className="max-w-3xl font-serif text-[clamp(3.2rem,7vw,6.5rem)] leading-[0.98] tracking-[-0.055em] text-[#352720]">
                Every book
                <br />
                opens a <span className="italic text-[#8A2735]">new</span>
                <br />
                chapter.
              </h1>

              <p className="mt-7 max-w-lg text-base leading-7 text-[#786A60] sm:text-lg">
                Stories worth getting lost in. Ideas worth discovering. Find
                your next read in our carefully selected collection.
              </p>

              <form
                onSubmit={submitSearch}
                className="mt-9 flex max-w-[560px] flex-col gap-2 rounded-2xl border border-[#E8DDD1] bg-white p-2 shadow-[0_12px_40px_rgba(65,42,29,0.07)] sm:flex-row"
              >
                <div className="relative flex min-w-0 flex-1 items-center">
                  <Search className="absolute left-4 size-5 text-[#9B897B]" />
                  <Input
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder="Search titles, authors, or subjects..."
                    className="h-12 border-0 bg-transparent pl-12 text-sm shadow-none focus-visible:ring-0"
                  />
                </div>
                <Button
                  type="submit"
                  className="h-12 rounded-xl bg-[#7A1F2B] px-7 text-sm font-semibold text-white hover:bg-[#5F1721]"
                >
                  Find a book
                  <ArrowRight className="ml-2 size-4" />
                </Button>
              </form>

              <div className="mt-7 flex flex-wrap items-center gap-x-7 gap-y-3 text-xs font-medium text-[#806F62]">
                <span className="flex items-center gap-2">
                  <Check className="size-4 text-[#8A2735]" />
                  Carefully selected books
                </span>
                <span className="flex items-center gap-2">
                  <Check className="size-4 text-[#8A2735]" />
                  Exclusive offers
                </span>
                <span className="flex items-center gap-2">
                  <Check className="size-4 text-[#8A2735]" />
                  Easy WhatsApp ordering
                </span>
              </div>
            </div>

            <div className="relative mx-auto w-full max-w-[470px] lg:ml-auto">
              <div className="absolute -right-5 top-10 h-[80%] w-[85%] rounded-[32px] bg-[#E8D8C6]" />

              <div className="relative overflow-hidden rounded-[30px] bg-[#76202B] p-7 text-white shadow-[0_25px_70px_rgba(72,27,31,0.2)] sm:p-9">
                <div className="absolute -right-16 -top-20 size-64 rounded-full border border-white/10" />
                <div className="absolute -right-5 -top-9 size-44 rounded-full border border-white/10" />

                <div className="relative">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold uppercase tracking-[0.2em] text-white/65">
                      The reading room
                    </span>
                    <BookOpen className="size-5 text-[#EBCBAF]" />
                  </div>

                  <div className="mt-16">
                    <p className="font-serif text-4xl leading-tight sm:text-5xl">
                      A little
                      <br />
                      escape, a
                      <br />
                      <span className="italic text-[#EBCBAF]">
                        lot of magic.
                      </span>
                    </p>

                    <p className="mt-5 max-w-[280px] text-sm leading-6 text-white/65">
                      {
                        "  From timeless classics to stories you haven't discovered yet."
                      }
                    </p>

                    <Link
                      href="/books"
                      className="mt-9 inline-flex items-center gap-3 rounded-full bg-[#F5EBDD] px-5 py-3 text-sm font-bold text-[#76202B] transition hover:bg-white"
                    >
                      Explore the collection
                      <ArrowRight className="size-4" />
                    </Link>
                  </div>

                  <div className="mt-14 flex items-end justify-between border-t border-white/15 pt-5">
                    <span className="text-xs tracking-wide text-white/55">
                      NEXT CHAPTER BOOKSTORE
                    </span>
                    <span className="font-serif text-2xl italic text-[#EBCBAF]">
                      Read. Discover. Repeat.
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <div className="border-y border-[#E9DED2] py-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="font-serif text-xl text-[#3A2B23]">
                Something for every reader.
              </p>
              <p className="mt-1 text-xs text-[#8B7A6D]">
                Find your next favorite among our collections.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              <QuickLink href="/books" label="All books" />
              <QuickLink href="/categories" label="Categories" />
              <QuickLink href="/deals" label="Special offers" />
            </div>
          </div>
        </div>

        {isLoading ? (
          <HomeSkeleton />
        ) : isError || !data ? (
          <div className="my-12 rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-700">
            The storefront could not be loaded. Please refresh and try again.
          </div>
        ) : (
          <>
            <HomeSection
              eyebrow="Find your interest"
              title="Explore our shelves"
              description="A world of stories, organized around what you love."
              href="/categories"
            >
              <div className="grid grid-cols-1 gap-4 min-[430px]:grid-cols-2 md:grid-cols-3 xl:grid-cols-5">
                {data.categories.slice(0, 5).map((category) => (
                  <CategoryCard key={category.id} category={category} />
                ))}
              </div>
            </HomeSection>

            {data.deals.length > 0 && (
              <section className="my-8 overflow-hidden rounded-[28px] bg-[#F0E5D8] p-5 sm:p-8 lg:p-10">
                <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                  <div>
                    <div className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-[#8A2735]">
                      <Flame className="size-4" />A little something extra
                    </div>
                    <h2 className="font-serif text-3xl tracking-tight text-[#352720] sm:text-4xl">
                      Good books. Better deals.
                    </h2>
                    <p className="mt-2 text-sm text-[#786A60]">
                      Make room on your shelf without stretching your budget.
                    </p>
                  </div>

                  <Link
                    href="/deals"
                    className="inline-flex items-center gap-2 text-sm font-bold text-[#7A1F2B] transition hover:gap-3"
                  >
                    See all offers
                    <ArrowRight className="size-4" />
                  </Link>
                </div>

                <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                  {data.deals.slice(0, 3).map((deal) => (
                    <DealCard
                      key={deal.id}
                      deal={deal}
                      products={data.latestBooks}
                    />
                  ))}
                </div>
              </section>
            )}

            <HomeSection
              eyebrow="Recently added"
              title="Fresh on the shelves"
              description="New discoveries waiting to be part of your story."
              href="/books"
            >
              <div className="grid grid-cols-1 gap-4 min-[420px]:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
                {data.latestBooks.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            </HomeSection>

            <section className="mb-12 overflow-hidden rounded-[28px] bg-[#352720] px-6 py-10 text-center text-white sm:px-12 sm:py-14">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#D9B99C]">
                Your next chapter starts here
              </p>
              <h2 className="mx-auto mt-4 max-w-xl font-serif text-3xl leading-tight sm:text-5xl">
                There is always another story worth discovering.
              </h2>
              <p className="mx-auto mt-4 max-w-md text-sm leading-6 text-white/60">
                Take a look through the collection and find something that
                speaks to you.
              </p>
              <Link
                href="/books"
                className="mt-8 inline-flex items-center gap-2 rounded-full bg-[#F5EBDD] px-7 py-3.5 text-sm font-bold text-[#7A1F2B] transition hover:bg-white"
              >
                Browse all books
                <ArrowRight className="size-4" />
              </Link>
            </section>
          </>
        )}
      </div>
    </main>
  );
}

function HomeSection({
  eyebrow,
  title,
  description,
  href,
  children,
}: {
  eyebrow: string;
  title: string;
  description: string;
  href: string;
  children: ReactNode;
}) {
  return (
    <section className="py-10 sm:py-14">
      <div className="mb-7 flex items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.17em] text-[#8A2735]">
            {eyebrow}
          </p>
          <h2 className="mt-2 font-serif text-3xl tracking-tight text-[#352720] sm:text-4xl">
            {title}
          </h2>
          <p className="mt-2 text-sm text-[#8B7A6D]">{description}</p>
        </div>

        <Link
          href={href}
          className="hidden shrink-0 items-center gap-2 rounded-full border border-[#E4D7CA] bg-white px-4 py-2.5 text-xs font-bold text-[#7A1F2B] transition hover:border-[#7A1F2B] sm:inline-flex"
        >
          View all
          <ChevronRight className="size-4" />
        </Link>
      </div>

      {children}
    </section>
  );
}

function QuickLink({ href, label }: { href: string; label: string }) {
  return (
    <Link
      href={href}
      className="rounded-full border border-[#E5D8CB] bg-white/70 px-4 py-2 text-xs font-semibold text-[#6C5144] transition hover:border-[#8A2735] hover:text-[#8A2735]"
    >
      {label}
    </Link>
  );
}

function HomeSkeleton() {
  return (
    <div className="space-y-14 py-12">
      {[1, 2, 3].map((section) => (
        <div key={section}>
          <div className="mb-3 h-3 w-28 animate-pulse rounded bg-[#E9DED2]" />
          <div className="mb-6 h-9 w-56 animate-pulse rounded-lg bg-[#E9DED2]" />
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4 xl:grid-cols-5">
            {[1, 2, 3, 4, 5].map((card) => (
              <div
                key={card}
                className="h-64 animate-pulse rounded-2xl bg-[#EEE5DC]"
              />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

import { ArrowRight, BookOpen } from 'lucide-react';
import Link from 'next/link';
import type { StoreCategory } from '@/types/storefront';

export default function CategoryCard({ category }: { category: StoreCategory }) {
  return (
    <Link
      href={`/categories/${category.slug}`}
      className="group flex min-h-[150px] flex-col justify-between rounded-2xl border border-border/70 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
    >
      <div className="flex size-11 items-center justify-center rounded-xl bg-soft-bg text-accent-burgundy">
        <BookOpen className="size-5" />
      </div>

      <div className="mt-7">
        <div className="flex items-end justify-between gap-3">
          <div className="min-w-0">
            <h3 className="truncate font-semibold text-primary-text">
              {category.name}
            </h3>
            <p className="mt-1 text-xs text-secondary-text">
              {category.productCount} {category.productCount === 1 ? 'book' : 'books'}
            </p>
          </div>
          <ArrowRight className="size-4 shrink-0 text-secondary-text transition group-hover:translate-x-1" />
        </div>
      </div>
    </Link>
  );
}

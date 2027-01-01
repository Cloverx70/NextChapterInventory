'use client';

import { ShoppingBag } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';

import { Button } from '@/components/ui/button';
import { NoImageAddress } from '@/lib/constants';
import { useStoreCart } from '@/stores/store-cart';
import type { StoreProduct } from '@/types/storefront';
import { formatStoreMoney } from './storefront-utils';

export default function ProductCard({ product }: { product: StoreProduct }) {
  const add = useStoreCart((state) => state.add);
  const unavailable = product.availability === 'out-of-stock';

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-border/70 bg-white shadow-sm transition duration-200 hover:-translate-y-0.5 hover:shadow-md">
      <Link href={`/books/${product.id}`} className="block">
        <div className="relative aspect-[4/5] overflow-hidden bg-soft-bg">
          <Image
            src={product.ImageURL || NoImageAddress}
            alt={product.title}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw"
            className="object-cover transition duration-300 group-hover:scale-[1.02]"
          />

          {product.availability === 'low-stock' && (
            <span className="absolute left-2 top-2 rounded-full bg-amber-50 px-2 py-1 text-[10px] font-bold uppercase tracking-wide text-amber-700 shadow-sm">
              Only {product.stock} left
            </span>
          )}

          {unavailable && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/35">
              <span className="rounded-full bg-white px-3 py-1.5 text-xs font-bold text-primary-text">
                Out of stock
              </span>
            </div>
          )}
        </div>
      </Link>

      <div className="flex flex-1 flex-col p-3 sm:p-4">
        <div className="min-h-[42px]">
          <Link href={`/books/${product.id}`}>
            <h3 className="line-clamp-2 text-sm font-semibold leading-5 text-primary-text sm:text-base">
              {product.title}
            </h3>
          </Link>
          <p className="mt-1 truncate text-xs text-secondary-text">
            {product.category?.name ?? 'Books'}
          </p>
        </div>

        <div className="mt-auto flex items-end justify-between gap-2 pt-4">
          <span className="text-base font-bold text-accent-burgundy sm:text-lg">
            {formatStoreMoney(product.currency, product.price)}
          </span>

          <Button
            type="button"
            size="sm"
            disabled={unavailable}
            onClick={() => add(product, 1)}
            className="rounded-xl bg-accent-burgundy px-3 text-white hover:bg-accent-burgundy/90"
          >
            <ShoppingBag className="size-3.5" />
            <span className="hidden sm:inline">Add</span>
          </Button>
        </div>
      </div>
    </article>
  );
}

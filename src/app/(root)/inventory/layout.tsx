"use client";

import { BadgePercent, Boxes, FolderTree } from "lucide-react";

import Link from "next/link";
import { usePathname } from "next/navigation";

const tabs = [
  { href: "/inventory/p", label: "Products", icon: Boxes },
  { href: "/inventory/c", label: "Categories", icon: FolderTree },
  { href: "/inventory/d", label: "Deals", icon: BadgePercent },
];

export default function InventoryLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  return (
    <div className="flex min-h-0 w-full flex-1 flex-col gap-4 p-4 sm:p-5 lg:p-6">
      <div className="shrink-0 rounded-2xl border border-border/70 bg-white p-4 shadow-sm sm:p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary/70">
              Operations
            </p>
            <h1 className="mt-1 text-2xl font-semibold text-primary-text sm:text-3xl">
              Inventory
            </h1>
            <p className="mt-1 max-w-2xl text-sm text-secondary-text">
              Products own stock, pricing and category assignment. Deals are
              promotional rules, not inventory state.
            </p>
          </div>
        </div>
      </div>

      <div className="min-h-0 flex-1">{children}</div>
    </div>
  );
}

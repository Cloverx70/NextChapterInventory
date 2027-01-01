"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Instagram,
  Menu,
  MessageCircle,
  Search,
  ShoppingBag,
  X,
} from "lucide-react";
import { FormEvent, useEffect, useMemo, useState } from "react";
import { getCartItemCount, useStoreCart } from "@/stores/store-cart";
import { usePathname, useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import CookieConsent from "./cookie-consent";
import Image from "next/image";
import { Input } from "@/components/ui/input";
import Link from "next/link";
import LogoPng from "@/assets/NextChapter.png";
import { formatStoreMoney } from "./storefront-utils";

export default function StorefrontShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const [cartOpen, setCartOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#352720]">
      <StoreHeader
        onOpenCart={() => setCartOpen(true)}
        menuOpen={menuOpen}
        setMenuOpen={setMenuOpen}
      />

      <main>{children}</main>

      <StoreFooter />

      <CartDrawer open={cartOpen} onOpenChange={setCartOpen} />
    </div>
  );
}

function StoreHeader({
  onOpenCart,
  menuOpen,
  setMenuOpen,
}: {
  onOpenCart: () => void;
  menuOpen: boolean;
  setMenuOpen: (open: boolean) => void;
}) {
  const pathname = usePathname();
  const router = useRouter();

  const [query, setQuery] = useState("");

  const items = useStoreCart((state) => state.items);
  const itemCount = getCartItemCount(items);

  const nav = [
    { href: "/", label: "Home" },
    { href: "/books", label: "Books" },
    { href: "/categories", label: "Categories" },
    { href: "/deals", label: "Offers" },
  ];

  function isActive(href: string) {
    return href === "/" ? pathname === "/" : pathname.startsWith(href);
  }

  function submitSearch(event: FormEvent) {
    event.preventDefault();

    const trimmed = query.trim();

    router.push(trimmed ? `/books?q=${encodeURIComponent(trimmed)}` : "/books");

    setMenuOpen(false);
  }

  return (
    <header className="sticky top-0 z-40">
      {/* Top announcement strip */}
      <div className="hidden bg-[#352720] text-[#F7F1E9] sm:block">
        <div className="mx-auto flex h-8 max-w-[1500px] items-center justify-center px-6">
          <p className="text-[10px] font-medium tracking-[0.16em] text-[#E8D9CA]">
            A GOOD BOOK. A NEW PERSPECTIVE. A NEW CHAPTER.
          </p>
        </div>
      </div>

      {/* Main header */}
      <div className="border-b border-[#E9DFD3] bg-[#FFFDF9]/95 backdrop-blur-xl">
        <div className="mx-auto flex h-[76px] max-w-[1500px] items-center gap-4 px-4 sm:px-6 lg:h-[86px] lg:px-8">
          {/* Logo */}
          <Link
            href="/"
            className="flex shrink-0 items-center"
            onClick={() => setMenuOpen(false)}
          >
            <div className="relative h-[52px] w-[145px] sm:h-[58px] sm:w-[170px]">
              <Image
                src={LogoPng}
                alt="Next Chapter"
                fill
                priority
                sizes="170px"
                className="object-contain object-left"
              />
            </div>
          </Link>

          {/* Desktop navigation */}
          <nav className="ml-5 hidden items-center gap-7 lg:flex">
            {nav.map((item) => {
              const active = isActive(item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`relative py-2 text-[13px] font-semibold transition-colors ${
                    active
                      ? "text-[#76202B]"
                      : "text-[#796D64] hover:text-[#352720]"
                  }`}
                >
                  {item.label}

                  {active && (
                    <motion.span
                      layoutId="store-nav-indicator"
                      className="absolute -bottom-[2px] left-0 right-0 h-[2px] rounded-full bg-[#76202B]"
                    />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Desktop search */}
          <form
            onSubmit={submitSearch}
            className="ml-auto hidden w-full max-w-[300px] md:block"
          >
            <div className="group relative">
              <Search className="absolute left-3.5 top-1/2 size-[17px] -translate-y-1/2 text-[#A99B8F] transition-colors group-focus-within:text-[#76202B]" />

              <Input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Find your next read..."
                className="h-10 rounded-full border-[#E9DFD3] bg-[#FAF7F2] pl-10 pr-4 text-[13px] shadow-none transition-all placeholder:text-[#A99B8F] focus-visible:border-[#76202B] focus-visible:ring-[#76202B]/10"
              />
            </div>
          </form>

          {/* Cart */}
          <Button
            type="button"
            variant="ghost"
            onClick={onOpenCart}
            className="relative ml-auto h-10 shrink-0 gap-2 rounded-full px-3 text-[#352720] hover:bg-[#F1E8DD] md:ml-0"
            aria-label={`Open cart${itemCount > 0 ? `, ${itemCount} items` : ""}`}
          >
            <ShoppingBag className="size-[19px]" />

            <span className="hidden text-[13px] font-semibold sm:inline">
              Bag
            </span>

            {itemCount > 0 && (
              <span className="flex size-[19px] items-center justify-center rounded-full bg-[#76202B] text-[10px] font-bold text-white">
                {itemCount > 99 ? "99+" : itemCount}
              </span>
            )}
          </Button>

          {/* Mobile menu toggle */}
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="size-10 shrink-0 rounded-full text-[#352720] hover:bg-[#F1E8DD] lg:hidden"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label={menuOpen ? "Close navigation" : "Open navigation"}
            aria-expanded={menuOpen}
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={menuOpen ? "close" : "menu"}
                initial={{ opacity: 0, rotate: -45, scale: 0.8 }}
                animate={{ opacity: 1, rotate: 0, scale: 1 }}
                exit={{ opacity: 0, rotate: 45, scale: 0.8 }}
                transition={{ duration: 0.15 }}
              >
                {menuOpen ? (
                  <X className="size-5" />
                ) : (
                  <Menu className="size-5" />
                )}
              </motion.span>
            </AnimatePresence>
          </Button>
        </div>
      </div>

      {/* Mobile navigation */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.22, ease: "easeInOut" }}
            className="overflow-hidden border-b border-[#E9DFD3] bg-[#FFFDF9] lg:hidden"
          >
            <div className="space-y-5 px-5 pb-6 pt-4 sm:px-7">
              {/* Mobile search */}
              <form onSubmit={submitSearch} className="relative">
                <Search className="absolute left-4 top-1/2 size-[17px] -translate-y-1/2 text-[#A99B8F]" />

                <Input
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Search for a book..."
                  className="h-12 rounded-xl border-[#E9DFD3] bg-[#FAF7F2] pl-11 text-sm shadow-none focus-visible:border-[#76202B] focus-visible:ring-[#76202B]/10"
                />
              </form>

              {/* Navigation links */}
              <nav className="grid grid-cols-2 gap-2">
                {nav.map((item) => {
                  const active = isActive(item.href);

                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMenuOpen(false)}
                      className={`flex items-center justify-between rounded-xl border px-4 py-3.5 text-sm font-semibold transition-colors ${
                        active
                          ? "border-[#76202B]/20 bg-[#76202B]/5 text-[#76202B]"
                          : "border-[#E9DFD3] bg-white text-[#55463C] hover:bg-[#FAF7F2]"
                      }`}
                    >
                      {item.label}
                      <ArrowUpRight className="size-4 opacity-50" />
                    </Link>
                  );
                })}
              </nav>

              {/* Mobile cart shortcut */}
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  onOpenCart();
                }}
                className="flex w-full items-center justify-between rounded-xl bg-[#352720] px-4 py-3.5 text-sm font-semibold text-white transition hover:bg-[#49372E]"
              >
                <span className="flex items-center gap-2">
                  <ShoppingBag className="size-4" />
                  View shopping bag
                </span>

                <span className="text-xs text-[#E8D9CA]">
                  {itemCount} {itemCount === 1 ? "item" : "items"}
                </span>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

function CartDrawer({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const items = useStoreCart((state) => state.items);
  const setQuantity = useStoreCart((state) => state.setQuantity);
  const remove = useStoreCart((state) => state.remove);

  const itemCount = getCartItemCount(items);

  const previewTotals = useMemo(() => {
    const totals = new Map<string, number>();

    items.forEach((item) => {
      totals.set(
        item.product.currency,
        (totals.get(item.product.currency) ?? 0) +
          item.product.price * item.quantity,
      );
    });

    return [...totals.entries()];
  }, [items]);

  useEffect(() => {
    if (!open) return;

    const previousOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onOpenChange(false);
      }
    }

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, onOpenChange]);

  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Overlay */}
          <motion.button
            type="button"
            aria-label="Close cart"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => onOpenChange(false)}
            className="fixed inset-0 z-50 cursor-default bg-[#211914]/45 backdrop-blur-[3px]"
          />

          {/* Drawer */}
          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-label="Shopping cart"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{
              type: "spring",
              stiffness: 340,
              damping: 36,
            }}
            className="fixed bottom-0 right-0 top-0 z-[60] flex w-full max-w-[460px] flex-col border-l border-[#E9DFD3] bg-[#FFFDF9] shadow-2xl"
          >
            {/* Drawer header */}
            <div className="flex items-center justify-between border-b border-[#E9DFD3] px-5 py-5 sm:px-7">
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="font-serif text-2xl tracking-tight text-[#352720]">
                    Your bag
                  </h2>

                  {itemCount > 0 && (
                    <span className="rounded-full bg-[#F1E8DD] px-2 py-0.5 text-[11px] font-semibold text-[#76202B]">
                      {itemCount}
                    </span>
                  )}
                </div>

                <p className="mt-1 text-xs text-[#948477]">
                  Your next great read might be in here.
                </p>
              </div>

              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => onOpenChange(false)}
                aria-label="Close cart"
                className="size-10 rounded-full text-[#6F6258] hover:bg-[#F1E8DD]"
              >
                <X className="size-5" />
              </Button>
            </div>

            {/* Cart contents */}
            <div className="min-h-0 flex-1 overflow-y-auto px-5 py-5 sm:px-7">
              {items.length === 0 ? (
                <div className="flex h-full min-h-[350px] flex-col items-center justify-center text-center">
                  <div className="mb-6 flex size-[76px] items-center justify-center rounded-full bg-[#F1E8DD] text-[#76202B]">
                    <BookOpen className="size-8" strokeWidth={1.4} />
                  </div>

                  <h3 className="font-serif text-2xl text-[#352720]">
                    A story is missing.
                  </h3>

                  <p className="mt-2 max-w-[270px] text-sm leading-6 text-[#948477]">
                    Your bag is currently empty. Browse the collection and find
                    something worth getting lost in.
                  </p>

                  <Link
                    href="/books"
                    onClick={() => onOpenChange(false)}
                    className="mt-7 inline-flex h-11 items-center gap-2 rounded-full bg-[#76202B] px-6 text-sm font-semibold text-white transition hover:bg-[#5E1822]"
                  >
                    Explore books
                    <ArrowRight className="size-4" />
                  </Link>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="mb-5 flex items-center justify-between">
                    <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#A29386]">
                      Your selection
                    </p>

                    <p className="text-xs text-[#A29386]">
                      {itemCount} {itemCount === 1 ? "item" : "items"}
                    </p>
                  </div>

                  {items.map((item) => (
                    <div
                      key={item.product.id}
                      className="group flex gap-4 border-b border-[#EDE5DC] pb-4"
                    >
                      {/* Book image */}
                      <div className="relative h-[112px] w-[78px] shrink-0 overflow-hidden rounded-lg bg-[#F1E8DD]">
                        {item.product.ImageURL ? (
                          <Image
                            src={item.product.ImageURL}
                            alt={item.product.title}
                            fill
                            sizes="78px"
                            className="object-cover transition-transform duration-300 group-hover:scale-105"
                          />
                        ) : (
                          <div className="flex h-full items-center justify-center text-[#B7A697]">
                            <BookOpen className="size-7" strokeWidth={1.3} />
                          </div>
                        )}
                      </div>

                      {/* Book information */}
                      <div className="flex min-w-0 flex-1 flex-col justify-between py-1">
                        <div>
                          <div className="flex items-start justify-between gap-3">
                            <h3 className="line-clamp-2 text-sm font-semibold leading-5 text-[#352720]">
                              {item.product.title}
                            </h3>

                            <button
                              type="button"
                              onClick={() => remove(item.product.id)}
                              className="shrink-0 text-[11px] font-medium text-[#A29386] underline-offset-4 transition hover:text-[#76202B] hover:underline"
                            >
                              Remove
                            </button>
                          </div>

                          <p className="mt-1.5 text-sm font-semibold text-[#76202B]">
                            {formatStoreMoney(
                              item.product.currency,
                              item.product.price,
                            )}
                          </p>
                        </div>

                        {/* Quantity controls */}
                        <div className="flex items-center gap-3">
                          <div className="flex h-8 items-center overflow-hidden rounded-lg border border-[#E9DFD3] bg-white">
                            <button
                              type="button"
                              aria-label={`Decrease quantity of ${item.product.title}`}
                              onClick={() =>
                                setQuantity(item.product.id, item.quantity - 1)
                              }
                              className="flex size-8 items-center justify-center text-[#796D64] transition hover:bg-[#F1E8DD] hover:text-[#352720]"
                            >
                              <span className="text-lg leading-none">−</span>
                            </button>

                            <span className="min-w-7 text-center text-xs font-semibold text-[#352720]">
                              {item.quantity}
                            </span>

                            <button
                              type="button"
                              aria-label={`Increase quantity of ${item.product.title}`}
                              disabled={item.quantity >= item.product.stock}
                              onClick={() =>
                                setQuantity(item.product.id, item.quantity + 1)
                              }
                              className="flex size-8 items-center justify-center text-[#796D64] transition hover:bg-[#F1E8DD] hover:text-[#352720] disabled:cursor-not-allowed disabled:opacity-30"
                            >
                              <span className="text-lg leading-none">+</span>
                            </button>
                          </div>

                          {item.quantity >= item.product.stock && (
                            <span className="text-[10px] text-[#A29386]">
                              Maximum stock
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Drawer footer */}
            {items.length > 0 && (
              <div className="border-t border-[#E9DFD3] bg-white px-5 py-5 sm:px-7">
                <div className="mb-4 space-y-2">
                  {previewTotals.map(([currency, total]) => (
                    <div
                      key={currency}
                      className="flex items-center justify-between"
                    >
                      <span className="text-sm text-[#948477]">
                        Estimated subtotal
                      </span>

                      <span className="text-base font-bold text-[#352720]">
                        {formatStoreMoney(currency, total)}
                      </span>
                    </div>
                  ))}
                </div>

                <p className="mb-4 text-[11px] leading-5 text-[#A29386]">
                  Final prices and availability will be confirmed before
                  checkout.
                </p>

                <Link
                  href="/cart"
                  onClick={() => onOpenChange(false)}
                  className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#76202B] text-sm font-semibold text-white transition hover:bg-[#5E1822]"
                >
                  Review bag & checkout
                  <ArrowRight className="size-4" />
                </Link>

                <button
                  type="button"
                  onClick={() => onOpenChange(false)}
                  className="mt-3 w-full py-2 text-center text-xs font-semibold text-[#796D64] transition hover:text-[#76202B]"
                >
                  Continue browsing
                </button>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}

export function StoreFooter() {
  return (
    <footer className="mt-20 bg-[#30231F] text-[#F7F1E9]">
      <div className="mx-auto max-w-[1500px] px-4 sm:px-6 lg:px-8">
        {/* Main footer */}
        <div className="grid gap-12 py-14 md:grid-cols-[1.4fr_1fr_1fr] lg:py-20">
          {/* Brand */}
          <div className="max-w-md">
            <Link href="/" className="inline-flex items-center gap-3">
              <div className="flex size-11 items-center justify-center rounded-xl bg-[#76202B]">
                <BookOpen className="size-5 text-white" />
              </div>

              <span className="font-serif text-2xl tracking-tight">
                Next Chapter<span className="text-[#C58A78]">.</span>
              </span>
            </Link>

            <p className="mt-6 max-w-sm text-sm leading-7 text-[#C9BDB2]">
              Every book opens a new world. Discover your next favourite read
              with Next Chapter — a place for stories, ideas and imagination.
            </p>

            <Link
              href="/books"
              className="mt-7 inline-flex items-center gap-2 border-b border-[#C58A78] pb-1 text-sm font-semibold text-[#E7C9B9] transition hover:text-white"
            >
              Explore the collection
              <ArrowUpRight className="size-4" />
            </Link>
          </div>

          {/* Explore */}
          <div>
            <p className="mb-6 text-xs font-bold uppercase tracking-[0.18em] text-[#C58A78]">
              Explore
            </p>

            <nav className="flex flex-col gap-4">
              {[
                { label: "All books", href: "/books" },
                { label: "Categories", href: "/categories" },
                { label: "Special offers", href: "/deals" },
                { label: "Shopping cart", href: "/cart" },
              ].map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="w-fit text-sm text-[#D7CCC2] transition hover:translate-x-1 hover:text-white"
                >
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>

          {/* Contact */}
          <div>
            <p className="mb-6 text-xs font-bold uppercase tracking-[0.18em] text-[#C58A78]">
              Stay connected
            </p>

            <p className="max-w-xs text-sm leading-6 text-[#C9BDB2]">
              Have a question about a book or an order? Get in touch with us.
            </p>

            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href="/cart"
                className="inline-flex items-center gap-2 rounded-full border border-white/15 px-4 py-2.5 text-sm font-medium text-[#F7F1E9] transition hover:border-[#C58A78] hover:bg-white/5"
              >
                <MessageCircle className="size-4" />
                Order with us
              </Link>

              <Link
                href="/"
                aria-label="Instagram"
                className="flex size-10 items-center justify-center rounded-full border border-white/15 text-[#F7F1E9] transition hover:border-[#C58A78] hover:text-white"
              >
                <Instagram className="size-4" />
              </Link>
            </div>
          </div>

          <div>
            <h3 className="mb-5 text-sm font-semibold uppercase tracking-[0.16em] text-[#D6B9A0]">
              Legal
            </h3>

            <ul className="space-y-3 text-sm text-[#C7B7AA]">
              <li>
                <Link href="/privacy-policy">Privacy Policy</Link>
              </li>
              <li>
                <Link href="/cookie-policy">Cookie Policy</Link>
              </li>
              <li>
                <Link href="/terms-and-conditions">Terms & Conditions</Link>
              </li>
              <li>
                <Link href="/refund-policy">Refund & Returns</Link>
              </li>
              <li>
                <Link href="/shipping-policy">Shipping & Delivery</Link>
              </li>
              <li>
                <Link href="/cancellation-policy">Cancellation Policy</Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="flex flex-col gap-3 border-t border-white/10 py-6 text-xs text-[#AFA096] sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} Next Chapter. All rights reserved.</p>

          <p className="font-serif text-sm italic text-[#C9BDB2]">
            Your next story starts here.
          </p>
        </div>
      </div>

      <CookieConsent />
    </footer>
  );
}

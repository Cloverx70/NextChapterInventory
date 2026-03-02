"use client";

import * as React from "react";

import Image from "next/image";
import { Input } from "./ui/input";
import { IoSearch } from "react-icons/io5";
import { cn } from "@/lib/utils";
import { createPortal } from "react-dom";

type Option = {
  value: string;
  label: string;
  image?: string;
  disabled?: boolean;
};

type SimpleSelectProps = {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  options: Option[];
  disabled?: boolean;
  searchBar: boolean;
  setSearchQuery?: React.Dispatch<React.SetStateAction<string>>;
  searchQuery?: string;
  className?: string;
  type?: "products" | "categories";
};

export function SimpleSelect({
  value,
  onChange,
  placeholder = "Select...",
  options,
  disabled,
  className,
  searchBar,
  setSearchQuery,
  searchQuery,
  type,
}: SimpleSelectProps) {
  const [open, setOpen] = React.useState(false);
  const [mounted, setMounted] = React.useState(false);

  const triggerRef = React.useRef<HTMLButtonElement | null>(null);
  const menuRef = React.useRef<HTMLDivElement | null>(null);

  const [pos, setPos] = React.useState<{
    top: number;
    left: number;
    width: number;
    placement: "down" | "up";
  }>({ top: 0, left: 0, width: 0, placement: "down" });

  // Treat "" as "none"
  const safeValue = value && value !== "" ? value : "none";
  const selected = options.find((o) => o.value === safeValue && !o.disabled);
  const display = safeValue === "none" ? "" : selected?.label;

  const menuOptions: Option[] = [...options];

  React.useEffect(() => {
    setMounted(true);
  }, []);

  const close = React.useCallback(() => {
    setOpen(false);
    setSearchQuery?.("");
  }, [setSearchQuery]);

  const recalc = React.useCallback(() => {
    const el = triggerRef.current;
    if (!el) return;

    const r = el.getBoundingClientRect();

    // Rough menu max height (matches max-h-60-ish). Used only for up/down decision.
    const menuMaxHeight = 260;
    const spaceBelow = window.innerHeight - r.bottom;
    const spaceAbove = r.top;

    const placement: "down" | "up" =
      spaceBelow < menuMaxHeight && spaceAbove > spaceBelow ? "up" : "down";

    setPos({
      top: placement === "down" ? r.bottom + 6 : r.top - 6,
      left: r.left,
      width: r.width,
      placement,
    });
  }, []);

  React.useLayoutEffect(() => {
    if (!open) return;
    recalc();
  }, [open, recalc]);

  React.useEffect(() => {
    if (!open) return;

    const onScrollResize = () => recalc();
    window.addEventListener("scroll", onScrollResize, true);
    window.addEventListener("resize", onScrollResize);

    return () => {
      window.removeEventListener("scroll", onScrollResize, true);
      window.removeEventListener("resize", onScrollResize);
    };
  }, [open, recalc]);

  // Outside click closes
  React.useEffect(() => {
    if (!open) {
      setSearchQuery?.("");
      return;
    }

    const onDown = (e: MouseEvent) => {
      const t = e.target as Node;
      if (triggerRef.current?.contains(t)) return;
      if (menuRef.current?.contains(t)) return;
      close();
    };

    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [open, close, setSearchQuery]);

  const commit = (v: string) => {
    onChange(v === "" ? "none" : v);
    close();
    triggerRef.current?.focus();
  };

  const onKeyDownTrigger = (e: React.KeyboardEvent) => {
    if (disabled) return;

    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      setOpen((x) => !x);
    }
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setOpen(true);
    }
    if (e.key === "Escape") {
      close();
    }
  };

  const onKeyDownMenu = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") {
      e.preventDefault();
      close();
      triggerRef.current?.focus();
    }
  };

  return (
    <div className={cn("relative", className)}>
      <button
        ref={triggerRef}
        type="button"
        disabled={disabled}
        onClick={() => !disabled && setOpen((x) => !x)}
        onKeyDown={onKeyDownTrigger}
        aria-haspopup="listbox"
        aria-expanded={open}
        className={cn(
          "flex h-10 w-full items-center justify-between rounded-md border border-input px-3 py-2 text-sm ring-offset-background",
          "focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
          "disabled:cursor-not-allowed disabled:opacity-50",
        )}
      >
        <span className={cn(!display ? "text-muted-foreground" : "")}>
          {display || placeholder}
        </span>

        <svg
          className="ml-2 h-4 w-4 shrink-0 opacity-50"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>

      {/* Portal menu (avoids overflow clipping) */}
      {open && mounted
        ? createPortal(
            <div
              ref={menuRef}
              role="listbox"
              tabIndex={-1}
              onKeyDown={onKeyDownMenu}
              style={{
                position: "fixed",
                left: pos.left,
                width: pos.width,
                zIndex: 9999,
                // If opening up, we anchor to trigger top and use translateY(-100%)
                top: pos.top,
                transform:
                  pos.placement === "up" ? "translateY(-100%)" : undefined,
              }}
              className="rounded-md border bg-popover p-1 text-popover-foreground shadow-md outline-none"
            >
              {searchBar && setSearchQuery && (
                <div className="relative w-full flex items-center">
                  <Input
                    type="text"
                    className="w-full"
                    placeholder={placeholder}
                    value={searchQuery ?? ""}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                  <IoSearch
                    size={20}
                    className="absolute right-3 top-1.5"
                    color="#3b2a1a"
                  />
                </div>
              )}

              <div className="max-h-60 overflow-auto">
                {menuOptions.map((o) => (
                  <button
                    key={o.value}
                    type="button"
                    disabled={o.disabled}
                    onMouseDown={(e) => e.preventDefault()} // keep focus
                    onClick={() => !o.disabled && commit(o.value)}
                    className={cn(
                      "flex gap-5 w-full items-center rounded-sm px-2 py-1.5 text-left text-sm",
                      "hover:bg-accent hover:text-accent-foreground",
                      o.disabled &&
                        "opacity-50 cursor-not-allowed hover:bg-transparent",
                    )}
                  >
                    {type === "products" && o.image ? (
                      <div className="w-10 h-10 shrink-0 overflow-hidden rounded">
                        <Image
                          src={o.image}
                          width={40}
                          height={40}
                          alt="Img"
                          unoptimized
                          className="w-full h-full object-cover"
                        />
                      </div>
                    ) : null}
                    <p>{o.label}</p>
                  </button>
                ))}
              </div>
            </div>,
            document.body,
          )
        : null}
    </div>
  );
}

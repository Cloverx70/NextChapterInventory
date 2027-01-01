"use client";

import * as React from "react";

import Image from "next/image";
import { Input } from "./ui/input";
import { IoSearch } from "react-icons/io5";
import { cn } from "@/lib/utils";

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
  const [placement, setPlacement] = React.useState<"down" | "up">("down");

  const containerRef = React.useRef<HTMLDivElement | null>(null);
  const triggerRef = React.useRef<HTMLButtonElement | null>(null);
  const menuRef = React.useRef<HTMLDivElement | null>(null);

  const safeValue = value || "none";

  const selected = options.find((o) => o.value === safeValue);
  const display = selected?.label ?? "";

  const menuOptions = React.useMemo(
    () =>
      options.filter((option) =>
        option.label
          .toLowerCase()
          .includes((searchQuery ?? "").toLowerCase().trim()),
      ),
    [options, searchQuery],
  );

  const close = React.useCallback(() => {
    setOpen(false);
    setSearchQuery?.("");
  }, [setSearchQuery]);

  const recalculatePlacement = React.useCallback(() => {
    const rect = triggerRef.current?.getBoundingClientRect();

    if (!rect) return;

    const spaceBelow = window.innerHeight - rect.bottom;
    const spaceAbove = rect.top;

    setPlacement(spaceBelow < 320 && spaceAbove > spaceBelow ? "up" : "down");
  }, []);

  React.useEffect(() => {
    if (!open) return;

    recalculatePlacement();

    const handleOutsideClick = (event: PointerEvent) => {
      const target = event.target as Node;

      if (containerRef.current?.contains(target)) return;

      close();
    };

    const handlePositionChange = () => recalculatePlacement();

    document.addEventListener("pointerdown", handleOutsideClick);
    window.addEventListener("resize", handlePositionChange);
    window.addEventListener("scroll", handlePositionChange, true);

    return () => {
      document.removeEventListener("pointerdown", handleOutsideClick);
      window.removeEventListener("resize", handlePositionChange);
      window.removeEventListener("scroll", handlePositionChange, true);
    };
  }, [open, close, recalculatePlacement]);

  React.useEffect(() => {
    if (!open) {
      setSearchQuery?.("");
    }
  }, [open, setSearchQuery]);

  const commit = (v: string) => {
    const option = options.find((o) => o.value === v && !o.disabled);

    if (!option) return;

    onChange(v);
    close();
    triggerRef.current?.focus();
  };

  const onKeyDownTrigger = (e: React.KeyboardEvent) => {
    if (disabled) return;

    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      setOpen((current) => !current);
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
    <div ref={containerRef} className={cn("relative w-full", className)}>
      <button
        ref={triggerRef}
        type="button"
        disabled={disabled}
        onClick={() => !disabled && setOpen((current) => !current)}
        onKeyDown={onKeyDownTrigger}
        aria-haspopup="listbox"
        aria-expanded={open}
        className={cn(
          "flex h-10 w-full items-center justify-between rounded-md border border-input px-3 py-2 text-sm ring-offset-background",
          "focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
          "disabled:cursor-not-allowed disabled:opacity-50",
        )}
      >
        <span className={cn(!display && "text-muted-foreground")}>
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

      {open && (
        <div
          ref={menuRef}
          role="listbox"
          tabIndex={-1}
          onKeyDown={onKeyDownMenu}
          className={cn(
            "absolute left-0 z-[100] w-full min-w-0 rounded-md border bg-popover p-1 text-popover-foreground shadow-md outline-none",
            placement === "down"
              ? "top-[calc(100%+6px)]"
              : "bottom-[calc(100%+6px)]",
          )}
          style={{
            maxWidth: "calc(100vw - 24px)",
          }}
        >
          {searchBar && (
            <div className="relative flex w-full items-center">
              <Input
                type="text"
                className="w-full pr-9"
                placeholder="Search..."
                value={searchQuery ?? ""}
                onChange={(e) => setSearchQuery?.(e.target.value)}
              />

              <IoSearch
                size={20}
                className="absolute right-3 top-1/2 -translate-y-1/2"
                color="#3b2a1a"
              />
            </div>
          )}

          <div className="max-h-60 overflow-y-auto overflow-x-hidden">
            {menuOptions.length > 0 ? (
              menuOptions.map((o) => (
                <button
                  key={o.value}
                  type="button"
                  role="option"
                  aria-selected={safeValue === o.value}
                  disabled={o.disabled}
                  onPointerDown={(e) => e.preventDefault()}
                  onClick={() => commit(o.value)}
                  className={cn(
                    "flex w-full items-center gap-5 rounded-sm px-2 py-1.5 text-left text-sm",
                    "hover:bg-accent hover:text-accent-foreground",
                    safeValue === o.value && "bg-accent",
                    o.disabled &&
                      "cursor-not-allowed opacity-50 hover:bg-transparent",
                  )}
                >
                  {type === "products" && o.image && (
                    <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded">
                      <Image
                        src={o.image}
                        fill
                        sizes="40px"
                        alt={o.label}
                        unoptimized
                        className="object-cover"
                      />
                    </div>
                  )}

                  <p className="min-w-0 truncate">{o.label}</p>
                </button>
              ))
            ) : (
              <p className="px-2 py-3 text-center text-sm text-muted-foreground">
                No results found.
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

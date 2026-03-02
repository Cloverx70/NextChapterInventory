"use client";

import * as React from "react";

import { cn } from "@/lib/utils";

type SwitchProps = Omit<
  React.ButtonHTMLAttributes<HTMLButtonElement>,
  "onChange"
> & {
  checked?: boolean;
  defaultChecked?: boolean;
  disabled?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  size?: "sm" | "default";
};

export function CustomSwitch({
  className,
  checked,
  defaultChecked = false,
  disabled = false,
  onCheckedChange,
  size = "default",
  ...props
}: SwitchProps) {
  const isControlled = typeof checked === "boolean";
  const [internal, setInternal] = React.useState(defaultChecked);
  const isOn = isControlled ? checked! : internal;

  const setOn = (next: boolean) => {
    if (!isControlled) setInternal(next);
    onCheckedChange?.(next);
  };

  const toggle = () => {
    if (disabled) return;
    setOn(!isOn);
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (disabled) return;

    // Space / Enter toggles
    if (e.key === " " || e.key === "Enter") {
      e.preventDefault();
      toggle();
    }

    // Optional: arrow keys
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      setOn(false);
    }
    if (e.key === "ArrowRight") {
      e.preventDefault();
      setOn(true);
    }
  };

  const track =
    size === "sm"
      ? "h-4 w-7 p-[2px]" // track
      : "h-5 w-9 p-[2px]";

  const thumb =
    size === "sm"
      ? "h-3 w-3" // thumb
      : "h-4 w-4";

  // translate distances match track/thumb sizes above:
  // default: w-9 (36px) thumb 16px + padding 4px => move 16px
  // sm: w-7 (28px) thumb 12px + padding 4px => move 12px
  const translate =
    size === "sm"
      ? isOn
        ? "translate-x-3"
        : "translate-x-0"
      : isOn
        ? "translate-x-4"
        : "translate-x-0";

  return (
    <button
      type="button"
      role="switch"
      aria-checked={isOn}
      aria-disabled={disabled || undefined}
      disabled={disabled}
      onClick={toggle}
      onKeyDown={onKeyDown}
      className={cn(
        // IMPORTANT: overflow-hidden prevents any visual spill from causing page overflow
        "inline-flex shrink-0 items-center rounded-full overflow-hidden outline-none transition-colors",
        "focus-visible:ring-2 focus-visible:ring-ring/50",
        disabled ? "opacity-50 cursor-not-allowed" : "cursor-pointer",
        isOn ? "bg-primary" : "bg-input dark:bg-input/80",
        track,
        className,
      )}
      {...props}
    >
      <span
        aria-hidden="true"
        className={cn(
          "block rounded-full bg-background shadow transition-transform will-change-transform",
          thumb,
          translate,
        )}
      />
    </button>
  );
}

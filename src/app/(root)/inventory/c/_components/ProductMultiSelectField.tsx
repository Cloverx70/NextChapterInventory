import * as React from "react";

import { Check, ChevronsUpDown, X } from "lucide-react";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { IProduct } from "../../p/action";
import Image from "next/image";
import { cn } from "@/lib/utils";

export function ProductsMultiSelectField({
  products,
  value,
  onChange,
  disabled,
  className,
}: {
  products: IProduct[];
  value: string[];
  onChange: (v: string[]) => void;
  disabled?: boolean;
  className?: string;
}) {
  const [open, setOpen] = React.useState(false);

  const selectedSet = React.useMemo(() => new Set(value), [value]);

  const selected = React.useMemo(
    () => products.filter((p) => selectedSet.has(p.id)),
    [products, selectedSet],
  );

  const available = React.useMemo(
    () => products.filter((p) => !selectedSet.has(p.id)),
    [products, selectedSet],
  );

  const toggle = (id: string) => {
    if (selectedSet.has(id)) onChange(value.filter((x) => x !== id));
    else onChange([...value, id]);
  };

  const remove = (id: string) => onChange(value.filter((x) => x !== id));

  return (
    <div className="space-y-2 w-full min-w-0">
      {/* Selected chips */}
      {selected.length > 0 ? (
        <div className="flex flex-wrap gap-2 w-full min-w-0">
          {selected.map((p) => (
            <Badge
              key={p.id}
              variant="secondary"
              className="gap-1 max-w-full min-w-0"
            >
              {/* IMPORTANT: clamp/limit title so it can't force horizontal overflow */}
              <span className="min-w-0 max-w-[16rem] truncate">{p.title}</span>

              <button
                type="button"
                onClick={() => remove(p.id)}
                className="ml-1 rounded hover:opacity-70 shrink-0"
                aria-label={`Remove ${p.title}`}
              >
                <X className="h-3 w-3" />
              </button>
            </Badge>
          ))}
        </div>
      ) : (
        <p className="text-sm text-muted-foreground">No products selected.</p>
      )}

      {/* Picker */}
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            type="button"
            variant="outline"
            role="combobox"
            aria-expanded={open}
            className={cn("w-full min-w-0 justify-between", className)}
            disabled={disabled}
          >
            <span className="truncate">Add products...</span>
            <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
          </Button>
        </PopoverTrigger>

        <PopoverContent
          className="w-[--radix-popover-trigger-width] p-0 max-w-[95vw]"
          align="start"
          sideOffset={6}
          onOpenAutoFocus={(e) => e.preventDefault()}
        >
          <Command>
            <CommandInput placeholder="Search products..." />
            <CommandEmpty>No products found.</CommandEmpty>

            <CommandGroup className="max-h-64 overflow-auto">
              {available.map((p) => {
                const isSelected = selectedSet.has(p.id);

                return (
                  <CommandItem
                    key={p.id}
                    value={p.id}
                    onSelect={() => toggle(p.id)}
                    className="min-w-0"
                  >
                    <Check
                      className={cn(
                        "mr-2 h-4 w-4 shrink-0",
                        isSelected ? "opacity-100" : "opacity-0",
                      )}
                    />

                    <div className="mr-2 shrink-0">
                      <Image
                        src={p.ImageURL}
                        alt={p.title}
                        width={20}
                        height={20}
                      />
                    </div>

                    <span className="min-w-0 flex-1 truncate">{p.title}</span>
                  </CommandItem>
                );
              })}
            </CommandGroup>
          </Command>
        </PopoverContent>
      </Popover>
    </div>
  );
}

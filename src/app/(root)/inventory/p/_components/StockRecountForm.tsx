"use client";

import { ArrowDown, ArrowUp, Boxes, FileText, Package } from "lucide-react";
import {
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Product, StockRecountInput } from "@/types/inventory";
import { useForm, useWatch } from "react-hook-form";

import { Form } from "@/components/ui/form";
import { cn } from "@/lib/utils";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";

const schema = z.discriminatedUnion("type", [
  z.object({
    stockAdjustment: z
      .number()
      .int()
      .positive("Enter a quantity greater than 0"),
    type: z.literal("increment"),
    reason: z.literal(""),
    notes: z.string().optional(),
  }),
  z.object({
    stockAdjustment: z
      .number()
      .int()
      .positive("Enter a quantity greater than 0"),
    type: z.literal("decrement"),
    reason: z.string().min(1, "Please select a reason"),
    notes: z.string().optional(),
  }),
]);

export type StockRecountFormValues = z.infer<typeof schema>;

const decrementReasons = [
  { value: "damaged", label: "Damaged books" },
  { value: "lost", label: "Lost or missing" },
  { value: "theft", label: "Theft" },
  { value: "correction", label: "Stock correction" },
  { value: "other", label: "Other" },
];

export default function StockRecountForm({
  product,
  pending,
  onSubmit,
}: {
  product?: Product;
  pending: boolean;
  onSubmit: (input: StockRecountInput) => void;
}) {
  const form = useForm<StockRecountFormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      stockAdjustment: 1,
      type: "decrement",
      reason: "",
      notes: "",
    },
  });

  const type = useWatch({ control: form.control, name: "type" });
  const stockAdjustment = useWatch({
    control: form.control,
    name: "stockAdjustment",
  });

  const isIncrement = type === "increment";
  const currentStock = product?.stock ?? 0;
  const adjustment = Number(stockAdjustment) || 0;
  const projectedStock =
    currentStock + (isIncrement ? adjustment : -adjustment);

  const handleTypeChange = (nextType: "increment" | "decrement") => {
    form.setValue("type", nextType, { shouldValidate: true });
    form.setValue("reason", "", { shouldValidate: true });
  };

  return (
    <DialogContent className="w-[calc(100vw-24px)] max-w-[680px] border-border bg-white p-0 sm:w-[calc(100vw-48px)]">
      <div className="px-5 pb-3 pt-5 sm:px-7 sm:pt-6">
        <DialogHeader>
          <div className="mb-2 flex size-10 items-center justify-center rounded-xl bg-[#F5F0EA] text-[#76202B]">
            <Boxes size={20} />
          </div>
          <DialogTitle className="text-xl font-semibold tracking-tight text-[#352720]">
            Stock Adjustment
          </DialogTitle>
          <DialogDescription className="text-sm text-[#81756E]">
            Record and track changes to your product inventory.
          </DialogDescription>
        </DialogHeader>
      </div>

      <Form {...form}>
        <form
          onSubmit={form.handleSubmit((values) => onSubmit(values))}
          className="space-y-4 px-5 pb-5 sm:px-7 sm:pb-6"
        >
          <div className="flex items-center justify-between gap-3 rounded-xl border border-[#EAE4DE] bg-[#FCFAF7] px-4 py-3">
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-white text-[#76202B]">
                <Package size={18} />
              </div>
              <div className="min-w-0">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-[#94877E]">
                  Selected product
                </p>
                <p className="truncate text-sm font-semibold text-[#352720]">
                  {product?.title ?? "Product"}
                </p>
              </div>
            </div>
            <div className="shrink-0 text-right">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-[#94877E]">
                Current stock
              </p>
              <p className="text-xl font-bold tabular-nums text-[#352720]">
                {currentStock}
                <span className="ml-1 text-xs font-medium text-[#94877E]">
                  units
                </span>
              </p>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-semibold text-[#352720]">
              Adjustment type
            </label>

            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                disabled={pending}
                onClick={() => handleTypeChange("increment")}
                className={cn(
                  "flex min-w-0 items-center gap-3 rounded-xl border-2 p-3 text-left transition sm:p-4",
                  isIncrement
                    ? "border-emerald-500 bg-emerald-50"
                    : "border-[#EAE4DE] hover:border-emerald-200",
                )}
              >
                <div
                  className={cn(
                    "flex size-10 shrink-0 items-center justify-center rounded-lg",
                    isIncrement
                      ? "bg-emerald-100 text-emerald-700"
                      : "bg-[#F5F2EF] text-[#95877E]",
                  )}
                >
                  <ArrowUp size={21} strokeWidth={2.5} />
                </div>
                <div className="min-w-0">
                  <p
                    className={cn(
                      "text-sm font-semibold",
                      isIncrement ? "text-emerald-800" : "text-[#352720]",
                    )}
                  >
                    Increment
                  </p>
                  <p className="mt-0.5 text-xs text-[#8A817B]">Add stock</p>
                </div>
              </button>

              <button
                type="button"
                disabled={pending}
                onClick={() => handleTypeChange("decrement")}
                className={cn(
                  "flex min-w-0 items-center gap-3 rounded-xl border-2 p-3 text-left transition sm:p-4",
                  !isIncrement
                    ? "border-red-400 bg-red-50"
                    : "border-[#EAE4DE] hover:border-red-200",
                )}
              >
                <div
                  className={cn(
                    "flex size-10 shrink-0 items-center justify-center rounded-lg",
                    !isIncrement
                      ? "bg-red-100 text-red-600"
                      : "bg-[#F5F2EF] text-[#95877E]",
                  )}
                >
                  <ArrowDown size={21} strokeWidth={2.5} />
                </div>
                <div className="min-w-0">
                  <p
                    className={cn(
                      "text-sm font-semibold",
                      !isIncrement ? "text-red-700" : "text-[#352720]",
                    )}
                  >
                    Decrement
                  </p>
                  <p className="mt-0.5 text-xs text-[#8A817B]">Remove stock</p>
                </div>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <label
                htmlFor="stockAdjustment"
                className="text-sm font-semibold text-[#352720]"
              >
                Quantity
              </label>
              <input
                id="stockAdjustment"
                type="number"
                min={1}
                step={1}
                disabled={pending}
                {...form.register("stockAdjustment", {
                  valueAsNumber: true,
                })}
                className="h-11 w-full rounded-lg border border-[#E5DED7] bg-white px-3 text-xs text-[#352720] outline-none transition focus:border-[#76202B] focus:ring-2 focus:ring-[#76202B]/10"
                placeholder="Enter quantity"
              />
              {form.formState.errors.stockAdjustment && (
                <p className="text-xs text-red-600">
                  {form.formState.errors.stockAdjustment.message}
                </p>
              )}
            </div>

            {!isIncrement && (
              <div className="space-y-2">
                <label
                  htmlFor="reason"
                  className="text-sm font-semibold text-[#352720]"
                >
                  Reason <span className="text-red-500">*</span>
                </label>
                <select
                  id="reason"
                  disabled={pending}
                  {...form.register("reason")}
                  className="h-11 w-full rounded-lg border border-[#E5DED7] bg-white px-3 text-sm text-[#352720] outline-none transition focus:border-[#76202B] focus:ring-2 focus:ring-[#76202B]/10"
                >
                  <option value="">Select a reason</option>
                  {decrementReasons.map((reason) => (
                    <option key={reason.value} value={reason.value}>
                      {reason.label}
                    </option>
                  ))}
                </select>
                {form.formState.errors.reason && (
                  <p className="text-xs text-red-600">
                    {form.formState.errors.reason.message}
                  </p>
                )}
              </div>
            )}
          </div>

          <div className="rounded-xl border border-[#EAE4DE] bg-[#FCFAF7] px-4 py-3">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-wider text-[#94877E]">
                  Current
                </p>
                <p className="mt-1 text-xl font-bold tabular-nums text-[#352720]">
                  {currentStock}
                </p>
              </div>

              <div
                className={cn(
                  "flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-semibold tabular-nums",
                  isIncrement
                    ? "bg-emerald-100 text-emerald-700"
                    : "bg-red-100 text-red-700",
                )}
              >
                {isIncrement ? <ArrowUp size={15} /> : <ArrowDown size={15} />}
                {adjustment}
              </div>

              <div className="text-right">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-[#94877E]">
                  Projected
                </p>
                <p
                  className={cn(
                    "mt-1 text-xl font-bold tabular-nums",
                    projectedStock < 0 ? "text-red-600" : "text-[#352720]",
                  )}
                >
                  {projectedStock}
                </p>
              </div>
            </div>
            {projectedStock < 0 && (
              <p className="mt-2 text-xs font-medium text-red-600">
                Stock cannot be reduced below zero.
              </p>
            )}
          </div>

          <div className="space-y-2">
            <label
              htmlFor="notes"
              className="flex items-center gap-2 text-sm font-semibold text-[#352720]"
            >
              <FileText size={15} className="text-[#8A7669]" />
              Notes
              <span className="text-xs font-normal text-[#A3978E]">
                Optional
              </span>
            </label>
            <textarea
              id="notes"
              disabled={pending}
              {...form.register("notes")}
              rows={2}
              maxLength={500}
              placeholder="Add additional details..."
              className="w-full resize-none rounded-lg border border-[#E5DED7] bg-white px-3 py-2.5 text-sm text-[#352720] outline-none transition placeholder:text-[#B2A69E] focus:border-[#76202B] focus:ring-2 focus:ring-[#76202B]/10"
            />
          </div>

          <div className="flex justify-end gap-3 border-t border-[#EEE8E2] pt-4">
            <button
              type="button"
              disabled={pending}
              onClick={() => form.reset()}
              className="h-10 rounded-lg border border-[#E5DED7] px-5 text-sm font-medium text-[#6F625A] transition hover:bg-[#F8F5F1] disabled:opacity-50"
            >
              Reset
            </button>

            <button
              type="submit"
              disabled={pending || projectedStock < 0}
              className={cn(
                "flex h-10 min-w-36 items-center justify-center gap-2 rounded-lg px-5 text-sm font-semibold text-white transition disabled:cursor-not-allowed disabled:opacity-50",
                isIncrement
                  ? "bg-emerald-600 hover:bg-emerald-700"
                  : "bg-red-600 hover:bg-red-700",
              )}
            >
              {isIncrement ? <ArrowUp size={16} /> : <ArrowDown size={16} />}
              {pending
                ? "Submitting..."
                : isIncrement
                  ? "Add Stock"
                  : "Remove Stock"}
            </button>
          </div>
        </form>
      </Form>
    </DialogContent>
  );
}

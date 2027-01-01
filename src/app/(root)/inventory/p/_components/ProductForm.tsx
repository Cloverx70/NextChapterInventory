"use client";

import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch, type UseFormReturn } from "react-hook-form";
import { z } from "zod";

import FilePicker from "@/components/ui/filePicker";
import { SimpleSelect } from "@/components/simpleSelect";
import { Button } from "@/components/ui/button";
import {
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { getCategories } from "../../c/action";
import { Product, ProductInput } from "@/types/inventory";

const MAX_SIZE = 5 * 1024 * 1024;
const ACCEPTED_TYPES = ["image/png", "image/jpeg", "image/webp"];

const schema = z
  .object({
    title: z.string().trim().min(2, "Title is required").max(180),
    sku: z.string().trim().min(2, "SKU is required").max(120),
    costPrice: z.number().min(0),
    sellingPrice: z.number().min(0.01),
    currency: z.enum(["$", "€"]),
    status: z.enum(["active", "inactive"]),
    categoryId: z.string().nullable().optional(),
    image: z
      .instanceof(File)
      .optional()
      .refine((file) => !file || file.size <= MAX_SIZE, "Max file size is 5MB")
      .refine(
        (file) => !file || ACCEPTED_TYPES.includes(file.type),
        "Only PNG/JPG/WEBP images are allowed",
      ),
    removeImage: z.boolean().optional(),
  })
  .refine((value) => value.sellingPrice >= value.costPrice, {
    path: ["sellingPrice"],
    message: "Selling price cannot be lower than cost price",
  });

export type ProductFormValues = z.infer<typeof schema>;

export default function ProductForm({
  mode,
  product,
  pending,
  onSubmit,
}: {
  mode: "create" | "edit";
  product?: Product;
  pending: boolean;
  onSubmit: (input: ProductInput, image?: File) => void;
}) {
  const categories = useQuery({
    queryKey: ["CATEGORIES_SELECT"],
    queryFn: () => getCategories("", 100, 1),
    staleTime: 60_000,
  });

  const defaults = useMemo<ProductFormValues>(
    () => ({
      title: product?.title ?? "",
      sku: product?.sku ?? "",
      costPrice: product?.costPrice ?? 0,
      sellingPrice: product?.sellingPrice ?? 0,
      currency: product?.currency ?? "$",
      status: product?.status ?? "active",
      categoryId: product?.categoryId ?? null,
      image: undefined,
      removeImage: false,
    }),
    [product],
  );

  const form = useForm<ProductFormValues>({
    resolver: zodResolver(schema),
    defaultValues: defaults,
  });

  const costPrice = useWatch({ control: form.control, name: "costPrice" }) ?? 0;
  const sellingPrice =
    useWatch({ control: form.control, name: "sellingPrice" }) ?? 0;
  const currency = useWatch({ control: form.control, name: "currency" }) ?? "$";
  const unitProfit = Math.max(0, sellingPrice - costPrice);
  const margin = sellingPrice > 0 ? (unitProfit / sellingPrice) * 100 : 0;

  return (
    <DialogContent className="max-h-[92vh] overflow-y-auto border-border bg-white sm:max-w-2xl">
      <DialogHeader>
        <DialogTitle>
          {mode === "create" ? "Create Product" : "Edit Product"}
        </DialogTitle>
        <DialogDescription>
          Cost is what the business paid. Selling price is what the customer
          pays. Profit and margin are calculated automatically.
        </DialogDescription>
      </DialogHeader>

      <Form {...form}>
        <form
          className="space-y-5"
          onSubmit={form.handleSubmit((values) => {
            const { image, removeImage, ...input } = values;
            onSubmit(
              {
                ...input,
                categoryId: input.categoryId || null,
                removeImage,
              },
              image,
            );
          })}
        >
          <FormField
            control={form.control}
            name="image"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Cover image</FormLabel>
                <FormControl>
                  <FilePicker
                    file={field.value}
                    url={product?.ImageURL ?? undefined}
                    onFileSelect={(file) => {
                      field.onChange(file);
                      form.setValue("removeImage", false, {
                        shouldDirty: true,
                      });
                    }}
                    onRemove={() => {
                      field.onChange(undefined);
                      form.setValue("removeImage", true, { shouldDirty: true });
                    }}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <div className="grid gap-4 sm:grid-cols-2">
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Title</FormLabel>
                  <FormControl>
                    <Input {...field} placeholder="Book title" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="sku"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>SKU</FormLabel>
                  <FormControl>
                    <Input {...field} placeholder="BOOK-001" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <FormField
              control={form.control}
              name="categoryId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Category</FormLabel>
                  <FormControl>
                    <SimpleSelect
                      searchBar
                      value={field.value || "none"}
                      onChange={(value) => {
                        console.log("Selected category:", value);
                        field.onChange(value === "none" ? null : value);
                      }}
                      placeholder="Select category"
                      options={[
                        { value: "none", label: "No category" },
                        ...(categories.data?.categories ?? []).map(
                          (category) => ({
                            value: category.id,
                            label: category.name,
                          }),
                        ),
                      ]}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {mode === "edit" ? (
              <FormField
                control={form.control}
                name="status"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Availability</FormLabel>
                    <FormControl>
                      <SimpleSelect
                        searchBar={false}
                        value={field.value}
                        onChange={field.onChange}
                        placeholder="Select status"
                        options={[
                          { value: "active", label: "Active" },
                          { value: "inactive", label: "Inactive" },
                        ]}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            ) : (
              <div className="rounded-xl border border-border/70 bg-soft-bg px-4 py-3">
                <p className="text-xs font-semibold text-primary-text">
                  Availability
                </p>
                <p className="mt-1 text-xs leading-5 text-secondary-text">
                  New products use the current backend availability policy. You
                  can explicitly activate or deactivate them from Edit.
                </p>
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-border/70 bg-custom-primary-bg p-4 sm:p-5">
            <div className="grid gap-4 sm:grid-cols-[1fr_1fr_140px]">
              <NumberField
                form={form}
                name="costPrice"
                label="Cost price"
                min={0}
                step={0.01}
              />
              <NumberField
                form={form}
                name="sellingPrice"
                label="Selling price"
                min={0.01}
                step={0.01}
              />
              <FormField
                control={form.control}
                name="currency"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Currency</FormLabel>
                    <FormControl>
                      <SimpleSelect
                        searchBar={false}
                        value={field.value}
                        onChange={field.onChange}
                        placeholder="Currency"
                        options={[
                          { value: "$", label: "USD ($)" },
                          { value: "€", label: "EUR (€)" },
                        ]}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3 border-t border-border/70 pt-4">
              <Metric
                label="Unit profit"
                value={`${currency}${unitProfit.toFixed(2)}`}
              />
              <Metric label="Gross margin" value={`${margin.toFixed(1)}%`} />
            </div>
          </div>

          <div className="rounded-xl bg-soft-bg px-4 py-3 text-xs leading-5 text-secondary-text">
            “Low stock” and “Out of stock” are derived from stock on hand and
            the threshold. They are not manually editable product statuses
            anymore.
          </div>

          <Button
            type="submit"
            disabled={pending}
            className="w-full bg-primary text-white hover:bg-primary-hover"
          >
            {pending
              ? "Saving…"
              : mode === "create"
                ? "Create product"
                : "Save changes"}
          </Button>
        </form>
      </Form>
    </DialogContent>
  );
}

function NumberField({
  form,
  name,
  label,
  min,
  step,
}: {
  form: UseFormReturn<ProductFormValues>;
  name: "costPrice" | "sellingPrice";
  label: string;
  min: number;
  step: number;
}) {
  return (
    <FormField
      control={form.control}
      name={name}
      render={({ field }) => (
        <FormItem>
          <FormLabel>{label}</FormLabel>
          <FormControl>
            <Input
              type="number"
              min={min}
              step={step}
              value={field.value ?? ""}
              onChange={(event) =>
                field.onChange(
                  event.target.value === ""
                    ? undefined
                    : Number(event.target.value),
                )
              }
            />
          </FormControl>
          <FormMessage />
        </FormItem>
      )}
    />
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-secondary-text">
        {label}
      </p>
      <p className="mt-1 text-lg font-semibold text-primary-text">{value}</p>
    </div>
  );
}

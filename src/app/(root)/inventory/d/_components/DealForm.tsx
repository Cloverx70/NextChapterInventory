"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch, type UseFormReturn } from "react-hook-form";
import { Plus, Trash2 } from "lucide-react";
import { z } from "zod";

import { SimpleSelect } from "@/components/simpleSelect";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { getCategories } from "../../c/action";
import { Deal, DealInput, DealScope, DealType } from "@/types/inventory";
import { getProducts } from "../../p/action";

const schema = z
  .object({
    title: z.string().trim().min(2).max(120),
    description: z.string().trim().max(500).optional(),
    type: z.enum([
      "PERCENT_OFF",
      "AMOUNT_OFF",
      "BOGO",
      "QUANTITY_PRICE",
      "PROMO_CODE",
      "CART_THRESHOLD",
    ]),
    scope: z.enum(["products", "categories", "cart"]),
    targetIds: z.array(z.string()),
    priority: z.number().int().min(0).max(999),
    status: z.enum(["draft", "active", "paused"]),
    stackable: z.boolean(),
    start: z.string().optional(),
    end: z.string().optional(),
    config: z.record(z.string(), z.any()),
  })
  .superRefine((data, ctx) => {
    if (data.start && data.end && new Date(data.end) < new Date(data.start)) {
      ctx.addIssue({
        code: "custom",
        path: ["end"],
        message: "End date must be after start date",
      });
    }

    if (
      data.scope !== "cart" &&
      data.type !== "BOGO" &&
      data.targetIds.length === 0
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["targetIds"],
        message: "Select at least one target",
      });
    }

    if (data.type === "QUANTITY_PRICE" && data.targetIds.length !== 1) {
      ctx.addIssue({
        code: "custom",
        path: ["targetIds"],
        message: "Select exactly one product",
      });
    }

    const c = data.config;
    const number = (key: string) => Number(c[key]);

    if (data.type === "PERCENT_OFF") {
      if (!(number("percent") > 0 && number("percent") <= 100))
        ctx.addIssue({
          code: "custom",
          path: ["config", "percent"],
          message: "Percent must be between 0 and 100",
        });
    }

    if (data.type === "AMOUNT_OFF") {
      if (!(number("amount") > 0))
        ctx.addIssue({
          code: "custom",
          path: ["config", "amount"],
          message: "Amount must be greater than zero",
        });
    }

    if (data.type === "PROMO_CODE") {
      if (String(c.code ?? "").trim().length < 3)
        ctx.addIssue({
          code: "custom",
          path: ["config", "code"],
          message: "Code must be at least 3 characters",
        });
      if (!(number("percent") > 0 && number("percent") <= 100))
        ctx.addIssue({
          code: "custom",
          path: ["config", "percent"],
          message: "Percent must be between 0 and 100",
        });
    }

    if (data.type === "CART_THRESHOLD") {
      if (!(number("minimumSubtotal") > 0))
        ctx.addIssue({
          code: "custom",
          path: ["config", "minimumSubtotal"],
          message: "Minimum subtotal is required",
        });
      if (!(number("percent") > 0 && number("percent") <= 100))
        ctx.addIssue({
          code: "custom",
          path: ["config", "percent"],
          message: "Percent must be between 0 and 100",
        });
    }

    if (data.type === "BOGO") {
      for (const key of ["buyProductId", "getProductId"]) {
        if (!String(c[key] ?? ""))
          ctx.addIssue({
            code: "custom",
            path: ["config", key],
            message: "Select a product",
          });
      }
      if (!(number("buyQty") >= 1))
        ctx.addIssue({
          code: "custom",
          path: ["config", "buyQty"],
          message: "Minimum is 1",
        });
      if (!(number("getQty") >= 1))
        ctx.addIssue({
          code: "custom",
          path: ["config", "getQty"],
          message: "Minimum is 1",
        });
      if (!(number("getPercentOff") >= 0 && number("getPercentOff") <= 100))
        ctx.addIssue({
          code: "custom",
          path: ["config", "getPercentOff"],
          message: "Percent must be 0–100",
        });
    }

    if (data.type === "QUANTITY_PRICE") {
      const tiers = Array.isArray(c.tiers) ? c.tiers : [];
      if (tiers.length === 0)
        ctx.addIssue({
          code: "custom",
          path: ["config", "tiers"],
          message: "Add at least one tier",
        });
    }
  });

export type DealFormValues = z.infer<typeof schema>;

function defaultConfig(type: DealType): Record<string, unknown> {
  switch (type) {
    case "PERCENT_OFF":
      return { percent: 10 };
    case "AMOUNT_OFF":
      return { amount: 5, currency: "$" };
    case "BOGO":
      return {
        buyProductId: "",
        buyQty: 1,
        getProductId: "",
        getQty: 1,
        getPercentOff: 100,
      };
    case "QUANTITY_PRICE":
      return { tiers: [{ minQty: 2, unitPrice: 1 }] };
    case "PROMO_CODE":
      return { code: "", percent: 10 };
    case "CART_THRESHOLD":
      return { minimumSubtotal: 50, currency: "$", percent: 10 };
  }
}

function forcedScope(type: DealType): DealScope | null {
  if (type === "BOGO" || type === "QUANTITY_PRICE") return "products";
  if (type === "AMOUNT_OFF" || type === "CART_THRESHOLD") return "cart";
  return null;
}

export default function DealForm({
  deal,
  pending,
  onSubmit,
  submitLabel,
}: {
  deal?: Deal;
  pending: boolean;
  onSubmit: (input: DealInput) => void;
  submitLabel: string;
}) {
  const initialType = deal?.type ?? "PERCENT_OFF";
  const form = useForm<DealFormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      title: deal?.title ?? "",
      description: deal?.description ?? "",
      type: initialType,
      scope: deal?.scope ?? "products",
      targetIds: deal?.targetIds ?? [],
      priority: deal?.priority ?? 0,
      status: deal?.status ?? "draft",
      stackable: deal?.stackable ?? false,
      start: toInputDate(deal?.start),
      end: toInputDate(deal?.end),
      config: deal?.config ?? defaultConfig(initialType),
    },
  });

  const type = useWatch({ control: form.control, name: "type" });
  const scope = useWatch({ control: form.control, name: "scope" });
  const previousType = useRef(type);

  const products = useQuery({
    queryKey: ["PRODUCTS_DEAL_SELECT"],
    queryFn: () => getProducts("", 100, 1),
    staleTime: 60_000,
  });
  const categories = useQuery({
    queryKey: ["CATEGORIES_DEAL_SELECT"],
    queryFn: () => getCategories("", 100, 1),
    staleTime: 60_000,
  });

  useEffect(() => {
    if (previousType.current === type) return;
    previousType.current = type;
    form.setValue("config", defaultConfig(type), { shouldDirty: true });
    form.setValue("targetIds", [], { shouldDirty: true });
    const force = forcedScope(type);
    if (force) form.setValue("scope", force, { shouldDirty: true });
  }, [type, form]);

  const force = forcedScope(type);
  const targets =
    scope === "products"
      ? (products.data?.products ?? []).map((item) => ({
          id: item.id,
          label: item.title,
        }))
      : scope === "categories"
        ? (categories.data?.categories ?? []).map((item) => ({
            id: item.id,
            label: item.name,
          }))
        : [];

  return (
    <Form {...form}>
      <form
        className="space-y-5"
        onSubmit={form.handleSubmit((values) =>
          onSubmit({
            ...values,
            description: values.description || undefined,
            start: values.start || null,
            end: values.end || null,
          }),
        )}
      >
        <Card className="border-border/70 bg-white shadow-sm">
          <CardHeader>
            <CardTitle>Promotion rule</CardTitle>
            <CardDescription>
              Choose the rule first. The form only shows fields that actually
              affect that rule.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-5 md:grid-cols-2">
            <TextField
              form={form}
              name="title"
              label="Deal title"
              placeholder="Weekend psychology sale"
            />
            <FormField
              control={form.control}
              name="type"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Rule type</FormLabel>
                  <FormControl>
                    <SimpleSelect
                      searchBar={false}
                      value={field.value}
                      onChange={field.onChange}
                      placeholder="Rule type"
                      options={[
                        { value: "PERCENT_OFF", label: "Percent off" },
                        { value: "AMOUNT_OFF", label: "Amount off cart" },
                        { value: "BOGO", label: "Buy X, get Y" },
                        { value: "QUANTITY_PRICE", label: "Quantity pricing" },
                        { value: "PROMO_CODE", label: "Promo code" },
                        { value: "CART_THRESHOLD", label: "Cart threshold" },
                      ]}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="md:col-span-2">
              <TextField
                form={form}
                name="description"
                label="Internal description"
                placeholder="Optional note for staff"
              />
            </div>
          </CardContent>
        </Card>

        <Card className="border-border/70 bg-white shadow-sm">
          <CardHeader>
            <CardTitle>Targeting</CardTitle>
            <CardDescription>
              Targets are stored as real product/category relations. No
              duplicate scopeIds JSON is persisted.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <FormField
              control={form.control}
              name="scope"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Applies to</FormLabel>
                  <FormControl>
                    <SimpleSelect
                      searchBar={false}
                      disabled={!!force}
                      value={field.value}
                      onChange={(value) => {
                        field.onChange(value);
                        form.setValue("targetIds", [], { shouldDirty: true });
                      }}
                      placeholder="Scope"
                      options={[
                        { value: "products", label: "Selected products" },
                        { value: "categories", label: "Selected categories" },
                        { value: "cart", label: "Whole cart" },
                      ]}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {scope !== "cart" && type !== "BOGO" && (
              <FormField
                control={form.control}
                name="targetIds"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                      {scope === "products" ? "Products" : "Categories"}
                    </FormLabel>
                    <FormControl>
                      <TargetPicker
                        options={targets}
                        value={field.value}
                        onChange={field.onChange}
                        single={type === "QUANTITY_PRICE"}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}

            {type === "BOGO" && (
              <p className="rounded-xl bg-soft-bg p-3 text-xs text-secondary-text">
                BOGO targets are defined by the Buy Product and Get Product
                fields below, so there is no second target selector.
              </p>
            )}
          </CardContent>
        </Card>

        <Card className="border-border/70 bg-white shadow-sm">
          <CardHeader>
            <CardTitle>Rule configuration</CardTitle>
            <CardDescription>
              These values are the actual promotion logic. Display summaries are
              generated from them.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ConfigFields
              form={form}
              type={type}
              products={products.data?.products ?? []}
            />
          </CardContent>
        </Card>

        <Card className="border-border/70 bg-white shadow-sm">
          <CardHeader>
            <CardTitle>Lifecycle</CardTitle>
            <CardDescription>
              Draft keeps the deal safely unpublished. Active deals still obey
              their schedule.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-5 md:grid-cols-2">
            <FormField
              control={form.control}
              name="status"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Status</FormLabel>
                  <FormControl>
                    <SimpleSelect
                      searchBar={false}
                      value={field.value}
                      onChange={field.onChange}
                      placeholder="Status"
                      options={[
                        { value: "draft", label: "Draft" },
                        { value: "active", label: "Active" },
                        { value: "paused", label: "Paused" },
                      ]}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <NumberField
              form={form}
              name="priority"
              label="Priority"
              min={0}
              step={1}
            />
            <TextField
              form={form}
              name="start"
              label="Start date"
              type="date"
            />
            <TextField form={form} name="end" label="End date" type="date" />
            <FormField
              control={form.control}
              name="stackable"
              render={({ field }) => (
                <FormItem className="md:col-span-2 flex items-center justify-between rounded-xl border border-border/70 p-4">
                  <div>
                    <FormLabel>Allow stacking</FormLabel>
                    <p className="mt-1 text-xs text-secondary-text">
                      When enabled, the pricing engine may combine this rule
                      with other stackable rules.
                    </p>
                  </div>
                  <FormControl>
                    <Switch
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                  </FormControl>
                </FormItem>
              )}
            />
          </CardContent>
        </Card>

        <div className="sticky bottom-0 z-10 flex justify-end border-t border-border bg-custom-primary-bg/95 py-3 backdrop-blur">
          <Button
            type="submit"
            disabled={pending}
            className="w-full bg-primary text-white hover:bg-primary-hover sm:w-auto sm:min-w-40"
          >
            {pending ? "Saving…" : submitLabel}
          </Button>
        </div>
      </form>
    </Form>
  );
}

function ConfigFields({
  form,
  type,
  products,
}: {
  form: UseFormReturn<DealFormValues>;
  type: DealType;
  products: Array<{ id: string; title: string }>;
}) {
  if (type === "PERCENT_OFF")
    return (
      <NumberField
        form={form}
        name={"config.percent" as never}
        label="Percent off"
        min={0.01}
        max={100}
        step={0.01}
      />
    );
  if (type === "AMOUNT_OFF")
    return (
      <div className="grid gap-4 sm:grid-cols-2">
        <NumberField
          form={form}
          name={"config.amount" as never}
          label="Amount off"
          min={0.01}
          step={0.01}
        />
        <CurrencyField form={form} name={"config.currency" as never} />
      </div>
    );
  if (type === "PROMO_CODE")
    return (
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField
          form={form}
          name={"config.code" as never}
          label="Promo code"
          placeholder="SAVE10"
          transform={(v) => v.toUpperCase()}
        />
        <NumberField
          form={form}
          name={"config.percent" as never}
          label="Percent off"
          min={0.01}
          max={100}
          step={0.01}
        />
      </div>
    );
  if (type === "CART_THRESHOLD")
    return (
      <div className="grid gap-4 sm:grid-cols-3">
        <NumberField
          form={form}
          name={"config.minimumSubtotal" as never}
          label="Minimum subtotal"
          min={0.01}
          step={0.01}
        />
        <CurrencyField form={form} name={"config.currency" as never} />
        <NumberField
          form={form}
          name={"config.percent" as never}
          label="Percent off"
          min={0.01}
          max={100}
          step={0.01}
        />
      </div>
    );
  if (type === "BOGO")
    return (
      <div className="grid gap-4 sm:grid-cols-2">
        <ProductSelect
          form={form}
          name={"config.buyProductId" as never}
          label="Buy product"
          products={products}
        />
        <NumberField
          form={form}
          name={"config.buyQty" as never}
          label="Buy quantity"
          min={1}
          step={1}
        />
        <ProductSelect
          form={form}
          name={"config.getProductId" as never}
          label="Get product"
          products={products}
        />
        <NumberField
          form={form}
          name={"config.getQty" as never}
          label="Get quantity"
          min={1}
          step={1}
        />
        <NumberField
          form={form}
          name={"config.getPercentOff" as never}
          label="Get item percent off (100 = free)"
          min={0}
          max={100}
          step={0.01}
        />
      </div>
    );
  return <QuantityTiers form={form} />;
}

function QuantityTiers({ form }: { form: UseFormReturn<DealFormValues> }) {
  const tiers = useWatch({
    control: form.control,
    name: "config.tiers" as never,
  }) as Array<{ minQty: number; unitPrice: number }> | undefined;
  const value = Array.isArray(tiers) ? tiers : [];
  const set = (next: Array<{ minQty: number; unitPrice: number }>) =>
    form.setValue("config.tiers" as never, next as never, {
      shouldDirty: true,
    });
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <div>
          <p className="font-medium">Quantity tiers</p>
          <p className="text-xs text-secondary-text">
            Each tier replaces the unit selling price once its minimum quantity
            is reached.
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          onClick={() =>
            set([
              ...value,
              {
                minQty: Math.max(2, (value.at(-1)?.minQty ?? 1) + 1),
                unitPrice: 1,
              },
            ])
          }
        >
          <Plus className="size-4" /> Add tier
        </Button>
      </div>
      {value.map((tier, index) => (
        <div
          key={index}
          className="grid gap-3 rounded-xl border border-border/70 p-4 sm:grid-cols-[1fr_1fr_auto]"
        >
          <Input
            type="number"
            min={2}
            step={1}
            value={tier.minQty}
            onChange={(e) =>
              set(
                value.map((item, i) =>
                  i === index
                    ? { ...item, minQty: Number(e.target.value) }
                    : item,
                ),
              )
            }
          />
          <Input
            type="number"
            min={0.01}
            step={0.01}
            value={tier.unitPrice}
            onChange={(e) =>
              set(
                value.map((item, i) =>
                  i === index
                    ? { ...item, unitPrice: Number(e.target.value) }
                    : item,
                ),
              )
            }
          />
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={() => set(value.filter((_, i) => i !== index))}
          >
            <Trash2 className="size-4" />
          </Button>
        </div>
      ))}
    </div>
  );
}

function TargetPicker({
  options,
  value,
  onChange,
  single = false,
}: {
  options: Array<{ id: string; label: string }>;
  value: string[];
  onChange: (value: string[]) => void;
  single?: boolean;
}) {
  const [search, setSearch] = useState("");
  const filtered = useMemo(
    () =>
      options.filter((item) =>
        item.label.toLowerCase().includes(search.toLowerCase()),
      ),
    [options, search],
  );
  return (
    <div className="rounded-xl border border-border/70">
      <div className="border-b border-border/70 p-2">
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search targets…"
        />
      </div>
      <div className="max-h-56 overflow-y-auto p-2">
        {filtered.map((item) => {
          const checked = value.includes(item.id);
          return (
            <label
              key={item.id}
              className="flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2 text-sm hover:bg-soft-bg"
            >
              <input
                type={single ? "radio" : "checkbox"}
                checked={checked}
                onChange={() =>
                  onChange(
                    single
                      ? [item.id]
                      : checked
                        ? value.filter((id) => id !== item.id)
                        : [...value, item.id],
                  )
                }
              />
              <span className="truncate">{item.label}</span>
            </label>
          );
        })}
        {filtered.length === 0 && (
          <p className="p-3 text-sm text-secondary-text">No targets found.</p>
        )}
      </div>
    </div>
  );
}

function ProductSelect({
  form,
  name,
  label,
  products,
}: {
  form: UseFormReturn<DealFormValues>;
  name: never;
  label: string;
  products: Array<{ id: string; title: string }>;
}) {
  return (
    <FormField
      control={form.control}
      name={name}
      render={({ field }) => (
        <FormItem>
          <FormLabel>{label}</FormLabel>
          <FormControl>
            <SimpleSelect
              searchBar
              value={(field.value as string) || "none"}
              onChange={(value) =>
                field.onChange(value === "none" ? "" : value)
              }
              placeholder={label}
              options={[
                { value: "none", label: "Select product" },
                ...products.map((p) => ({ value: p.id, label: p.title })),
              ]}
            />
          </FormControl>
          <FormMessage />
        </FormItem>
      )}
    />
  );
}

function CurrencyField({
  form,
  name,
}: {
  form: UseFormReturn<DealFormValues>;
  name: never;
}) {
  return (
    <FormField
      control={form.control}
      name={name}
      render={({ field }) => (
        <FormItem>
          <FormLabel>Currency</FormLabel>
          <FormControl>
            <SimpleSelect
              searchBar={false}
              value={(field.value as string) || "$"}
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
  );
}

function NumberField({
  form,
  name,
  label,
  min,
  max,
  step,
}: {
  form: UseFormReturn<DealFormValues>;
  name: any;
  label: string;
  min: number;
  max?: number;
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
              max={max}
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

function TextField({
  form,
  name,
  label,
  placeholder,
  type = "text",
  transform,
}: {
  form: UseFormReturn<DealFormValues>;
  name: any;
  label: string;
  placeholder?: string;
  type?: string;
  transform?: (value: string) => string;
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
              {...field}
              type={type}
              placeholder={placeholder}
              value={field.value ?? ""}
              onChange={(e) =>
                field.onChange(
                  transform ? transform(e.target.value) : e.target.value,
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

function toInputDate(value?: string | null) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toISOString().slice(0, 10);
}

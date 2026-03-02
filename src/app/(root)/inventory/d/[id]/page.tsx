"use client";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldGroup,
  FieldLabel,
  FieldTitle,
} from "@/components/ui/field";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { GetDeal, UpdateDeal } from "../action";
import { ZodIssueCode, z } from "zod";
import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { Button } from "@/components/ui/button";
import { DealConfigSwitcher } from "../_components/DealConfigSwitcher";
import { FaPen } from "react-icons/fa6";
import { FaSave } from "react-icons/fa";
import { Input } from "@/components/ui/input";
import { IoCloseSharp } from "react-icons/io5";
import { SimpleSelect } from "@/components/simpleSelect";
import { Switch } from "@/components/ui/switch";
import { toDateInput } from "@/lib/utils";
import toaster from "@/components/ui/toaster";
import { useForm } from "react-hook-form";
import { useParams } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";

export const DealTypeEnum = z.enum([
  "BOGO",
  "PERCENT_OFF",
  "PROMO_CODE",
  "QUANTITY_PRICE",
  "AMOUNT_OFF",
  "CART_THRESHOLD",
]);
export const DealScopeEnum = z.enum(["products", "categories", "cart"]);
export const DealStatusEnum = z.enum(["active", "paused"]);

// ✅ your base (fixed uuid)
export const BaseSchema = z
  .object({
    title: z.string().min(1).max(120).optional(),
    benefit: z.string().min(1).optional(),
    trigger: z.string().min(1).optional(),
    scope: DealScopeEnum,
    scopeIds: z.array(z.uuid()).optional(),
    priority: z.number().int().min(0).max(999),
    status: DealStatusEnum,
    allowWithOtherDeals: z.boolean(),
    allowWithPromoCodes: z.boolean(),
    start: z.string().optional(),
    end: z.string().optional(),
  })
  .refine(
    (data) =>
      !data.start || !data.end || new Date(data.end) >= new Date(data.start),
    {
      path: ["end"],
      message: "End date must be after start date",
    },
  );

/* -------------------- CONFIG SCHEMAS -------------------- */

export const PercentOffConfigSchema = z.object({
  percent: z.number().min(0.01).max(100),
});

export const PromoCodeConfigSchema = z.object({
  code: z.string().min(3),
  benefit: PercentOffConfigSchema,
});

export const QuantityPriceConfigSchema = z.object({
  tiers: z.array(
    z.object({
      minQty: z.number().int().min(2),
      price: z.number().min(0.01),
      currency: z.enum(["$", "€"]),
    }),
  ),
});

export const BogoConfigSchema = z.object({
  buyProductId: z.uuid(),
  getProductId: z.uuid(),
  buyQty: z.number().int().min(1),
  getQty: z.number().int().min(1),
  getPercentOff: z.number().min(0).max(100).optional(),
});

export const EditDealSchema = z.discriminatedUnion("type", [
  BaseSchema.extend({
    type: z.literal("BOGO"),
    config: BogoConfigSchema,
  }),

  BaseSchema.extend({
    type: z.literal("PERCENT_OFF"),
    config: PercentOffConfigSchema,
  }),

  BaseSchema.extend({
    type: z.literal("PROMO_CODE"),
    config: PromoCodeConfigSchema,
  }),

  BaseSchema.extend({
    type: z.literal("QUANTITY_PRICE"),
    config: QuantityPriceConfigSchema,
  }),

  BaseSchema.extend({
    type: z.literal("AMOUNT_OFF"),
    config: z.object({}),
  }),

  BaseSchema.extend({
    type: z.literal("CART_THRESHOLD"),
    config: z.object({}),
  }),
]);

export type EditDealInputs = z.infer<typeof EditDealSchema>;

export default function DynamicDealPage() {
  const params = useParams<{ id: string }>();
  const id = params.id;

  const client = useQueryClient();

  const [EditMode, setEditMode] = useState(false);

  const { data: Deal } = useQuery({
    queryKey: ["DEAL", id],
    queryFn: () => GetDeal(id),
  });

  const EditDealForm = useForm<EditDealInputs>({
    resolver: zodResolver(EditDealSchema),
    defaultValues: {
      title: "",
      benefit: "",
      trigger: "",
      type: "BOGO",
      config: {
        buyProductId: "",
        getProductId: "",
        buyQty: 1,
        getQty: 1,
        getPercentOff: 100,
      },
      scope: "products",
      scopeIds: [],
      priority: 0,
      status: "paused",
      allowWithOtherDeals: false,
      allowWithPromoCodes: false,
      start: undefined,
      end: undefined,
    },
  });

  useEffect(() => {
    if (!Deal) return;

    EditDealForm.reset({
      title: Deal.title ?? "",
      benefit: Deal.benefit ?? "",
      trigger: Deal.trigger ?? "",
      type: Deal.type as never,
      config: Deal.config ?? {},
      scope: Deal.scope as never,
      scopeIds: Deal.scopeIds ?? [],
      priority: Deal.priority ?? 0,
      status: Deal.status as never,
      allowWithOtherDeals: !!Deal.allowWithOtherDeals,
      allowWithPromoCodes: !!Deal.allowWithPromoCodes,
      start: toDateInput(Deal.start),
      end: toDateInput(Deal.end),
    });
  }, [Deal]);

  const IsDirtyField = EditDealForm.formState.dirtyFields;

  const { mutate: MutateUpdateDeal, isPending } = useMutation({
    mutationFn: (data: EditDealInputs) =>
      UpdateDeal(
        id,
        data.type,
        IsDirtyField.title ? data.title : undefined,
        IsDirtyField.benefit ? data.benefit : undefined,
        IsDirtyField.trigger ? data.trigger : undefined,
        IsDirtyField.scope ? data.scope : undefined,
        IsDirtyField.scopeIds ? data.scopeIds : undefined,
        IsDirtyField.priority ? data.priority : undefined,
        IsDirtyField.status ? data.status : undefined,
        IsDirtyField.allowWithOtherDeals ? data.allowWithOtherDeals : undefined,
        IsDirtyField.allowWithPromoCodes ? data.allowWithPromoCodes : undefined,
        IsDirtyField.start && data.start ? new Date(data.start) : undefined,
        IsDirtyField.end && data.end ? new Date(data.end) : undefined,
        IsDirtyField.config ? data.config : undefined,
      ),
    mutationKey: ["UPDATE-DEAL"],
    onSuccess: () => {
      client.invalidateQueries({ queryKey: ["DEAL"] });
      client.invalidateQueries({ queryKey: ["DEALS_INFINITE"] });

      toaster("Success", "Updated deal successfully");
    },
    onError: (e) => {
      EditDealForm.clearErrors();
      toaster("Error", e.message);
    },
  });

  useEffect(() => {
    console.log(EditDealForm.watch());
  }, [EditDealForm.watch()]);

  return (
    <section className="h-[calc(100vh-140px)] w-full flex flex-col gap-5 min-h-0">
      <Card className="w-full bg-custom-primary-bg border-0">
        <CardHeader className="bg-custom-primary-bg">
          <div className="flex items-start justify-between gap-4">
            <div className="flex flex-col gap-2">
              <CardTitle className="text-primary-text">Edit Deal</CardTitle>
              <CardDescription>
                Update the deal fields and config. (Scrollable form)
              </CardDescription>
            </div>

            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                className="cursor-pointer"
                onClick={() => setEditMode((p) => !p)}
              >
                {EditMode ? <IoCloseSharp size={25} /> : <FaPen />}
              </Button>
            </div>
          </div>
        </CardHeader>
      </Card>

      <Card className="flex-1 min-h-0 overflow-hidden w-full bg-custom-primary-bg border-0">
        <CardContent className="h-full min-h-0 p-0">
          <div className="px-6 h-full min-h-0 overflow-y-auto overflow-x-hidden">
            <Form {...EditDealForm}>
              <form
                onSubmit={EditDealForm.handleSubmit((data) =>
                  MutateUpdateDeal(data),
                )}
                className="w-full flex flex-col gap-6"
              >
                {EditMode && (
                  <div className=" flex items-end justify-end">
                    <Button
                      type="submit"
                      className="bg-primary-text cursor-pointer"
                    >
                      <FaSave />
                    </Button>
                  </div>
                )}
                {/* Row 1 */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <FormField
                    control={EditDealForm.control}
                    name="title"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Title</FormLabel>
                        <FormControl>
                          <Input
                            {...field}
                            type="text"
                            placeholder="Title"
                            value={field.value ?? ""}
                            disabled={!EditMode}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={EditDealForm.control}
                    name="type"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Type</FormLabel>
                        <FormControl>
                          <SimpleSelect
                            searchBar={false}
                            disabled={!EditMode}
                            value={field.value ?? undefined}
                            onChange={(v) => field.onChange(v)}
                            placeholder="Select Type"
                            className="disabled:bg-muted-foreground bg-transparent"
                            options={[
                              { value: "BOGO", label: "BOGO" },
                              { value: "PERCENT_OFF", label: "Percent off" },
                              {
                                value: "QUANTITY_PRICE",
                                label: "Quantity Price",
                              },
                              { value: "PROMO_CODE", label: "Promocode" },
                            ]}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                {/* Row 2 */}
                <div className="w-full">
                  <FormField
                    control={EditDealForm.control}
                    name="benefit"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Benefit</FormLabel>
                        <FormControl>
                          <Input
                            {...field}
                            type="text"
                            placeholder="Benefit"
                            value={field.value ?? ""}
                            disabled={!EditMode}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                {/* Row 3 */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <FormField
                    control={EditDealForm.control}
                    name="scope"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Scope</FormLabel>
                        <FormControl>
                          <SimpleSelect
                            searchBar={false}
                            disabled={
                              !EditMode ||
                              EditDealForm.getValues("type") === "BOGO"
                            }
                            value={field.value ?? undefined}
                            onChange={(v) => field.onChange(v)}
                            placeholder="Select Type"
                            className="disabled:bg-muted-foreground bg-custom-primary-bg"
                            options={[
                              { value: "products", label: "Products" },
                              { value: "categories", label: "Categories" },
                              { value: "cart", label: "Cart" },
                            ]}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {EditDealForm.getValues("type") !== "BOGO" && (
                    <FormField
                      control={EditDealForm.control}
                      name="scopeIds"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Scope Ids</FormLabel>
                          <FormControl>
                            <Input
                              {...field}
                              type="text"
                              placeholder="Scope Ids"
                              value={field.value ?? ""}
                              disabled={!EditMode}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  )}
                </div>

                {/* Row 4 */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <FormField
                    control={EditDealForm.control}
                    name="trigger"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Trigger</FormLabel>
                        <FormControl>
                          <Input
                            {...field}
                            type="text"
                            placeholder="Trigger"
                            value={field.value ?? ""}
                            disabled={!EditMode}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={EditDealForm.control}
                    name="priority"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Priority</FormLabel>
                        <FormControl>
                          <Input
                            {...field}
                            type="number"
                            placeholder="Priority"
                            value={field.value ?? 1}
                            disabled={!EditMode}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                {/* Row 5 */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    {/* ✅ Optional: make this responsive (prevents horizontal overflow on small screens) */}

                    <FormField
                      control={EditDealForm.control}
                      name="allowWithPromoCodes"
                      render={({ field }) => (
                        <FormItem>
                          <FormControl>
                            <FieldGroup className="w-full">
                              <FieldLabel htmlFor="switch-promos">
                                <Field orientation="horizontal">
                                  <FieldContent>
                                    <FieldTitle>
                                      Allow with promocodes
                                    </FieldTitle>
                                    <FieldDescription>
                                      Focus is shared across devices, and turns
                                      off when you leave the app.
                                    </FieldDescription>
                                  </FieldContent>
                                  <Switch
                                    checked={field.value}
                                    disabled={!EditMode}
                                    onCheckedChange={(v) => field.onChange(v)}
                                    id="switch-promos"
                                  />
                                </Field>
                              </FieldLabel>
                            </FieldGroup>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={EditDealForm.control}
                      name="allowWithOtherDeals"
                      render={({ field }) => (
                        <FormItem>
                          <FormControl>
                            <FieldGroup className="w-full">
                              <FieldLabel htmlFor="switch-other-deals">
                                <Field orientation="horizontal">
                                  <FieldContent>
                                    <FieldTitle>
                                      Allow with other deals
                                    </FieldTitle>
                                    <FieldDescription>
                                      Focus is shared across devices, and turns
                                      off when you leave the app.
                                    </FieldDescription>
                                  </FieldContent>
                                  <Switch
                                    checked={field.value}
                                    disabled={!EditMode}
                                    onCheckedChange={(v) => field.onChange(v)}
                                    id="switch-other-deals"
                                  />
                                </Field>
                              </FieldLabel>
                            </FieldGroup>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <FormField
                    control={EditDealForm.control}
                    name="status"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Status</FormLabel>
                        <FormControl>
                          <SimpleSelect
                            searchBar={false}
                            disabled={!EditMode}
                            value={field.value ?? undefined}
                            onChange={(v) => field.onChange(v)}
                            placeholder="Select Status"
                            className="disabled:bg-muted-foreground bg-custom-primary-bg"
                            options={[
                              { value: "active", label: "Active" },
                              { value: "paused", label: "Paused" },
                            ]}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                {/* Row 6 */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <FormField
                    control={EditDealForm.control}
                    name="start"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Start date</FormLabel>
                        <FormControl>
                          <Input
                            {...field}
                            type="date"
                            placeholder="Start date"
                            value={field.value ?? ""}
                            disabled={!EditMode}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={EditDealForm.control}
                    name="end"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>End date</FormLabel>
                        <FormControl>
                          <Input
                            {...field}
                            type="date"
                            placeholder="End date"
                            value={field.value ?? ""}
                            disabled={!EditMode}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <DealConfigSwitcher
                  editForm={EditDealForm}
                  disabled={!EditMode}
                />

                <div className="h-2" />
              </form>
            </Form>
          </div>
        </CardContent>
      </Card>
    </section>
  );
}

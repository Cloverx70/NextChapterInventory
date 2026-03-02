"use client";

import * as React from "react";

import {
  useWatch,
  type Control,
  type UseFormGetValues,
  type UseFormResetField,
  type UseFormSetValue,
} from "react-hook-form";
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldGroup,
  FieldLabel,
  FieldTitle,
} from "@/components/ui/field";
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";

import type { EditDealInputs } from "../[id]/page";
import { Input } from "@/components/ui/input";
import { useEnsureConfigObject } from "../[id]/useEnsureConfigObject";
import { useMemo, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { GetAllProducts } from "../../p/action";
import { ProductsMultiSelectField } from "../../c/_components/ProductMultiSelectField";
import { DotLoader } from "react-spinners";
import { CustomSwitch } from "@/components/CustomSwitch";
import { SimpleSelect } from "@/components/simpleSelect";
import { useDebounce } from "@/lib/utils";

type Props = {
  control: Control<EditDealInputs>;
  disabled?: boolean;
  setValue?: UseFormSetValue<EditDealInputs>;
  resetField?: UseFormResetField<EditDealInputs>;
  getValues?: UseFormGetValues<EditDealInputs>;
};

export function BogoDealConfigFields({
  control,
  disabled,
  setValue,
  getValues,
}: Props) {
  useEnsureConfigObject<EditDealInputs>(setValue, getValues);

  const [searchQuery, setsearchQuery] = useState("");
  const debouncedQuery = useDebounce(searchQuery, 300);
  const trimmedQuery = useMemo(() => debouncedQuery.trim(), [debouncedQuery]);

  const { data, isLoading: ProductsLoading } = useQuery({
    queryKey: ["PRODUCTS", trimmedQuery],
    queryFn: () => GetAllProducts(trimmedQuery, 900, 1),
  });

  React.useEffect(() => {
    console.log(trimmedQuery);
  }, [trimmedQuery]);

  const percent = useWatch({
    control,
    name: "config.getPercentOff",
  });

  const originalPercentRef = useRef<number | undefined>(undefined);

  React.useEffect(() => {
    if (typeof percent === "number" && percent !== 100) {
      originalPercentRef.current = percent;
    }
  }, [percent]);

  return (
    <div className="w-full flex flex-col gap-5 overflow-hidden ">
      {/* overflow-x-hidden here prevents sideways page growth if a child misbehaves */}

      <div>
        <div className="text-sm font-semibold text-primary-text">
          BOGO Config
        </div>
        <div className="text-xs text-muted-foreground">
          Buy X of a product, get Y of a product (free or discounted).
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 min-w-0 overflow-hidden">
        {/* min-w-0 is critical inside grids to allow children to shrink */}

        <FormField
          control={control}
          name={"config.buyProductId"}
          render={({ field }) => (
            <FormItem className="min-w-0">
              <FormLabel>Buy Product</FormLabel>
              <FormControl>
                <SimpleSelect
                  searchBar={true}
                  setSearchQuery={setsearchQuery}
                  searchQuery={searchQuery}
                  value={field.value ?? "none"}
                  onChange={(v) => field.onChange(v)}
                  placeholder="Select Buy Product"
                  disabled={disabled}
                  type="products"
                  options={
                    ProductsLoading
                      ? [
                          {
                            value: "loading",
                            label: "Loading...",
                            disabled: true,
                          },
                        ]
                      : [
                          { value: "none", label: "None" },
                          ...(data?.products ?? []).map((c) => ({
                            value: c.id,
                            label: c.title,
                            image: c.ImageURL,
                          })),
                        ]
                  }
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={control}
          name={"config.getProductId"}
          render={({ field }) => (
            <FormItem className="min-w-0">
              <FormLabel>Get Product</FormLabel>
              <FormControl>
                <SimpleSelect
                  searchBar={true}
                  setSearchQuery={setsearchQuery}
                  searchQuery={searchQuery}
                  value={field.value ?? "none"}
                  onChange={(v) => field.onChange(v)}
                  placeholder="Select Get Product"
                  disabled={disabled}
                  type={"products"}
                  options={
                    ProductsLoading
                      ? [
                          {
                            value: "loading",
                            label: "Loading...",
                            disabled: true,
                          },
                        ]
                      : [
                          { value: "none", label: "None" },
                          ...(data?.products ?? []).map((c) => ({
                            value: c.id,
                            label: c.title,
                            image: c.ImageURL,
                          })),
                        ]
                  }
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={control}
          name={"config.buyQty"}
          render={({ field }) => (
            <FormItem className="min-w-0">
              <FormLabel>Buy Qty</FormLabel>
              <FormControl>
                <Input
                  type="number"
                  inputMode="numeric"
                  min={1}
                  step="1"
                  value={field.value ?? ""}
                  onChange={(e) =>
                    field.onChange(
                      e.target.value === ""
                        ? undefined
                        : Number(e.target.value),
                    )
                  }
                  disabled={disabled}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={control}
          name={"config.getQty"}
          render={({ field }) => (
            <FormItem className="min-w-0">
              <FormLabel>Get Qty</FormLabel>
              <FormControl>
                <Input
                  type="number"
                  inputMode="numeric"
                  min={1}
                  step="1"
                  value={field.value ?? ""}
                  onChange={(e) =>
                    field.onChange(
                      e.target.value === ""
                        ? undefined
                        : Number(e.target.value),
                    )
                  }
                  disabled={disabled}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className=" min-w-0">
          <FormField
            control={control}
            name={"config.getPercentOff"}
            render={({ field }) => {
              return (
                <FormItem className="flex flex-col gap-5 min-w-0 ">
                  <FormControl>
                    <FieldGroup className="w-full min-w-0">
                      <FieldLabel htmlFor="switch-bogo-percent">
                        <Field orientation="horizontal" className="min-w-0 ">
                          <FieldContent className="w-full flex flex-row justify-between">
                            <div>
                              <FieldTitle>
                                Use percent off for “get” item
                              </FieldTitle>
                              <FieldDescription>
                                If enabled, “get” item gets discounted instead
                                of fully free.
                              </FieldDescription>
                            </div>
                            <CustomSwitch
                              disabled={disabled}
                              checked={field.value !== 100}
                              onCheckedChange={(checked) => {
                                if (!checked) field.onChange(100);
                                else
                                  field.onChange(
                                    originalPercentRef.current ?? 10,
                                  );
                              }}
                            />
                          </FieldContent>
                        </Field>
                      </FieldLabel>
                    </FieldGroup>
                  </FormControl>

                  {field.value !== 100 && (
                    <div className="max-w-xs flex flex-col gap-2 min-w-0">
                      <FormLabel>Get Percent Off</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          inputMode="decimal"
                          min={0.01}
                          max={100}
                          step="0.01"
                          value={field.value ?? ""}
                          onChange={(e) =>
                            field.onChange(
                              e.target.value === ""
                                ? undefined
                                : Number(e.target.value),
                            )
                          }
                          disabled={disabled}
                        />
                      </FormControl>
                      <FormMessage />
                    </div>
                  )}
                </FormItem>
              );
            }}
          />
        </div>
      </div>
    </div>
  );
}

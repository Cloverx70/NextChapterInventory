"use client";

import * as React from "react";

import type {
  Control,
  UseFormGetValues,
  UseFormSetValue,
} from "react-hook-form";
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { IQuantityPriceConfig, QuantityPriceTier } from "../action";

import { Button } from "@/components/ui/button";
import { EditDealInputs } from "../[id]/page";
import { Input } from "@/components/ui/input";
import { useEnsureConfigObject } from "../[id]/useEnsureConfigObject";
import { useWatch } from "react-hook-form";

export type QuantityPriceDealFormValues = {
  config: IQuantityPriceConfig;
};

type Props = {
  control: Control<EditDealInputs>;
  disabled?: boolean;
  setValue?: UseFormSetValue<EditDealInputs>;
  getValues?: UseFormGetValues<EditDealInputs>;
};

export function QuantityPriceConfigFields({
  control,
  disabled,
  setValue,
  getValues,
}: Props) {
  useEnsureConfigObject<EditDealInputs>(setValue, getValues);

  const config = useWatch({ name: "config", control }) as IQuantityPriceConfig;

  const tiers: QuantityPriceTier[] = Array.isArray(config?.tiers)
    ? config.tiers
    : [];

  React.useEffect(() => {
    if (!setValue || !getValues) return;

    const currentTiers = Array.isArray(config?.tiers)
      ? config.tiers
      : undefined;

    if (!currentTiers) {
      setValue(
        "config",
        { ...(config ?? {}), tiers: [] },
        { shouldDirty: false },
      );
      return;
    }

    if (currentTiers.length === 0) {
      setValue(
        "config",
        {
          ...(config ?? {}),
          tiers: [{ minQty: 2, price: 0.01, currency: "$" }],
        },
        { shouldDirty: false },
      );
    }
  }, [config, setValue]);

  function addTier() {
    if (!setValue) return;
    const current = Array.isArray(config?.tiers) ? config.tiers : [];
    setValue(
      "config",
      {
        ...(config ?? {}),
        tiers: [...current, { minQty: 2, price: 0.01, currency: "$" }],
      },
      { shouldDirty: true },
    );
  }

  function removeTier(index: number) {
    if (!setValue) return;
    const current = Array.isArray(config?.tiers) ? config.tiers : [];
    setValue(
      "config",
      { ...(config ?? {}), tiers: current.filter((_, i) => i !== index) },
      { shouldDirty: true },
    );
  }

  return (
    <div className="w-full">
      <div className="mb-3 flex items-start justify-between gap-4">
        <div>
          <div className="text-sm font-semibold text-primary-text">
            Quantity Price Config
          </div>
          <div className="text-xs text-muted-foreground">
            Tiered pricing by minimum quantity (minQty ≥ 2).
          </div>
        </div>

        <Button
          type="button"
          variant="outline"
          onClick={addTier}
          disabled={disabled}
        >
          Add tier
        </Button>
      </div>

      <div className="flex flex-col gap-4">
        {tiers.map((_, i) => (
          <div key={i} className="rounded-xl border p-4">
            <div className="flex items-center justify-between gap-3 mb-4">
              <div className="text-sm font-medium">Tier #{i + 1}</div>
              <Button
                type="button"
                variant="destructive"
                size="sm"
                onClick={() => removeTier(i)}
                disabled={disabled}
              >
                Remove
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <FormField
                control={control}
                name={`config.tiers.${i}.minQty`}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Min Qty</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        inputMode="numeric"
                        min={2}
                        step="1"
                        placeholder="2"
                        value={field.value ?? 2}
                        onChange={(e) => field.onChange(Number(e.target.value))}
                        disabled={disabled}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={control}
                name={`config.tiers.${i}.price`}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Price</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        inputMode="decimal"
                        min={0.01}
                        step="0.01"
                        placeholder="0.01"
                        value={field.value ?? 0.01}
                        onChange={(e) => field.onChange(Number(e.target.value))}
                        disabled={disabled}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={control}
                name={`config.tiers.${i}.currency`}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Currency</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="$ or €"
                        value={field.value ?? "$"}
                        onChange={(e) =>
                          field.onChange(e.target.value === "€" ? "€" : "$")
                        }
                        disabled={disabled}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

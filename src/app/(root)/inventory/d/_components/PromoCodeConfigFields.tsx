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

import { EditDealInputs } from "../[id]/page";
import { IPromocodeConfig } from "../action";
import { Input } from "@/components/ui/input";
import { useEnsureConfigObject } from "../[id]/useEnsureConfigObject";

/** ✅ Exact form shape this component expects */
export type PromoCodeDealFormValues = {
  config: IPromocodeConfig;
};

type Props = {
  control: Control<EditDealInputs>;
  disabled?: boolean;
  setValue?: UseFormSetValue<EditDealInputs>;
  getValues?: UseFormGetValues<EditDealInputs>;
};

export function PromoCodeConfigFields({
  control,
  disabled,
  setValue,
  getValues,
}: Props) {
  useEnsureConfigObject<EditDealInputs>(setValue, getValues);

  React.useEffect(() => {
    if (!setValue || !getValues) return;

    const cfg = getValues("config") as IPromocodeConfig;

    if (!cfg?.benefit || typeof cfg.benefit !== "object") {
      setValue(
        "config",
        {
          ...(cfg ?? { code: "" }),
          benefit: { percent: 10 },
        },
        { shouldDirty: false },
      );
    }
  }, [setValue, getValues]);

  return (
    <div className="w-full">
      <div className="mb-3">
        <div className="text-sm font-semibold text-primary-text">
          Promo Code Config
        </div>
        <div className="text-xs text-muted-foreground">
          Customer enters a code, then receives a percent discount.
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <FormField
          control={control}
          name="config.code"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Code</FormLabel>
              <FormControl>
                <Input
                  placeholder="SAVE10"
                  value={field.value ?? ""}
                  onChange={(e) => field.onChange(e.target.value.toUpperCase())}
                  disabled={disabled}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={control}
          name="config.benefit.percent"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Benefit Percent</FormLabel>
              <FormControl>
                <Input
                  type="number"
                  inputMode="decimal"
                  min={0.01}
                  max={100}
                  step="0.01"
                  placeholder="10"
                  value={field.value ?? 10}
                  onChange={(e) => field.onChange(Number(e.target.value))}
                  disabled={disabled}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      </div>
    </div>
  );
}

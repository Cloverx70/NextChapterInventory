"use client";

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
import { IPercentOffConfig } from "../action";
import { Input } from "@/components/ui/input";
import { useEnsureConfigObject } from "../[id]/useEnsureConfigObject";

/** ✅ Exact form shape this component expects */
export type PercentOffDealFormValues = {
  config: IPercentOffConfig;
};

type Props = {
  control: Control<EditDealInputs>;
  disabled?: boolean;
  setValue?: UseFormSetValue<EditDealInputs>;
  getValues?: UseFormGetValues<EditDealInputs>;
};

export function PercentOffConfigFields({
  control,
  disabled,
  setValue,
  getValues,
}: Props) {
  useEnsureConfigObject<EditDealInputs>(setValue, getValues);

  return (
    <div className="w-full">
      <div className="mb-3">
        <div className="text-sm font-semibold text-primary-text">
          Percent Off Config
        </div>
        <div className="text-xs text-muted-foreground">
          Applies a percentage discount (0.01% to 100%).
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <FormField
          control={control}
          name="config.percent"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Percent</FormLabel>
              <FormControl>
                <Input
                  type="number"
                  inputMode="decimal"
                  min={0.01}
                  max={100}
                  step="0.01"
                  placeholder="10"
                  value={field.value ?? 0}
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

"use client";

import * as React from "react";

import { BogoDealConfigFields } from "./BogoConfigFields";
import type { EditDealInputs } from "../[id]/page";
import { PercentOffConfigFields } from "./PercentOffConfigFields";
import { PromoCodeConfigFields } from "./PromoCodeConfigFields";
import { QuantityPriceConfigFields } from "./QuantityPriceConfigFields";
import type { UseFormReturn } from "react-hook-form";

type Props = {
  editForm: UseFormReturn<EditDealInputs>;
  disabled?: boolean;
};

export function DealConfigSwitcher({ editForm, disabled }: Props) {
  const type = editForm.watch("type");

  if (type === "BOGO")
    return (
      <BogoDealConfigFields
        control={editForm.control}
        disabled={disabled}
        resetField={editForm.resetField}
        setValue={editForm.setValue}
        getValues={editForm.getValues}
      />
    );

  if (type === "PERCENT_OFF")
    return (
      <PercentOffConfigFields
        control={editForm.control}
        disabled={disabled}
        setValue={editForm.setValue}
        getValues={editForm.getValues}
      />
    );

  if (type === "PROMO_CODE")
    return (
      <PromoCodeConfigFields
        control={editForm.control}
        disabled={disabled}
        setValue={editForm.setValue}
        getValues={editForm.getValues}
      />
    );

  if (type === "QUANTITY_PRICE")
    return (
      <QuantityPriceConfigFields
        control={editForm.control}
        disabled={disabled}
        setValue={editForm.setValue}
        getValues={editForm.getValues}
      />
    );

  return null;
}

"use client";

import * as React from "react";

import type { UseFormGetValues, UseFormSetValue } from "react-hook-form";

export function useEnsureConfigObject<
  TFormValues extends { config: Record<string, any> },
>(
  setValue?: UseFormSetValue<TFormValues>,
  getValues?: UseFormGetValues<TFormValues>,
) {
  React.useEffect(() => {
    if (!setValue || !getValues) return;
    const cfg = getValues("config" as any);
    if (!cfg || typeof cfg !== "object") {
      setValue("config" as any, {} as any, { shouldDirty: false });
    }
  }, [setValue, getValues]);
}

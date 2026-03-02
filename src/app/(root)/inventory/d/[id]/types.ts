import type {
  Control,
  UseFormGetValues,
  UseFormSetValue,
} from "react-hook-form";

export type DealConfigFieldsProps<TFormValues extends { config: unknown }> = {
  control: Control<TFormValues>;
  disabled?: boolean;
  setValue?: UseFormSetValue<TFormValues>;
  getValues?: UseFormGetValues<TFormValues>;
};

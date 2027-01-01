import { ValueTransformer } from 'typeorm';

export const decimalTransformer: ValueTransformer = {
  to(value: number | null | undefined) {
    return value;
  },

  from(value: string | number | null) {
    if (value === null) return null;
    return Number(value);
  },
};

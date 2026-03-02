import {
  IsArray,
  IsEnum,
  IsInt,
  IsNumber,
  Min,
  ValidateNested,
} from 'class-validator';

import { Type } from 'class-transformer';

export class QuantityPriceTierDto {
  @IsInt()
  @Min(2)
  minQty: number;

  @IsNumber()
  @Min(0.01)
  price: number;

  @IsEnum(['$', '€'])
  currency: '$' | '€';
}

export class QuantityPriceConfigDto {
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => QuantityPriceTierDto)
  tiers: QuantityPriceTierDto[];
}

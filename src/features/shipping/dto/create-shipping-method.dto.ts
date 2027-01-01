import {
  IsBoolean,
  IsEnum,
  IsIn,
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
  Min,
} from 'class-validator';

import { ShippingMethodStatus } from './shipping.types';

export class CreateShippingMethodDto {
  @IsString()
  @Matches(/^[a-z0-9-]+$/)
  @MaxLength(50)
  code: string;

  @IsString()
  @MaxLength(100)
  name: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  description?: string;

  @IsNumber()
  @Min(0)
  basePrice: number;

  @IsOptional()
  @IsIn(['$', '€'])
  currency?: '$' | '€';

  @IsOptional()
  @IsInt()
  @Min(0)
  etaMinDays?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  etaMaxDays?: number;

  @IsOptional()
  @IsBoolean()
  isPickup?: boolean;

  @IsOptional()
  @IsEnum(ShippingMethodStatus)
  status?: ShippingMethodStatus;

  @IsOptional()
  @IsInt()
  sortOrder?: number;
}

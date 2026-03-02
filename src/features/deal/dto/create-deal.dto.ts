import { DealAppliesTo, DealType } from 'src/database/entities/deal.entity';
import {
  IsArray,
  IsBoolean,
  IsDateString,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsObject,
  IsOptional,
  IsString,
  Max,
  Min,
  Validate,
} from 'class-validator';

import { DealConfigMatchesType } from 'src/validators/DealConfigMatchesType.validator';
import { Transform } from 'class-transformer';

export class CreateDealDto {
  @IsString()
  @IsNotEmpty()
  title: string;

  @IsString()
  @IsNotEmpty()
  benefit: string;

  @IsString()
  @IsNotEmpty()
  trigger: string;

  @IsEnum(DealType)
  type: DealType;

  @IsEnum(['active', 'paused'])
  status: 'active' | 'paused';

  @IsInt()
  @Min(0)
  @Max(999)
  priority: number;

  @IsOptional()
  @IsDateString()
  start?: string;

  @IsOptional()
  @IsDateString()
  end?: string;

  @IsOptional()
  @Transform(({ value }) => {
    if (value === 'true' || value === true) return true;
    if (value === 'false' || value === false) return false;
    return value;
  })
  @IsBoolean()
  allowWithOtherDeals?: boolean;

  @IsOptional()
  @Transform(({ value }) => {
    if (value === 'true' || value === true) return true;
    if (value === 'false' || value === false) return false;
    return value;
  })
  @IsBoolean()
  allowWithPromoCodes?: boolean;

  @IsEnum(['products', 'categories', 'cart'])
  scope: DealAppliesTo;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  scopeIds: string[];

  @IsObject()
  @Validate(DealConfigMatchesType, ['type'])
  config: Record<string, unknown>;
}

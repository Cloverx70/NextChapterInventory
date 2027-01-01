import { Transform, Type } from 'class-transformer';
import {
  ArrayUnique,
  IsArray,
  IsBoolean,
  IsDateString,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsObject,
  IsOptional,
  IsString,
  IsUUID,
  Max,
  MaxLength,
  Min,
} from 'class-validator';

import {
  DealScope,
  DealStatus,
  DealType,
} from 'src/database/entities/deal.entity';

export class CreateDealDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(120)
  title: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  description?: string;

  @IsEnum(DealType)
  type: DealType;

  @IsEnum(DealScope)
  scope: DealScope;

  @IsObject()
  config: Record<string, unknown>;

  // Request-only targeting. Entity relations become the source of truth.
  @IsOptional()
  @IsArray()
  @ArrayUnique()
  @IsUUID('4', { each: true })
  targetIds?: string[];

  @Type(() => Number)
  @IsInt()
  @Min(0)
  @Max(999)
  priority: number;

  @IsEnum(DealStatus)
  status: DealStatus;

  @Transform(({ value }) => value === true || value === 'true')
  @IsBoolean()
  stackable: boolean;

  @IsOptional()
  @IsDateString()
  start?: string | null;

  @IsOptional()
  @IsDateString()
  end?: string | null;
}

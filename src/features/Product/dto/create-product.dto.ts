import {
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  MaxLength,
  isEnum,
} from 'class-validator';
import { Transform, Type } from 'class-transformer';

export class CreateProductDto {
  @IsString()
  @IsNotEmpty()
  title: string;

  @IsString()
  @IsNotEmpty()
  sku: string;

  @Type(() => Number)
  @IsNumber()
  @IsNotEmpty()
  stock: number;

  @Type(() => Number)
  @IsNumber()
  @IsNotEmpty()
  wholesalePrice: number;

  @Type(() => Number)
  @IsNumber()
  @IsNotEmpty()
  profitPrice: number;

  @IsEnum(['$', '€'])
  @IsNotEmpty()
  currency: '$' | '€';

  @IsString()
  @Transform(({ value }) => {
    if (value === 'null') return null;
    return value;
  })
  @IsOptional()
  cid?: string;
}

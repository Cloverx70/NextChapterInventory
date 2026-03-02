import {
  ArrayUnique,
  IsArray,
  IsBoolean,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
} from 'class-validator';
import { Transform, Type } from 'class-transformer';

export class CreateCategoryDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @Transform(({ value }) => {
    if (value === 'true' || value === true) return true;
    if (value === 'false' || value === false) return false;
    return value;
  })
  @IsBoolean()
  featured: boolean;

  @IsArray()
  @ArrayUnique()
  @IsUUID('4', { each: true })
  products: string[];

  @IsEnum(['active', 'hidden'])
  @IsOptional()
  status: 'active' | 'hidden';
}

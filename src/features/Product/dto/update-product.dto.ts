import { IsBoolean, IsEnum, IsNotEmpty, IsOptional } from 'class-validator';

import { CreateProductDto } from './create-product.dto';
import { PartialType } from '@nestjs/mapped-types';
import { Transform } from 'class-transformer';

export class UpdateProductDto extends PartialType(CreateProductDto) {
  @IsEnum(['active', 'out-of-stock', 'low-on-stock', 'inactive'])
  @IsOptional()
  status: 'active' | 'out-of-stock' | 'low-on-stock' | 'inactive';

  @Transform(({ value }) => {
    if (value === 'true' || value === true) return true;
    if (value === 'false' || value === false) return false;
    return value;
  })
  @IsBoolean()
  @IsOptional()
  removeImage: boolean;
}

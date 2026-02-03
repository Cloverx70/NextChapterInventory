import { IsEnum, IsNotEmpty, IsOptional } from 'class-validator';

import { CreateProductDto } from './create-product.dto';
import { PartialType } from '@nestjs/mapped-types';

export class UpdateProductDto extends PartialType(CreateProductDto) {
  @IsEnum(['active', 'out-of-stock', 'low-on-stock', 'inactive'])
  @IsOptional()
  status: 'active' | 'out-of-stock' | 'low-on-stock' | 'inactive';
}

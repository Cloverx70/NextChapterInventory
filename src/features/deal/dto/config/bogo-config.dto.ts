import {
  IsEnum,
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  Min,
} from 'class-validator';

export class BogoConfigDto {
  @IsString()
  buyProductId: string;

  @IsInt()
  @Min(1)
  buyQty: number;

  @IsString()
  getProductId: string;

  @IsInt()
  @Min(1)
  getQty: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  getPercentOff?: number; // 100 means free
}

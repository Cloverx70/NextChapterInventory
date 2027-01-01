import {
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsObject,
  IsOptional,
  IsString,
} from 'class-validator';

export class RecountStockDto {
  @IsNumber()
  @IsNotEmpty()
  stockAdjustment: number;

  @IsEnum(['increment', 'decrement'])
  type: 'increment' | 'decrement';

  @IsString()
  reason: string;

  @IsString()
  @IsOptional()
  notes: string;
}

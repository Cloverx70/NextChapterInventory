import { Type } from 'class-transformer';
import {
  ArrayMinSize,
  IsArray,
  IsEnum,
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
  Min,
  ValidateNested,
} from 'class-validator';

import { ShippingZoneStatus } from './shipping.types';

export class CreateShippingZoneRateDto {
  @IsUUID()
  methodId: string;

  @IsNumber()
  @Min(0)
  price: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  etaMinDays?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  etaMaxDays?: number;
}

export class CreateShippingZoneDto {
  @IsString()
  @MaxLength(100)
  name: string;

  @IsArray()
  @ArrayMinSize(1)
  @IsString({ each: true })
  cities: string[];

  @IsOptional()
  @IsEnum(ShippingZoneStatus)
  status?: ShippingZoneStatus;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateShippingZoneRateDto)
  rates?: CreateShippingZoneRateDto[];
}

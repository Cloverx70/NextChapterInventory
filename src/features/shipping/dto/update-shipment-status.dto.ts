import { IsEnum, IsOptional, IsString, MaxLength } from 'class-validator';

import { ShipmentStatus } from './shipping.types';

export class UpdateShipmentStatusDto {
  @IsEnum(ShipmentStatus)
  status: ShipmentStatus;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  note?: string;

  @IsOptional()
  @IsString()
  @MaxLength(150)
  trackingNumber?: string;
}

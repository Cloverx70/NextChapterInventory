import { IsString, MinLength, ValidateNested } from 'class-validator';

import { PercentOffConfigDto } from './percent-off-config.dto';
import { Type } from 'class-transformer';

export class PromoCodeConfigDto {
  @IsString()
  @MinLength(3)
  code: string;

  // you can make this polymorphic too (percent/amount/free shipping)
  @ValidateNested()
  @Type(() => PercentOffConfigDto)
  benefit: PercentOffConfigDto;
}

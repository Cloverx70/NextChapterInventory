import { ClassConstructor, plainToInstance } from 'class-transformer';
import {
  ValidationArguments,
  ValidatorConstraint,
  ValidatorConstraintInterface,
  validateSync,
} from 'class-validator';

import { BogoConfigDto } from 'src/features/deal/dto/config/bogo-config.dto';
import { DealType } from 'src/database/entities/deal.entity';
import { PercentOffConfigDto } from 'src/features/deal/dto/config/percent-off-config.dto';
import { PromoCodeConfigDto } from 'src/features/deal/dto/config/promo-code-config.dto';
import { QuantityPriceConfigDto } from 'src/features/deal/dto/config/quantity-price-config.dto';

type AnyDto =
  | QuantityPriceConfigDto
  | BogoConfigDto
  | PercentOffConfigDto
  | PromoCodeConfigDto;

type AnyDtoCtor = ClassConstructor<AnyDto>;

@ValidatorConstraint({ name: 'DealConfigMatchesType', async: false })
export class DealConfigMatchesType implements ValidatorConstraintInterface {
  private validationErrors: string[] = [];

  validate(config: unknown, args: ValidationArguments) {
    this.validationErrors = []; // reset
    console.log(config);
    const obj = args.object as Record<string, any>;
    const [typeKey] = args.constraints as [string];

    const type = obj?.[typeKey] as DealType;

    if (!type) {
      this.validationErrors.push('Deal type is missing');
      return false;
    }

    if (!config || typeof config !== 'object') {
      this.validationErrors.push('Config must be an object');
      return false;
    }

    const dtoClass = this.getDtoForType(type);
    if (!dtoClass) {
      this.validationErrors.push(`Unsupported deal type "${type}"`);
      return false;
    }
    const inst = plainToInstance(dtoClass, config);

    const errors = validateSync(inst, {
      whitelist: true,
      forbidNonWhitelisted: true,
    });

    console.log(inst);

    if (errors.length > 0) {
      this.validationErrors = this.flattenErrors(errors);
      return false;
    }

    return true;
  }

  defaultMessage(args: ValidationArguments) {
    if (this.validationErrors.length > 0) {
      return this.validationErrors.join('');
    }

    const obj = args.object as any;
    const [typeKey] = args.constraints as [string];
    return `Invalid config for deal type "${obj?.[typeKey]}"`;
  }

  private flattenErrors(errors: any[]): string[] {
    const messages: string[] = [];

    for (const error of errors) {
      if (error.constraints) {
        messages.push(...Object.values(error.constraints).toString());
      }

      if (error.children?.length) {
        messages.push(...this.flattenErrors(error.children));
      }
    }

    return messages;
  }

  private getDtoForType(type: DealType): AnyDtoCtor | null {
    switch (type) {
      case DealType.QUANTITY_PRICE:
        return QuantityPriceConfigDto;
      case DealType.BOGO:
        return BogoConfigDto;
      case DealType.PERCENT_OFF:
        return PercentOffConfigDto;
      case DealType.PROMO_CODE:
        return PromoCodeConfigDto;
      default:
        return null;
    }
  }
}

import {
  ValidationArguments,
  ValidatorConstraint,
  ValidatorConstraintInterface,
} from 'class-validator';

@ValidatorConstraint({ name: 'DealScopeIdsValidator', async: false })
export class DealScopeIdsValidator implements ValidatorConstraintInterface {
  private validationErrors: string[] = [];

  validate(value: any, args?: ValidationArguments): Promise<boolean> | boolean {
    const obj = args.object as Record<string, any>;

    const type = obj.type as string;

    if (!type) {
      this.validationErrors.push('Deal type is missing ');
      return false;
    }

    const scopeIds = obj.scopeIds;
    if (scopeIds && type === 'BOGO') {
      this.validationErrors.push(
        'Deal scopeIds should not exist with type BOGO ',
      );
      return false;
    }

    return true;
  }

  defaultMessage?(args?: ValidationArguments): string {
    if (this.validationErrors.length > 0) {
      return this.validationErrors.join('');
    }

    const obj = args.object as any;
    const [typeKey] = args.constraints as [string];
    return `Invalid config for deal type "${obj?.[typeKey]}"`;
  }
}

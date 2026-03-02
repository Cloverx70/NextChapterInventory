import {
  ArgumentMetadata,
  BadRequestException,
  Injectable,
  PipeTransform,
} from '@nestjs/common';

import { CreateDealDto } from 'src/features/deal/dto/create-deal.dto';

@Injectable()
export class ValidateStartEndTimePipe implements PipeTransform {
  transform(value: any, metadata: ArgumentMetadata) {
    const dto = value as CreateDealDto;
    const startDate = dto.start;
    const endDate = dto.end;

    const now = new Date();

    if (startDate) {
      if (startDate && !endDate)
        throw new BadRequestException('missing entry: end date');

      const startDateParsed = new Date(startDate);

      if (startDateParsed < now)
        throw new BadRequestException('start date cant be in the past');
    }

    if (endDate) {
      if (!startDate && endDate)
        throw new BadRequestException('missing entry: start date');
      const endDateParsed = new Date(endDate);

      if (endDateParsed < now)
        throw new BadRequestException('end date cant be in the past');
    }

    if (startDate && endDate)
      if (startDate > endDate)
        throw new BadRequestException('start date cant be after end date');

    return value;
  }
}

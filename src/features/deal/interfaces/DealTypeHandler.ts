import { Deal, DealType } from 'src/database/entities/deal.entity';

import { CreateDealDto } from '../dto/create-deal.dto';
import { DealUpsertInput } from './DealUpsertInput';

export interface DealTypeHandler {
  type: DealType;
  validate(input: DealUpsertInput): Promise<void>;
  applyToEntity(deal: Deal, input: DealUpsertInput): Promise<void>;
}

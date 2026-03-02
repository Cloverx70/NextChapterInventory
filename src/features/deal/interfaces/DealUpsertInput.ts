import { DealAppliesTo, DealType } from 'src/database/entities/deal.entity';

export interface DealUpsertInput {
  type: DealType; // final type
  config: unknown; // final config object (already picked/merged)
  scope?: DealAppliesTo; // optional if handler needs it
  scopeIds?: string[];
}

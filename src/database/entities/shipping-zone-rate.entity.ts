import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';

import { decimalTransformer } from '../../utils/decimal.transformer';
import { ShippingMethod } from './shipping-method.entity';
import { ShippingZone } from './shipping-zone.entity';

@Entity('shipping_zone_rates')
@Index(['zoneId', 'methodId'], { unique: true })
export class ShippingZoneRate {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 36 })
  zoneId: string;

  @Column({ type: 'varchar', length: 36 })
  methodId: string;

  @Column({
    type: 'decimal',
    precision: 10,
    scale: 2,
    transformer: decimalTransformer,
  })
  price: number;

  @Column({ type: 'smallint', nullable: true })
  etaMinDays: number | null;

  @Column({ type: 'smallint', nullable: true })
  etaMaxDays: number | null;

  @ManyToOne(() => ShippingZone, (zone) => zone.rates, {
    onDelete: 'CASCADE',
    nullable: false,
  })
  @JoinColumn({ name: 'zoneId' })
  zone: ShippingZone;

  @ManyToOne(() => ShippingMethod, (method) => method.zoneRates, {
    onDelete: 'RESTRICT',
    nullable: false,
  })
  @JoinColumn({ name: 'methodId' })
  method: ShippingMethod;
}

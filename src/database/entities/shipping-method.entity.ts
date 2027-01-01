import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

import { ShippingMethodStatus } from '../../features/shipping/dto/shipping.types';
import { decimalTransformer } from '../../utils/decimal.transformer';
import { ShippingZoneRate } from './shipping-zone-rate.entity';
import { Shipment } from './shipment.entity';

@Entity('shipping_methods')
@Index(['code', 'currency'], { unique: true })
export class ShippingMethod {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 50 })
  code: string;

  @Column({ type: 'varchar', length: 100 })
  name: string;

  @Column({ type: 'varchar', length: 500, nullable: true })
  description: string | null;

  @Column({
    type: 'decimal',
    precision: 10,
    scale: 2,
    default: 0,
    transformer: decimalTransformer,
  })
  basePrice: number;

  @Column({ type: 'enum', enum: ['$', '€'], default: '$' })
  currency: '$' | '€';

  @Column({ type: 'smallint', nullable: true })
  etaMinDays: number | null;

  @Column({ type: 'smallint', nullable: true })
  etaMaxDays: number | null;

  @Column({ type: 'boolean', default: false })
  isPickup: boolean;

  @Column({
    type: 'enum',
    enum: ShippingMethodStatus,
    default: ShippingMethodStatus.ACTIVE,
  })
  status: ShippingMethodStatus;

  @Column({ type: 'int', default: 0 })
  sortOrder: number;

  @OneToMany(() => ShippingZoneRate, (rate) => rate.method)
  zoneRates: ShippingZoneRate[];

  @OneToMany(() => Shipment, (shipment) => shipment.method)
  shipments: Shipment[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}

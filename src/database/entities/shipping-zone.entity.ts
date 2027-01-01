import {
  Column,
  CreateDateColumn,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

import { ShippingZoneStatus } from '../../features/shipping/dto/shipping.types';
import { ShippingZoneRate } from './shipping-zone-rate.entity';
import { Shipment } from './shipment.entity';

@Entity('shipping_zones')
export class ShippingZone {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 100, unique: true })
  name: string;

  @Column({ type: 'json' })
  cities: string[];

  @Column({
    type: 'enum',
    enum: ShippingZoneStatus,
    default: ShippingZoneStatus.ACTIVE,
  })
  status: ShippingZoneStatus;

  @OneToMany(() => ShippingZoneRate, (rate) => rate.zone, {
    cascade: false,
  })
  rates: ShippingZoneRate[];

  @OneToMany(() => Shipment, (shipment) => shipment.zone)
  shipments: Shipment[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}

import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';

import { ShipmentStatus } from '../../features/shipping/dto/shipping.types';
import { Shipment } from './shipment.entity';
import { User } from './user.entity';

@Entity('shipment_status_history')
export class ShipmentStatusHistory {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 36 })
  shipmentId: string;

  @Column({ type: 'enum', enum: ShipmentStatus, nullable: true })
  fromStatus: ShipmentStatus | null;

  @Column({ type: 'enum', enum: ShipmentStatus })
  toStatus: ShipmentStatus;

  @Column({ type: 'varchar', length: 36, nullable: true })
  changedByUserId: string | null;

  @Column({ type: 'varchar', length: 500, nullable: true })
  note: string | null;

  @ManyToOne(() => Shipment, (shipment) => shipment.statusHistory, {
    nullable: false,
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'shipmentId' })
  shipment: Shipment;

  @ManyToOne(() => User, {
    nullable: true,
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'changedByUserId' })
  changedBy: User | null;

  @CreateDateColumn()
  createdAt: Date;
}

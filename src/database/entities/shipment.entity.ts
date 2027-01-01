import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

import { ShipmentStatus } from '../../features/shipping/dto/shipping.types';
import { decimalTransformer } from '../../utils/decimal.transformer';
import { Order } from './order.entity';
import { ShipmentStatusHistory } from './shipment-status-history.entity';
import { ShippingMethod } from './shipping-method.entity';
import { ShippingZone } from './shipping-zone.entity';

@Entity('shipments')
export class Shipment {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 40, unique: true })
  shipmentNumber: string;

  @Index()
  @Column({ type: 'varchar', length: 36 })
  orderId: string;

  // Order/customer/address data is copied here as a fulfillment snapshot.
  @Column({ type: 'varchar', length: 150 })
  recipientName: string;

  @Column({ type: 'varchar', length: 30, nullable: true })
  recipientPhone: string | null;

  @Column({ type: 'varchar', length: 100, nullable: true })
  city: string | null;

  @Column({ type: 'varchar', length: 500, nullable: true })
  address: string | null;

  @Column({ type: 'varchar', length: 100, nullable: true })
  carrier: string | null;

  @Column({ type: 'varchar', length: 150, nullable: true })
  trackingNumber: string | null;

  @Column({
    type: 'enum',
    enum: ShipmentStatus,
    default: ShipmentStatus.PENDING,
  })
  status: ShipmentStatus;

  @Column({ type: 'varchar', length: 36 })
  methodId: string;

  @Column({ type: 'varchar', length: 36, nullable: true })
  zoneId: string | null;

  @Column({
    type: 'decimal',
    precision: 10,
    scale: 2,
    transformer: decimalTransformer,
  })
  shippingCost: number;

  @Column({ type: 'smallint', nullable: true })
  etaMinDays: number | null;

  @Column({ type: 'smallint', nullable: true })
  etaMaxDays: number | null;

  @Column({ type: 'text', nullable: true })
  notes: string | null;

  @Column({ type: 'datetime', nullable: true })
  shippedAt: Date | null;

  @Column({ type: 'datetime', nullable: true })
  deliveredAt: Date | null;

  @Column({ type: 'datetime', nullable: true })
  cancelledAt: Date | null;

  @ManyToOne(() => Order, (order) => order.shipments, {
    nullable: false,
    onDelete: 'RESTRICT',
  })
  @JoinColumn({ name: 'orderId' })
  order: Order;

  @ManyToOne(() => ShippingMethod, (method) => method.shipments, {
    nullable: false,
    onDelete: 'RESTRICT',
  })
  @JoinColumn({ name: 'methodId' })
  method: ShippingMethod;

  @ManyToOne(() => ShippingZone, (zone) => zone.shipments, {
    nullable: true,
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'zoneId' })
  zone: ShippingZone | null;

  @OneToMany(() => ShipmentStatusHistory, (history) => history.shipment)
  statusHistory: ShipmentStatusHistory[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}

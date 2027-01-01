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

import {
  OrderCurrency,
  OrderStatus,
  PaymentMethod,
  PaymentStatus,
} from '../../features/orders/dto/order.types';
import { decimalTransformer } from '../../utils/decimal.transformer';
import { User } from './user.entity';
import { ShippingMethod } from './shipping-method.entity';
import { ShippingZone } from './shipping-zone.entity';
import { Shipment } from './shipment.entity';
import { OrderItem } from './order-item.entity';
import { OrderStatusHistory } from './order-status-history.entity';

@Entity('orders')
export class Order {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 40, unique: true })
  orderNumber: string;

  @Index()
  @Column({ type: 'varchar', length: 150 })
  customerName: string;

  @Column({ type: 'varchar', length: 30, nullable: true })
  customerPhone: string | null;

  @Column({ type: 'varchar', length: 190, nullable: true })
  customerEmail: string | null;

  @Column({ type: 'varchar', length: 100, nullable: true })
  city: string | null;

  @Column({ type: 'varchar', length: 500, nullable: true })
  address: string | null;

  @Column({ type: 'varchar', length: 30, nullable: true })
  postalCode: string | null;

  @Column({ type: 'varchar', length: 100, nullable: true })
  country: string | null;

  @Column({
    type: 'enum',
    enum: OrderStatus,
    default: OrderStatus.PENDING,
  })
  status: OrderStatus;

  @Column({
    type: 'enum',
    enum: PaymentStatus,
    default: PaymentStatus.UNPAID,
  })
  paymentStatus: PaymentStatus;

  @Column({
    type: 'enum',
    enum: PaymentMethod,
    nullable: true,
  })
  paymentMethod: PaymentMethod | null;

  @Column({ type: 'enum', enum: ['$', '€'] })
  currency: OrderCurrency;

  @Column({ type: 'varchar', length: 36 })
  shippingMethodId: string;

  @Column({ type: 'varchar', length: 36, nullable: true })
  shippingZoneId: string | null;

  @Column({
    type: 'decimal',
    precision: 10,
    scale: 2,
    transformer: decimalTransformer,
  })
  subtotal: number;

  // Reserved for the Deal engine. Client code never controls this directly.
  @Column({
    type: 'decimal',
    precision: 10,
    scale: 2,
    default: 0,
    transformer: decimalTransformer,
  })
  discountTotal: number;

  @Column({
    type: 'decimal',
    precision: 10,
    scale: 2,
    transformer: decimalTransformer,
  })
  shippingTotal: number;

  @Column({ type: 'smallint', nullable: true })
  shippingEtaMinDays: number | null;

  @Column({ type: 'smallint', nullable: true })
  shippingEtaMaxDays: number | null;

  @Column({
    type: 'decimal',
    precision: 10,
    scale: 2,
    transformer: decimalTransformer,
  })
  grandTotal: number;

  @Column({ type: 'text', nullable: true })
  notes: string | null;

  @Column({ type: 'varchar', length: 36, nullable: true })
  createdByUserId: string | null;

  @ManyToOne(() => User, {
    nullable: true,
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'createdByUserId' })
  createdBy: User | null;

  @ManyToOne(() => ShippingMethod, {
    nullable: false,
    onDelete: 'RESTRICT',
  })
  @JoinColumn({ name: 'shippingMethodId' })
  shippingMethod: ShippingMethod;

  @ManyToOne(() => ShippingZone, {
    nullable: true,
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'shippingZoneId' })
  shippingZone: ShippingZone | null;

  @OneToMany(() => OrderItem, (item) => item.order)
  items: OrderItem[];

  @OneToMany(() => Shipment, (shipment) => shipment.order)
  shipments: Shipment[];

  @OneToMany(() => OrderStatusHistory, (history) => history.order)
  statusHistory: OrderStatusHistory[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}

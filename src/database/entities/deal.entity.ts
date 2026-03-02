import {
  Column,
  CreateDateColumn,
  Entity,
  JoinTable,
  ManyToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

import { Category } from './category.entity';
import { Product } from './product.entity';

export type DealAppliesTo = 'products' | 'categories' | 'cart';
export type DealStatus = 'active' | 'paused';

export enum DealType {
  QUANTITY_PRICE = 'QUANTITY_PRICE',
  BOGO = 'BOGO',
  PERCENT_OFF = 'PERCENT_OFF',
  PROMO_CODE = 'PROMO_CODE',
  AMOUNT_OFF = 'AMOUNT_OFF',
  CART_THRESHOLD = 'CART_THRESHOLD',
}

@Entity()
export class Deal {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 120 })
  title: string;

  @Column({ type: 'varchar' })
  benefit: string;

  @Column({ type: 'varchar' })
  trigger: string;

  @Column({ type: 'enum', enum: DealType })
  type: DealType;

  @Column({ type: 'json' })
  config: Record<string, any>;

  @Column({ type: 'enum', enum: ['products', 'categories', 'cart'] })
  scope: DealAppliesTo;

  @Column({ type: 'json', nullable: true })
  scopeIds: string[];

  @Column({ type: 'int', default: 0 })
  priority: number;

  @Column({ type: 'enum', enum: ['active', 'paused'], default: 'active' })
  status: DealStatus;

  @Column({ type: 'boolean', default: false })
  allowWithOtherDeals: boolean;

  @Column({ type: 'boolean', default: false })
  allowWithPromoCodes: boolean;

  @Column({ type: 'datetime', nullable: true })
  start?: Date;

  @Column({ type: 'datetime', nullable: true })
  end?: Date;

  @ManyToMany(() => Product, (p) => p.deals)
  @JoinTable()
  products: Product[];

  @ManyToMany(() => Category, (c) => c.deals)
  @JoinTable()
  categories: Category[];

  @CreateDateColumn({ type: 'datetime' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'datetime' })
  updatedAt: Date;
}

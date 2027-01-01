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

export enum DealType {
  PERCENT_OFF = 'PERCENT_OFF',
  AMOUNT_OFF = 'AMOUNT_OFF',
  BOGO = 'BOGO',
  QUANTITY_PRICE = 'QUANTITY_PRICE',
  PROMO_CODE = 'PROMO_CODE',
  CART_THRESHOLD = 'CART_THRESHOLD',
}

export enum DealScope {
  PRODUCTS = 'products',
  CATEGORIES = 'categories',
  CART = 'cart',
}

export enum DealStatus {
  DRAFT = 'draft',
  ACTIVE = 'active',
  PAUSED = 'paused',
}

@Entity('deal')
export class Deal {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 120 })
  title: string;

  @Column({ type: 'varchar', length: 500, nullable: true })
  description: string | null;

  @Column({ type: 'enum', enum: DealType })
  type: DealType;

  @Column({ type: 'enum', enum: DealScope })
  scope: DealScope;

  // Only type-specific rule data belongs in config. Target IDs do not.
  @Column({ type: 'json' })
  config: Record<string, unknown>;

  @Column({ type: 'int', default: 0 })
  priority: number;

  @Column({
    type: 'enum',
    enum: DealStatus,
    default: DealStatus.DRAFT,
  })
  status: DealStatus;

  @Column({ type: 'boolean', default: false })
  stackable: boolean;

  @Column({ type: 'datetime', nullable: true })
  start: Date | null;

  @Column({ type: 'datetime', nullable: true })
  end: Date | null;

  @ManyToMany(() => Product, (product) => product.deals)
  @JoinTable()
  products: Product[];

  @ManyToMany(() => Category, (category) => category.deals)
  @JoinTable()
  categories: Category[];

  @CreateDateColumn({ type: 'datetime' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'datetime' })
  updatedAt: Date;
}

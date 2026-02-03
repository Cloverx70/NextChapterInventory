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

export type DealType = 'BOGO' | 'BUNDLE' | 'CONDITIONAL' | 'CART';
export type DealAppliesTo = 'products' | 'categories' | 'cart';
export type DealStatus = 'active' | 'paused';

@Entity()
export class Deal {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 120 })
  title: string;

  @Column({ type: 'enum', enum: ['BOGO', 'BUNDLE', 'CONDITIONAL', 'CART'] })
  type: DealType;

  @Column({ type: 'json', nullable: true })
  trigger?: Record<string, any>;

  @Column({ type: 'json', nullable: true })
  benefit?: Record<string, any>;

  @Column({ type: 'enum', enum: ['products', 'categories', 'cart'] })
  appliesTo: DealAppliesTo;

  @Column({ type: 'int', default: 0 })
  priority: number;

  @Column({ type: 'enum', enum: ['active', 'paused'], default: 'active' })
  status: DealStatus;

  @Column({ type: 'datetime', nullable: true })
  start?: Date;

  @Column({ type: 'datetime', nullable: true })
  end?: Date;

  @ManyToMany(() => Product, (product) => product.deals, { nullable: true })
  @JoinTable({
    name: 'deal_products',
    joinColumn: { name: 'deal_id', referencedColumnName: 'id' },
    inverseJoinColumn: { name: 'product_id', referencedColumnName: 'id' },
  })
  products?: Product[];

  @ManyToMany(() => Category, (category) => category.deals, { nullable: true })
  @JoinTable({
    name: 'deal_categories',
    joinColumn: { name: 'deal_id', referencedColumnName: 'id' },
    inverseJoinColumn: { name: 'category_id', referencedColumnName: 'id' },
  })
  categories?: Category[];

  @CreateDateColumn({ type: 'datetime' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'datetime' })
  updatedAt: Date;
}

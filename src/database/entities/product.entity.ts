import {
  Column,
  CreateDateColumn,
  Entity,
  ManyToMany,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

import { Category } from './category.entity';
import { Deal } from './deal.entity';

@Entity({})
export class Product {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', nullable: true })
  ImageURL: string;

  @Column({ type: 'varchar' })
  title: string;

  @Column({ type: 'varchar', unique: true })
  sku: string;

  @Column({ type: 'int' })
  stock: number;

  @Column({
    type: 'enum',
    enum: ['active', 'out-of-stock', 'low-on-stock', 'inactive'],
  })
  status: 'active' | 'out-of-stock' | 'low-on-stock' | 'inactive';

  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  totalPrice: number;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  wholesalePrice: number;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  profitPrice: number;

  @Column({ type: 'enum', enum: ['$', '€'] })
  currency: '$' | '€';

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @ManyToOne(() => Category, (c) => c.products, {
    onDelete: 'SET NULL',
    nullable: true,
  })
  category: Category | null;

  @ManyToMany(() => Deal, (deal) => deal.products)
  deals: Deal[];
}

import {
  Column,
  CreateDateColumn,
  Entity,
  ManyToMany,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

import { Deal } from './deal.entity';
import { Product } from './product.entity';

export enum CategoryStatus {
  ACTIVE = 'active',
  HIDDEN = 'hidden',
}

@Entity('category')
export class Category {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 100, unique: true })
  name: string;

  @Column({ type: 'varchar', length: 120, unique: true })
  slug: string;

  @Column({
    type: 'enum',
    enum: CategoryStatus,
    default: CategoryStatus.HIDDEN,
  })
  status: CategoryStatus;

  @Column({ type: 'boolean', default: false })
  featured: boolean;

  // Product owns the FK. Category CRUD should never try to assign products by
  // writing this inverse collection.
  @OneToMany(() => Product, (product) => product.category)
  products: Product[];

  @ManyToMany(() => Deal, (deal) => deal.categories)
  deals: Deal[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}

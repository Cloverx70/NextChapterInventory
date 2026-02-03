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

@Entity({})
export class Category {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar' })
  name: string;

  @Column({ type: 'varchar' })
  slug: string;

  @Column({ type: 'enum', enum: ['active', 'hidden'] })
  status: 'active' | 'hidden';

  @Column({ type: 'bool' })
  featured: boolean;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @OneToMany(() => Product, (p) => p.category)
  products: Product[];

  @ManyToMany(() => Deal, (deal) => deal.categories)
  deals: Deal[];
}

import { BaseEntity } from '@/shared/base.entity';
import { Entity, Column, OneToMany } from 'typeorm';
import { Company } from '@/admin/company/entities/company.entity';

@Entity({ name: 'category', schema: 'admin' })
export class Category extends BaseEntity {
  /** Category name private , public .. etc */
  /**CREATE UNIQUE INDEX category_name_unique_ci ON category (LOWER(name));
   */
  @Column({ type: 'varchar', length: 255 })
  name: string;

  /** Relation with companies (one-to-many) */
  @OneToMany(() => Company, (company) => company.category)
  companies: Company[];

  /** Optional description */
  @Column({ nullable: true })
  description?: string;
}

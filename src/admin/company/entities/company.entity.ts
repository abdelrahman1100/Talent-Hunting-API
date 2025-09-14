import { BaseEntity } from '@/shared/base.entity';
import { Entity, Column, ManyToOne, JoinColumn, OneToMany } from 'typeorm';
import { Category } from '@/admin/category/entities/category.entity';
import { Department } from '@/admin/department/entities/department.entity';
@Entity({ name: 'company', schema: 'admin' })
export class Company extends BaseEntity {
  /** Company name */
  /** CREATE UNIQUE INDEX department_name_unique_ci ON department (LOWER(name)); */
  @Column({ type: 'varchar', length: 255 })
  name: string;

  /** Company location */
  @Column({ type: 'varchar', length: 255 })
  location: string;

  /** Company employee count */
  @Column({ type: 'int', width: 11, default: 0 })
  employee_count: number;

  /** Company commercial ID */
  @Column({ type: 'text', nullable: true })
  commercial_id: string;

  /** Company relation with departments one to many */
  @OneToMany(() => Department, (department) => department.company, {
    cascade: true, 
  })
  departments: Department[];

  /** Company relation with category many to one */
  @ManyToOne(() => Category, (category) => category.companies, {
    onDelete: 'SET NULL',
    nullable: true,
  })
  @JoinColumn({ name: 'category_id' })
  category: Category;
}

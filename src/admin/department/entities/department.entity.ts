import { BaseEntity } from '@/shared/base.entity';
import { Entity, Column, ManyToOne, JoinColumn, OneToMany } from 'typeorm';
import { Company } from '@/admin/company/entities/company.entity';
import { User } from '@/admin/user/entities/user.entity';
import { Opportunity } from '@/recruitment/opportunity/entities/opportunity.entity';

@Entity({ name: 'department', schema: 'admin' })
export class Department extends BaseEntity {
  /** Department name */
  /**CREATE INDEX department_name_ci_index ON department (LOWER(name));*/
  @Column({ type: 'varchar', length: 255 })
  name: string;

  /** Relation with company (many-to-one) */
 @ManyToOne(() => Company, (company) => company.departments, {
  eager: true,
    onDelete: 'CASCADE',
  })
  @JoinColumn()
  company: Company;

  /** Relation with user (many-to-one) */
  @OneToMany(() => User, (user) => user.department)
  users: User[];

  /** Relation with opportunity (many-to-one) */
  @OneToMany(() => Opportunity, (opportunity) => opportunity.department)
  opportunities: Opportunity[];
}

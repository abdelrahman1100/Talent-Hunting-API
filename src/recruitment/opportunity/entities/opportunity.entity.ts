import { Column, Entity, JoinColumn, ManyToOne, OneToMany } from 'typeorm';
import { BaseEntity } from '../../../shared/base.entity';
import { JobType } from '../enums/job-type.enum';
import { PublishScope } from '../enums/publish-scope.enum';
import { Department } from '@/admin/department/entities/department.entity';
import { User } from '@/admin/user/entities/user.entity';
import { Application } from '@/recruitment/application/entities/application.entity';

@Entity({ name: 'opportunity', schema: 'recruitment' })
export class Opportunity extends BaseEntity {
  @Column({ nullable: false, type: 'varchar', length: 512 })
  title: string;

  @Column({ type: 'text' })
  description: string;

  @Column({
    type: 'enum',
    enum: JobType,
    nullable: false,
    default: JobType.FULL_TIME,
  })
  jobType: JobType;
  @Column({ type: 'int' })
  salary_min: number;

  @Column({ type: 'int' })
  salary_max: number;

  @Column({
    type: 'enum',
    enum: PublishScope,
    nullable: false,
    default: PublishScope.INTERNAL,
  })
  publishScope: PublishScope;

  @Column({ name: 'department_id', type: 'int' })
  department_id: number;

  @ManyToOne(() => Department, (department) => department.opportunities)
  @JoinColumn({ name: 'department_id' })
  department: Department;

  @ManyToOne(() => User, (user) => user.opportunities, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'user_id' })
  user: User;

  @OneToMany(() => Application, (application) => application.opportunity, {
    // onDelete: 'CASCADE',
  })
  applications: Application[];
}

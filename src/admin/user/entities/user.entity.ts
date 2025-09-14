import {
  Entity,
  Column,
  ManyToOne,
  JoinColumn,
  ManyToMany,
  JoinTable,
  OneToOne,
  OneToMany,
} from 'typeorm';
import { BaseEntity } from '@/shared/base.entity';
import { Role } from '@/admin/role/entities/role.entity';
import { Profile } from '@/recruitment/profile/entities/profile.entity';
import { Department } from '@/admin/department/entities/department.entity';
import { LookupDetail } from '@/admin/LockUp/entities/lookup_details.entity';
import { Opportunity } from '@/recruitment/opportunity/entities/opportunity.entity';

/** User Entity Admin Schema */
@Entity({ name: 'user', schema: 'admin' })
export class User extends BaseEntity {
  /** User Name */
  @Column({ type: 'varchar', length: 255 })
  name: string;

  /**User Email */
  /**CREATE UNIQUE INDEX user_email_unique_ci ON "user" (LOWER(email));
   * This index ensures that email addresses are unique and case-insensitive.
   */
  @Column({ type: 'varchar', length: 255, unique: true })
  email: string;

  /** User Password */
  @Column({ type: 'varchar', length: 255 })
  password: string;

  /** User Image */
  @Column({ type: 'text', nullable: true })
  user_img: string; // Base64-encoded image

  /** Gender (FK to lookup_detail) */
  @ManyToOne(() => LookupDetail)
  @JoinColumn({ name: 'gender_id' })
  gender: LookupDetail;

  /** Nationality (FK to lookup_detail) */
  @ManyToOne(() => LookupDetail)
  @JoinColumn({ name: 'nationality_id' })
  nationality: LookupDetail;

  /** relation with departments */
  @ManyToOne(() => Department, (department) => department.users, {
    onDelete: 'SET NULL',
    nullable: true,
  })
  @JoinColumn({ name: 'department_id' })
  department: Department;

  /** relation with user many to many */
  @ManyToMany(() => Role, (role) => role.users, { eager: false })
  @JoinTable({
    name: 'user_role',
    schema: 'admin',
    joinColumn: { name: 'user_id', referencedColumnName: 'id' },
    inverseJoinColumn: { name: 'role_id', referencedColumnName: 'id' },
  })
  roles: Role[];

  /** relation with profile one to one */
  @OneToOne(() => Profile, (profile) => profile.user, {})
  profile: Profile;

  /** relation with opportunity many to one */
  @OneToMany(() => Opportunity, (opportunity) => opportunity.user, {})
  opportunities: Opportunity[];

  /** Token Version */
  @Column({ type: 'int', default: 0 })
  tokenVersion: number;
}

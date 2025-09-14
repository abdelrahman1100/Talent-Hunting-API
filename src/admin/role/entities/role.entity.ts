import { BaseEntity } from '@/shared/base.entity';
import { Entity, Column, ManyToMany, JoinTable } from 'typeorm';
import { Privilege } from '@/admin/privilege/entities/privilege.entity';
import { User } from '../../user/entities/user.entity';

@Entity({ name: 'role', schema: 'admin' })
export class Role extends BaseEntity {
  // role name admin, recruiter, candidate
  /**CREATE UNIQUE INDEX role_name_unique_ci ON role (LOWER(name)); */
  @Column({ type: 'varchar', length: 255, unique: true })
  name: string;

  // many to many relation with privileges
  @ManyToMany(() => Privilege, (privilege) => privilege.roles, { eager: true })
  @JoinTable({
    name: 'role_privilege',
    schema: 'admin',
    joinColumn: { name: 'role_id', referencedColumnName: 'id' },
    inverseJoinColumn: { name: 'privilege_id', referencedColumnName: 'id' },
  })
  privileges: Privilege[];

  // relation with user
  @ManyToMany(() => User, (user) => user.roles)
  users: User[];

  //  optional
  @Column({ nullable: true })
  description?: string;
}

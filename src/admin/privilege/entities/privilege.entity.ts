import { BaseEntity } from '@/shared/base.entity';

import { Entity, Column, ManyToMany } from 'typeorm';
import { Role } from '@/admin/role/entities/role.entity';
import { ApiOperation, ApiProperty } from '@nestjs/swagger';

@Entity({ name: 'privilege', schema: 'admin' })
export class Privilege extends BaseEntity {
  /** privilege name */
  /**CREATE UNIQUE INDEX privilege_name_unique_ci ON privilege (LOWER(name)); */

  @Column({ type: 'varchar', length: 255, unique: true })
  name: string; // view_opportunity, edit_company, etc.

  // many to many relation with roles
  @ManyToMany(() => Role, (role) => role.privileges)
  roles: Role[];

  // optional
  @Column({ nullable: true })
  description?: string;
}

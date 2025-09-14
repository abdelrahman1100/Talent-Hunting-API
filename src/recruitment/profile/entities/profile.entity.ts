import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  OneToMany,
  OneToOne,
  JoinColumn,
} from 'typeorm';
import { Skill } from './skill.entity';
import { Experience } from './experience.entity';
import { Education } from './education.entity';
import { BaseEntity } from '../../../shared/base.entity';
import { User } from '@/admin/user/entities/user.entity';
import { Application } from '@/recruitment/application/entities/application.entity';

@Entity({ name: 'profile', schema: 'recruitment' })
export class Profile extends BaseEntity {
  @Column({ type: 'text' })
  summary: string;

  @Column({ type: 'text' })
  cvFile: string;

  @Column({ nullable: true })
  linkedinUrl?: string;

  @OneToMany(() => Skill, (skill) => skill.profile, { cascade: true })
  skills: Skill[];

  @OneToMany(() => Experience, (exp) => exp.profile, { cascade: true })
  experiences: Experience[];

  @OneToMany(() => Education, (edu) => edu.profile, { cascade: true })
  educations: Education[];

  // relation with user one to one
  @OneToOne(() => User, (user) => user.profile, {
    nullable: false,
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'user_id' })
  user: User;

  // relation with application one to many
  @OneToMany(() => Application, (application) => application.profile)
  applications: Application[];
}

import { Entity, PrimaryGeneratedColumn, Column, ManyToOne } from 'typeorm';
import { Profile } from './profile.entity';

@Entity({ name: 'skill', schema: 'recruitment' })
export class Skill {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  name: string;

  @Column({ nullable: true })
  level?: string;

  @ManyToOne(() => Profile, (profile) => profile.skills, {
    onDelete: 'CASCADE',
  })
  profile: Profile;
}

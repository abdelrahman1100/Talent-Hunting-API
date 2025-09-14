import { Entity, PrimaryGeneratedColumn, Column, ManyToOne } from 'typeorm';
import { Profile } from './profile.entity';

@Entity({ name: 'experience', schema: 'recruitment' })
export class Experience {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  title: string;

  @Column()
  company: string;

  @Column()
  years: number;

  @ManyToOne(() => Profile, (profile) => profile.experiences, {
    onDelete: 'CASCADE',
  })
  profile: Profile;
}

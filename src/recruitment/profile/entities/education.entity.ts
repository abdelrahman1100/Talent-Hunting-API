import { Entity, PrimaryGeneratedColumn, Column, ManyToOne } from 'typeorm';
import { Profile } from './profile.entity';

@Entity({ name: 'education', schema: 'recruitment' })
export class Education {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  degree: string;

  @Column()
  university: string;

  @Column()
  year: number;

  @ManyToOne(() => Profile, (profile) => profile.educations, {
    onDelete: 'CASCADE',
  })
  profile: Profile;
}

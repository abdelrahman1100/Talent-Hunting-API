import { Column, Entity, JoinColumn, ManyToOne } from 'typeorm';
import { BaseEntity } from '@/shared/base.entity';
import { Status } from '../enums/application-status.enum';
import { Opportunity } from '@/recruitment/opportunity/entities/opportunity.entity';
import { Profile } from '@/recruitment/profile/entities/profile.entity';

@Entity({ name: 'application', schema: 'recruitment' })
export class Application extends BaseEntity {
  @Column({ type: 'enum', enum: Status, default: Status.PENDING })
  application_status: Status;

  @ManyToOne(() => Opportunity, (opportunity) => opportunity.applications, {
    eager: true,
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'opportunity_id' })
  opportunity: Opportunity;

  @ManyToOne(() => Profile, (profile) => profile.applications, {
    eager: true,
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'profile_id' })
  profile: Profile;
}

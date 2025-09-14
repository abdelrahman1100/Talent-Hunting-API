import { Module } from '@nestjs/common';
import { OpportunityModule } from './opportunity/opportunity.module';
import { ProfileModule } from './profile/profile.module';
import { ApplicationModule } from './application/application.module';

@Module({
  imports: [ProfileModule, OpportunityModule, ApplicationModule],
})
export class RecruitmentModule {}

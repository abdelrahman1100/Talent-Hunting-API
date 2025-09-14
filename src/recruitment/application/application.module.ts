import { Module } from '@nestjs/common';
import { ApplicationController } from './controllers/application.controller';
import { ApplicationService } from './services/application.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Application } from './entities/application.entity';
import { Opportunity } from '../opportunity/entities/opportunity.entity';
import { OpportunityModule } from '../opportunity/opportunity.module';
import { Profile } from '../profile/entities/profile.entity';
import { ProfileModule } from '../profile/profile.module';
import { AdminModule } from '@/admin/admin.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Application, Opportunity, Profile]),
    OpportunityModule,
    ProfileModule,
    AdminModule,
  ],
  controllers: [ApplicationController],
  providers: [ApplicationService],
  exports: [ApplicationService],
})
export class ApplicationModule {}

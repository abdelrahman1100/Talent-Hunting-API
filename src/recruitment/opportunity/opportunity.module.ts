import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Opportunity } from './entities/opportunity.entity';
import { OpportunityController } from './controllers/opporunity.controller';
import { OpportunityService } from './services/opportunity.service';
import { Department } from '@/admin/department/entities/department.entity';
import { User } from '@/admin/user/entities/user.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Opportunity, Department, User])],
  controllers: [OpportunityController],
  providers: [OpportunityService],
  exports: [OpportunityService],
})
export class OpportunityModule {}

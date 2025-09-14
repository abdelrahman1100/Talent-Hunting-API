import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Profile } from './entities/profile.entity';
import { ProfileController } from './controllers/profile.controller';
import { ProfileService } from './services/profile.service';
import { Skill } from './entities/skill.entity';
import { Experience } from './entities/experience.entity';
import { Education } from './entities/education.entity';
import { User } from '@/admin/user/entities/user.entity';
import { SkillService } from './services/skill.service';
import { EducationService } from './services/education.service';
import { ExperienceService } from './services/experience.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([Profile, Skill, Experience, Education, User]),
  ],
  controllers: [ProfileController],
  providers: [
    ProfileService,
    SkillService,
    EducationService,
    ExperienceService,
  ],
  exports: [ProfileService, SkillService, EducationService, ExperienceService],
})
export class ProfileModule {}

import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  NotFoundException,
  Delete,
  Req,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiParam, ApiResponse } from '@nestjs/swagger';
import { ProfileService } from '../services/profile.service';
import { CreateProfileDto } from '../dtos/create-profile.dto';
import { UpdateProfileDto } from '../dtos/update-profile.dto';
import { UpdateSkillDto } from '../dtos/update-skill.dto';
import { Profile } from '../entities/profile.entity';
import { Skill } from '../entities/skill.entity';
import { RolesGuard } from '@/auth/guards/roles.guard';
import { Roles } from '@/auth/decorators/roles.decorator';
import { CreateSkillDto } from '../dtos/create-skill.dto';
import { SkillService } from '../services/skill.service';
import { EducationService } from '../services/education.service';
import { Education } from '../entities/education.entity';
import { CreateEducationDto } from '../dtos/create-education.dto';
import { UpdateEducationDto } from '../dtos/update-education.dto';
import { Experience } from '../entities/experience.entity';
import { CreateExperienceDto } from '../dtos/create-experience.dto';
import { UpdateExperienceDto } from '../dtos/update-experience.dto';
import { ExperienceService } from '../services/experience.service';

@ApiTags('Profile')
@UseGuards(RolesGuard)
@Roles('user', 'admin', 'recruiter')
@Controller('recruitment/profile')
export class ProfileController {
  constructor(
    private readonly profileService: ProfileService,
    private readonly skillService: SkillService,
    private readonly educationService: EducationService,
    private readonly experienceService: ExperienceService,
  ) {}
  @Get('by-profile/:profile_id')
  @ApiOperation({ summary: 'Get profile by profileId including user relation' })
  @ApiParam({ name: 'profile_id', type: Number })
  @ApiResponse({ status: 200, description: 'Profile found', type: Profile })
  @ApiResponse({ status: 404, description: 'Profile not found' })
  async getByProfileId(
    @Param('profile_id') profile_id: number,
  ): Promise<Profile> {
    const profile = await this.profileService.getProfileById(profile_id);
    if (!profile) throw new NotFoundException('Profile not found');
    return profile;
  }

  @Post()
  @ApiOperation({
    summary: 'Create a new profile with skills, experience, and education',
  })
  @ApiResponse({ status: 201, description: 'Profile created', type: Profile })
  async create(
    @Body() body: CreateProfileDto,
    @Req() req: any,
  ): Promise<Profile> {
    return this.profileService.createProfile(body, req.user.sub);
  }

  @Get(':user_id')
  @ApiOperation({ summary: 'Get profile by userId including nested entities' })
  @ApiParam({ name: 'user_id', type: Number })
  @ApiResponse({ status: 200, description: 'Profile found', type: Profile })
  @ApiResponse({ status: 404, description: 'Profile not found' })
  async getByUserId(@Param('user_id') user_id: number): Promise<Profile> {
    const profile = await this.profileService.getProfileByUserId(user_id);
    if (!profile) throw new NotFoundException('Profile not found');
    return profile;
  }

  @Patch(':user_id')
  @ApiOperation({
    summary: 'Partially update profile fields or nested relations',
  })
  @ApiParam({ name: 'user_id', type: Number })
  @ApiResponse({
    status: 200,
    description: 'Profile updated',
  })
  async update(
    @Param('user_id') user_id: number,
    @Body() body: UpdateProfileDto,
    @Req() req: any,
  ): Promise<{ message: string }> {
    return this.profileService.updateProfile(user_id, body, req.user.sub);
  }

  @Delete(':user_id')
  @ApiOperation({ summary: 'Delete profile by userId' })
  @ApiParam({ name: 'user_id', type: Number })
  @ApiResponse({ status: 200, description: 'Profile deleted' })
  async delete(
    @Param('user_id') user_id: number,
    @Req() req: any,
  ): Promise<{ message: string }> {
    console.log('hereee');
    return this.profileService.deleteProfile(user_id, req.user.sub);
  }

  @Post(':profile_id/skills')
  @ApiOperation({ summary: 'Create a new skill for a profile' })
  @ApiParam({ name: 'profile_id', type: Number })
  @ApiResponse({ status: 201, description: 'Skill created', type: Skill })
  async createSkill(
    @Param('profile_id') profile_id: number,
    @Body() body: CreateSkillDto,
    @Req() req: any,
  ): Promise<Skill> {
    return this.skillService.createSkill(profile_id, body, req.user.sub);
  }

  @Get(':profile_id/skills')
  @ApiOperation({ summary: 'Get skills by profileId' })
  @ApiParam({ name: 'profile_id', type: Number })
  @ApiResponse({ status: 200, description: 'Skills found', type: [Skill] })
  async getSkillsByProfileId(
    @Param('profile_id') profile_id: number,
  ): Promise<Skill[]> {
    return this.skillService.getSkillsByProfileId(profile_id);
  }

  @Patch(':profile_id/skills/:skillId')
  @ApiOperation({
    summary: 'Update a specific skill by ID',
  })
  @ApiParam({ name: 'profile_id', type: Number })
  @ApiParam({ name: 'skillId', type: Number })
  @ApiResponse({
    status: 200,
    description: 'Skill updated',
    type: Skill,
  })
  async updateSingleSkill(
    @Param('profile_id') profile_id: number,
    @Param('skillId') skillId: number,
    @Body() body: UpdateSkillDto,
    @Req() req: any,
  ): Promise<{ message: string }> {
    const result = await this.skillService.updateSingleSkill(
      profile_id,
      skillId,
      body,
      req.user.sub,
    );
    return result;
  }

  @Delete(':profile_id/skills/:skillId')
  @ApiOperation({
    summary: 'Delete a specific skill by ID',
  })
  @ApiParam({ name: 'profile_id', type: Number })
  @ApiParam({ name: 'skillId', type: Number })
  @ApiResponse({
    status: 200,
    description: 'Skill deleted',
  })
  async deleteSkill(
    @Param('profile_id') profile_id: number,
    @Param('skillId') skillId: number,
    @Req() req: any,
  ): Promise<{ message: string }> {
    return this.skillService.deleteSkill(profile_id, skillId, req.user.sub);
  }

  @Post(':profile_id/educations')
  @ApiOperation({ summary: 'Create a new education for a profile' })
  @ApiParam({ name: 'profile_id', type: Number })
  @ApiResponse({
    status: 201,
    description: 'Education created',
    type: Education,
  })
  async createEducation(
    @Param('profile_id') profile_id: number,
    @Body() body: CreateEducationDto,
    @Req() req: any,
  ): Promise<Education> {
    return this.educationService.createEducation(
      profile_id,
      body,
      req.user.sub,
    );
  }

  @Get(':profile_id/educations')
  @ApiOperation({ summary: 'Get educations by profileId' })
  @ApiParam({ name: 'profile_id', type: Number })
  @ApiResponse({
    status: 200,
    description: 'Educations found',
    type: [Education],
  })
  async getEducationsByProfileId(
    @Param('profile_id') profile_id: number,
  ): Promise<Education[]> {
    return this.educationService.getEducationsByProfileId(profile_id);
  }

  @Patch(':profile_id/educations/:educationId')
  @ApiOperation({ summary: 'Update a specific education by ID' })
  @ApiParam({ name: 'profile_id', type: Number })
  @ApiParam({ name: 'educationId', type: Number })
  @ApiResponse({
    status: 200,
    description: 'Education updated',
    type: Education,
  })
  async updateEducation(
    @Param('profile_id') profile_id: number,
    @Param('educationId') educationId: number,
    @Body() body: UpdateEducationDto,
    @Req() req: any,
  ): Promise<{ message: string }> {
    return this.educationService.updateEducation(
      profile_id,
      educationId,
      body,
      req.user.sub,
    );
  }

  @Delete(':profile_id/educations/:educationId')
  @ApiOperation({ summary: 'Delete a specific education by ID' })
  @ApiParam({ name: 'profile_id', type: Number })
  @ApiParam({ name: 'educationId', type: Number })
  @ApiResponse({ status: 200, description: 'Education deleted' })
  async deleteEducation(
    @Param('profile_id') profile_id: number,
    @Param('educationId') educationId: number,
    @Req() req: any,
  ): Promise<{ message: string }> {
    return this.educationService.deleteEducation(
      profile_id,
      educationId,
      req.user.sub,
    );
  }

  @Post(':profile_id/experiences')
  @ApiOperation({ summary: 'Create a new experience for a profile' })
  @ApiParam({ name: 'profile_id', type: Number })
  @ApiResponse({
    status: 201,
    description: 'Experience created',
    type: Experience,
  })
  async createExperience(
    @Param('profile_id') profile_id: number,
    @Body() body: CreateExperienceDto,
    @Req() req: any,
  ): Promise<Experience> {
    return this.experienceService.createExperience(
      profile_id,
      body,
      req.user.sub,
    );
  }

  @Get(':profile_id/experiences')
  @ApiOperation({ summary: 'Get experiences by profileId' })
  @ApiParam({ name: 'profile_id', type: Number })
  @ApiResponse({
    status: 200,
    description: 'Experiences found',
    type: [Experience],
  })
  async getExperiencesByProfileId(
    @Param('profile_id') profile_id: number,
  ): Promise<Experience[]> {
    return this.experienceService.getExperiencesByProfileId(profile_id);
  }

  @Patch(':profile_id/experiences/:experienceId')
  @ApiOperation({ summary: 'Update a specific experience by ID' })
  @ApiParam({ name: 'profile_id', type: Number })
  @ApiParam({ name: 'experienceId', type: Number })
  @ApiResponse({
    status: 200,
    description: 'Experience updated',
    type: Experience,
  })
  async updateExperience(
    @Param('profile_id') profile_id: number,
    @Param('experienceId') experienceId: number,
    @Body() body: UpdateExperienceDto,
    @Req() req: any,
  ): Promise<{ message: string }> {
    return this.experienceService.updateExperience(
      profile_id,
      experienceId,
      body,
      req.user.sub,
    );
  }

  @Delete(':profile_id/experiences/:experienceId')
  @ApiOperation({ summary: 'Delete a specific experience by ID' })
  @ApiParam({ name: 'profile_id', type: Number })
  @ApiParam({ name: 'experienceId', type: Number })
  @ApiResponse({ status: 200, description: 'Experience deleted' })
  async deleteExperience(
    @Param('profile_id') profile_id: number,
    @Param('experienceId') experienceId: number,
    @Req() req: any,
  ): Promise<{ message: string }> {
    return this.experienceService.deleteExperience(
      profile_id,
      experienceId,
      req.user.sub,
    );
  }
}

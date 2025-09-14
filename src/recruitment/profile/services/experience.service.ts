import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Experience } from '../entities/experience.entity';
import { User } from '@/admin/user/entities/user.entity';
import { Profile } from '../entities/profile.entity';
import { getUserWithRoles, hasRole } from '@/recruitment/lib/check-role.helper';
import { CreateExperienceDto } from '../dtos/create-experience.dto';
import { UpdateExperienceDto } from '../dtos/update-experience.dto';

@Injectable()
export class ExperienceService {
  constructor(
    @InjectRepository(Experience)
    private readonly experienceRepo: Repository<Experience>,

    @InjectRepository(Profile)
    private readonly profileRepo: Repository<Profile>,

    @InjectRepository(User)
    private readonly userRepo: Repository<User>,
  ) {}

  async createExperience(
    profileId: number,
    createExperienceDto: CreateExperienceDto,
    requesterUserId: number,
  ) {
    const user = await getUserWithRoles(this.userRepo, requesterUserId);

    const profile = await this.profileRepo.findOne({
      where: { id: profileId },
      relations: ['user'],
    });
    if (!profile) {
      throw new NotFoundException(
        `Cannot create experience: profile with id ${profileId} not found`,
      );
    }

    //permission check
    if (hasRole(user, 'admin')) {
      // Admin can create experience for any profile
    } else if (
      (hasRole(user, 'user') || hasRole(user, 'recruiter')) &&
      profile.user?.id === requesterUserId
    ) {
      // User/recruiter can only create experience for their own profile
    } else {
      throw new ForbiddenException(
        'You do not have permission to create experience for this profile',
      );
    }

    return await this.experienceRepo.save({
      ...createExperienceDto,
      profile,
    });
  }

  async getExperiencesByProfileId(profileId: number) {
    const experiences = await this.experienceRepo.find({
      where: { profile: { id: profileId } },
      relations: ['profile'],
    });

    if (!experiences) {
      throw new NotFoundException(
        `Cannot get experiences: experiences for profile id ${profileId} not found`,
      );
    }

    return experiences;
  }

  async updateExperience(
    profileId: number,
    experienceId: number,
    updateExperienceDto: UpdateExperienceDto,
    requesterUserId: number,
  ) {
    const user = await getUserWithRoles(this.userRepo, requesterUserId);

    const profile = await this.profileRepo.findOne({
      where: { id: profileId },
      relations: ['user'],
    });
    if (!profile) {
      throw new NotFoundException(
        `Cannot update experience: profile with id ${profileId} not found`,
      );
    }

    const experience = await this.experienceRepo.findOne({
      where: { id: experienceId },
      relations: ['profile'],
    });
    if (!experience) {
      throw new NotFoundException(
        `Cannot update experience: experience with id ${experienceId} not found`,
      );
    }

    //permission check
    if (hasRole(user, 'admin')) {
      // Admin can update experience for any profile
    } else if (
      (hasRole(user, 'user') || hasRole(user, 'recruiter')) &&
      profile.user?.id === requesterUserId
    ) {
      // User/recruiter can only update experience for their own profile
    } else {
      throw new ForbiddenException(
        'You do not have permission to update experience for this profile',
      );
    }

    await this.experienceRepo.update(experienceId, {
      ...updateExperienceDto,
    });
    return { message: 'Experience updated successfully' };
  }

  async deleteExperience(
    profileId: number,
    experienceId: number,
    requesterUserId: number,
  ) {
    const user = await getUserWithRoles(this.userRepo, requesterUserId);

    const profile = await this.profileRepo.findOne({
      where: { id: profileId },
      relations: ['user'],
    });
    if (!profile) {
      throw new NotFoundException(
        `Cannot delete experience: profile with id ${profileId} not found`,
      );
    }

    const experience = await this.experienceRepo.findOne({
      where: { id: experienceId },
      relations: ['profile'],
    });
    if (!experience) {
      throw new NotFoundException(
        `Cannot delete experience: experience with id ${experienceId} not found`,
      );
    }

    //permission check
    if (hasRole(user, 'admin')) {
      // Admin can delete experience for any profile
    } else if (
      (hasRole(user, 'user') || hasRole(user, 'recruiter')) &&
      profile.user?.id === requesterUserId
    ) {
      // User/recruiter can only delete experience for their own profile
    } else {
      throw new ForbiddenException(
        'You do not have permission to delete experience for this profile',
      );
    }

    await this.experienceRepo.delete(experienceId);
    return { message: 'Experience deleted successfully' };
  }
}

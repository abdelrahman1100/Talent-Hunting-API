import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { Education } from '../entities/education.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateEducationDto } from '../dtos/create-education.dto';
import { Profile } from '../entities/profile.entity';
import { User } from '@/admin/user/entities/user.entity';
import { getUserWithRoles, hasRole } from '@/recruitment/lib/check-role.helper';
import { UpdateEducationDto } from '../dtos/update-education.dto';
@Injectable()
export class EducationService {
  constructor(
    @InjectRepository(Education)
    private readonly educationRepo: Repository<Education>,

    @InjectRepository(Profile)
    private readonly profileRepo: Repository<Profile>,

    @InjectRepository(User)
    private readonly userRepo: Repository<User>,
  ) {}

  async createEducation(
    profileId: number,
    createEducationDto: CreateEducationDto,
    requesterUserId: number,
  ) {
    const user = await getUserWithRoles(this.userRepo, requesterUserId);

    const profile = await this.profileRepo.findOne({
      where: { id: profileId },
      relations: ['user'],
    });
    if (!profile) {
      throw new NotFoundException(
        `Cannot create education: profile with id ${profileId} not found`,
      );
    }

    //permission check
    if (hasRole(user, 'admin')) {
      // Admin can create education for any profile
    } else if (
      (hasRole(user, 'user') || hasRole(user, 'recruiter')) &&
      profile.user?.id === requesterUserId
    ) {
      // User/recruiter can only create education for their own profile
    } else {
      throw new ForbiddenException(
        'You do not have permission to create education for this profile',
      );
    }

    return await this.educationRepo.save({
      ...createEducationDto,
      profile,
    });
  }

  async getEducationsByProfileId(profileId: number) {
    const educations = await this.educationRepo.find({
      where: { profile: { id: profileId } },
      relations: ['profile'],
    });

    if (!educations) {
      throw new NotFoundException(
        `Cannot get educations: educations for profile id ${profileId} not found`,
      );
    }

    return educations;
  }

  async updateEducation(
    profileId: number,
    educationId: number,
    updateEducationDto: UpdateEducationDto,
    requesterUserId: number,
  ) {
    const user = await getUserWithRoles(this.userRepo, requesterUserId);

    const profile = await this.profileRepo.findOne({
      where: { id: profileId },
      relations: ['user'],
    });
    if (!profile) {
      throw new NotFoundException(
        `Cannot update education: profile with id ${profileId} not found`,
      );
    }

    const education = await this.educationRepo.findOne({
      where: { id: educationId },
      relations: ['profile'],
    });
    if (!education) {
      throw new NotFoundException(
        `Cannot update education: education with id ${educationId} not found`,
      );
    }

    //permission check
    if (hasRole(user, 'admin')) {
      // Admin can update education for any profile
    } else if (
      (hasRole(user, 'user') || hasRole(user, 'recruiter')) &&
      profile.user?.id === requesterUserId
    ) {
      // User/recruiter can only update education for their own profile
    } else {
      throw new ForbiddenException(
        'You do not have permission to update education for this profile',
      );
    }

    await this.educationRepo.update(educationId, {
      ...updateEducationDto,
    });
    return { message: 'Education updated successfully' };
  }

  async deleteEducation(
    profileId: number,
    educationId: number,
    requesterUserId: number,
  ) {
    const user = await getUserWithRoles(this.userRepo, requesterUserId);

    const profile = await this.profileRepo.findOne({
      where: { id: profileId },
      relations: ['user'],
    });
    if (!profile) {
      throw new NotFoundException(
        `Cannot delete education: profile with id ${profileId} not found`,
      );
    }

    const education = await this.educationRepo.findOne({
      where: { id: educationId },
      relations: ['profile'],
    });
    if (!education) {
      throw new NotFoundException(
        `Cannot delete education: education with id ${educationId} not found`,
      );
    }

    //permission check
    if (hasRole(user, 'admin')) {
      // Admin can delete education for any profile
    } else if (
      (hasRole(user, 'user') || hasRole(user, 'recruiter')) &&
      profile.user?.id === requesterUserId
    ) {
      // User/recruiter can only delete education for their own profile
    } else {
      throw new ForbiddenException(
        'You do not have permission to delete education for this profile',
      );
    }

    await this.educationRepo.delete(educationId);
    return { message: 'Education deleted successfully' };
  }
}

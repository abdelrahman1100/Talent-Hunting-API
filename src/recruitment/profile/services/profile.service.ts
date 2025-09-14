import {
  Injectable,
  NotFoundException,
  BadRequestException,
  InternalServerErrorException,
  ConflictException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectDataSource, InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { Profile } from '../entities/profile.entity';
import { Skill } from '../entities/skill.entity';
import { Experience } from '../entities/experience.entity';
import { Education } from '../entities/education.entity';
import { CreateProfileDto } from '../dtos/create-profile.dto';
import { UpdateProfileDto } from '../dtos/update-profile.dto';
import { UpdateSkillDto } from '../dtos/update-skill.dto';
import { User } from '@/admin/user/entities/user.entity';
import { getUserWithRoles, hasRole } from '@/recruitment/lib/check-role.helper';

@Injectable()
export class ProfileService {
  constructor(
    @InjectRepository(Profile)
    private readonly profileRepo: Repository<Profile>,

    @InjectRepository(Skill)
    private readonly skillRepo: Repository<Skill>,

    @InjectRepository(Experience)
    private readonly expRepo: Repository<Experience>,

    @InjectRepository(Education)
    private readonly eduRepo: Repository<Education>,

    @InjectRepository(User)
    private readonly userRepo: Repository<User>,

    @InjectDataSource()
    private readonly dataSource: DataSource,
  ) {}

  async createProfile(dto: CreateProfileDto, user_id: number) {
    const existing = await this.profileRepo.findOne({
      where: { user: { id: user_id } },
    });
    if (existing) {
      throw new ConflictException('Profile already exists for this user');
    }
    try {
      return await this.profileRepo.save({
        ...dto,
        user: { id: user_id },
        created_by: user_id,
        skills: dto.skills,
        experiences: dto.experiences,
        educations: dto.educations,
      });
    } catch (error) {
      throw new BadRequestException('Failed to create profile');
    }
  }

  async getProfileByUserId(userId: number) {
    const profile = await this.profileRepo.findOne({
      where: { user: { id: userId } },
      relations: ['skills', 'experiences', 'educations'],
    });

    if (!profile) {
      throw new NotFoundException(`Profile with userId ${userId} not found`);
    }

    return profile;
  }

  async getProfileById(profileId: number) {
    const profile = await this.profileRepo.findOne({
      where: { id: profileId },
      relations: ['user'], // Only fetch one-to-one or many-to-one here
    });

    if (!profile) throw new NotFoundException('Profile not found');

    // Fetch one-to-many relations separately
    profile.skills = await this.skillRepo.find({
      where: { profile: { id: profileId } },
    });
    profile.experiences = await this.expRepo.find({
      where: { profile: { id: profileId } },
    });
    profile.educations = await this.eduRepo.find({
      where: { profile: { id: profileId } },
    });

    return profile;
  }
  async updateProfile(
    targetUserId: number,
    dto: UpdateProfileDto,
    requesterUserId: number,
  ) {
    // Fetch user with roles and profile
    const user = await getUserWithRoles(this.userRepo, requesterUserId);

    const profile = await this.profileRepo.findOne({
      where: { user: { id: targetUserId } },
      relations: ['user'],
    });

    if (!profile) {
      throw new NotFoundException(
        `Cannot update: profile for user id ${targetUserId} not found`,
      );
    }
    // Permission check
    if (hasRole(user, 'admin')) {
      // Admin can update skills for any profile
    } else if (
      (hasRole(user, 'user') || hasRole(user, 'recruiter')) &&
      profile.user?.id === requesterUserId
    ) {
      // User/recruiter can only update skills for their own profile
    } else {
      throw new ForbiddenException(
        'You do not have permission to update this profile',
      );
    }
    try {
      await this.profileRepo.update(
        { id: profile.id },
        {
          summary: dto.summary,
          cvFile: dto.cvFile,
          linkedinUrl: dto.linkedinUrl,
          last_updated_by: requesterUserId,
        },
      );
      return { message: 'Profile updated successfully' };
    } catch (err) {
      throw new InternalServerErrorException(
        'Failed to update profile: ' + err.message,
      );
    }
  }

  async deleteProfile(targetUserId: number, requesterUserId: number) {
    // Fetch user with roles and profile
    const user = await getUserWithRoles(this.userRepo, requesterUserId);

    // Fetch the profile by user ID (from param)
    const profile = await this.profileRepo.findOne({
      where: { user: { id: targetUserId } },
      relations: ['user'],
    });
    if (!profile) {
      throw new NotFoundException(
        `Cannot delete: profile for user id ${targetUserId} not found`,
      );
    }

    // Permission check
    if (hasRole(user, 'admin')) {
      // proceed
    } else if (
      (hasRole(user, 'user') || hasRole(user, 'recruiter')) &&
      profile.user &&
      profile.user.id === requesterUserId
    ) {
      // proceed
    } else {
      throw new ForbiddenException(
        'You do not have permission to delete this profile',
      );
    }

    try {
      await this.profileRepo.remove(profile);
      return { message: 'Profile deleted successfully' };
    } catch (error) {
      throw new InternalServerErrorException('Error deleting profile');
    }
  }
}

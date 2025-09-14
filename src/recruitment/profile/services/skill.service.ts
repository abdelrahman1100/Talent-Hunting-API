import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Skill } from '../entities/skill.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { getUserWithRoles, hasRole } from '@/recruitment/lib/check-role.helper';
import { Profile } from '../entities/profile.entity';
import { User } from '@/admin/user/entities/user.entity';
import { UpdateSkillDto } from '../dtos/update-skill.dto';
import { CreateSkillDto } from '../dtos/create-skill.dto';

@Injectable()
export class SkillService {
  constructor(
    @InjectRepository(Skill)
    private readonly skillRepo: Repository<Skill>,

    @InjectRepository(Profile)
    private readonly profileRepo: Repository<Profile>,

    @InjectRepository(User)
    private readonly userRepo: Repository<User>,
  ) {}

  async createSkill(
    profileId: number,
    createSkillDto: CreateSkillDto,
    requesterUserId: number,
  ) {
    const user = await getUserWithRoles(this.userRepo, requesterUserId);

    const profile = await this.profileRepo.findOne({
      where: { id: profileId },
      relations: ['user'],
    });
    if (!profile) {
      throw new NotFoundException(
        `Cannot create skill: profile with id ${profileId} not found`,
      );
    }
    //permission check
    if (hasRole(user, 'admin')) {
      // Admin can create skills for any profile
    } else if (
      (hasRole(user, 'user') || hasRole(user, 'recruiter')) &&
      profile.user?.id === requesterUserId
    ) {
      // User/recruiter can only create skills for their own profile
    } else {
      throw new ForbiddenException(
        'You do not have permission to create skill for this profile',
      );
    }

    return await this.skillRepo.save({
      ...createSkillDto,
      profile,
    });
  }

  async getSkillsByProfileId(profileId: number) {
    const skills = await this.skillRepo.find({
      where: { profile: { id: profileId } },
      relations: ['profile'],
    });

    if (!skills) {
      throw new NotFoundException(
        `Cannot get skills: skills for profile id ${profileId} not found`,
      );
    }

    return skills;
  }

  async updateSingleSkill(
    profileId: number,
    skillId: number,
    updateSkillDto: UpdateSkillDto,
    requesterUserId: number,
  ) {
    // Fetch user with roles
    const user = await getUserWithRoles(this.userRepo, requesterUserId);

    // Fetch the profile by profile ID
    const profile = await this.profileRepo.findOne({
      where: { id: profileId },
      relations: ['skills', 'user'],
    });
    if (!profile) {
      throw new NotFoundException(
        `Cannot update: profile with id ${profileId} not found`,
      );
    }

    const skill = await this.skillRepo.findOne({
      where: { id: skillId, profile: { id: profile.id } },
    });
    if (!skill) {
      throw new NotFoundException(`Skill with id ${skillId} not found`);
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
        'You do not have permission to update this skill',
      );
    }

    // Update the skill
    await this.skillRepo.update(skillId, {
      name: updateSkillDto.name,
      level: updateSkillDto.level,
    });
    return { message: 'Skill updated successfully' };
  }

  async deleteSkill(
    profileId: number,
    skillId: number,
    requesterUserId: number,
  ) {
    // Fetch user with roles
    const user = await getUserWithRoles(this.userRepo, requesterUserId);

    // Fetch the profile by profile ID
    const profile = await this.profileRepo.findOne({
      where: { id: profileId },
      relations: ['skills', 'user'],
    });
    if (!profile) {
      throw new NotFoundException(
        `Cannot delete: profile with id ${profileId} not found`,
      );
    }

    // Permission check
    if (hasRole(user, 'admin')) {
      // Admin can delete skills for any profile
    } else if (
      (hasRole(user, 'user') || hasRole(user, 'recruiter')) &&
      profile.user?.id === requesterUserId
    ) {
      // User/recruiter can only delete skills for their own profile
    } else {
      throw new ForbiddenException(
        'You do not have permission to delete this skill',
      );
    }

    // Find the specific skill
    const skill = await this.skillRepo.findOne({
      where: { id: skillId, profile: { id: profile.id } },
    });

    if (!skill) {
      throw new NotFoundException(`Skill with id ${skillId} not found`);
    }

    // Delete the skill
    await this.skillRepo.delete(skillId);
    return { message: 'Skill deleted successfully' };
  }
}

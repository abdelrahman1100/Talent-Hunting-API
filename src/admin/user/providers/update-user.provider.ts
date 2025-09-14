// src/modules/admin/providers/update-user.provider.ts

import {
  Injectable,
  BadRequestException,
  ConflictException,
  InternalServerErrorException,
  Inject,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Not } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { User } from '@/admin/user/entities/user.entity';
import { UpdateUserDto } from '@/admin/user/dtos/update-user.dto';
import { UserValidatorService } from './user-validator.provider';
import { Company } from '@/admin/company/entities/company.entity';

@Injectable()
export class UpdateUserProvider {
  constructor(
    /** Inject User Repository */
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,

    /** Inject Company Repository */
    @InjectRepository(Company)
    private readonly companyRepository: Repository<Company>,

    /** Inject User Validator Service */
    @Inject(UserValidatorService)
    private readonly userValidator: UserValidatorService,
  ) {}

  async updateUser(
    id: number,
    updateUserDto: UpdateUserDto,
    UpdatedByUserId: number,
  ): Promise<User> {
    /** Check if user exists with department and company relations */
    const user = await this.userRepository.findOne({
      where: { id },
      relations: ['roles', 'department', 'department.company'],
    });

    if (!user) throw new BadRequestException('User not found');

    /** Check if email is unique */
    if (updateUserDto.email) {
      const existingUser = await this.userRepository.findOne({
        where: {
          email: updateUserDto.email,
          id: Not(id),
        },
      });

      if (existingUser) {
        throw new ConflictException('User with this email already exists');
      }
    }

    /** Check if name is unique */
    if (updateUserDto.name) {
      const existingUserByName = await this.userRepository.findOne({
        where: {
          name: updateUserDto.name,
          id: Not(id),
        },
      });

      if (existingUserByName) {
        throw new ConflictException('User with this name already exists');
      }
    }

    try {
      /** Store old company for employee count update */
      const oldCompany = user.department?.company;

      /** Update roles (if provided) */
      if (updateUserDto.role_ids) {
        const roles = await this.userValidator.getValidRoles(
          updateUserDto.role_ids,
        );
        if (roles) {
          user.roles = roles;
        }
      }

      /** Update department (if provided) */
      if (updateUserDto.department_id !== undefined) {
        const { department, company: newCompany } =
          await this.userValidator.getValidDepartment(
            updateUserDto.department_id,
          );

        if (department) {
          user.department = department;
        }

        /** Update employee counts for companies */
        await this.updateEmployeeCounts(oldCompany, newCompany);
      }

      /** Check if gender is valid */
      if (updateUserDto.gender_id !== undefined) {
        const gender = await this.userValidator.getValidLookup(
          updateUserDto.gender_id,
          'gender',
        );
        if (gender) {
          user.gender = gender;
        }
      }

      /** Check if nationality is valid */
      if (updateUserDto.nationality_id !== undefined) {
        const nationality = await this.userValidator.getValidLookup(
          updateUserDto.nationality_id,
          'nationality',
        );
        if (nationality) {
          user.nationality = nationality;
        }
      }

      /** Update other simple fields (with nullish coalescing operator) */
      user.name = updateUserDto.name ?? user.name;
      user.email = updateUserDto.email ?? user.email;
      user.user_img = updateUserDto.user_img ?? user.user_img;
      user.last_updated_by = UpdatedByUserId;

      /** Hash new password if provided */
      if (updateUserDto.password) {
        user.password = await bcrypt.hash(updateUserDto.password, 10);
      }

      /** Save updated user */
      return await this.userRepository.save(user);
    } catch (error) {
      if (
        error instanceof BadRequestException ||
        error instanceof ConflictException
      ) {
        throw error;
      }
      throw new InternalServerErrorException('Failed to update user');
    }
  }

  /** Helper method to update employee counts when department changes */
  private async updateEmployeeCounts(
    oldCompany: Company | null,
    newCompany: Company | null,
  ): Promise<void> {
    // If moving from one company to another
    if (oldCompany && newCompany && oldCompany.id !== newCompany.id) {
      // Decrease count from old company
      oldCompany.employee_count = Math.max(0, oldCompany.employee_count - 1);
      await this.companyRepository.save(oldCompany);

      // Increase count in new company
      newCompany.employee_count += 1;
      await this.companyRepository.save(newCompany);
    }
    // If moving from no company to a company
    else if (!oldCompany && newCompany) {
      newCompany.employee_count += 1;
      await this.companyRepository.save(newCompany);
    }
    // If moving from a company to no company
    else if (oldCompany && !newCompany) {
      oldCompany.employee_count = Math.max(0, oldCompany.employee_count - 1);
      await this.companyRepository.save(oldCompany);
    }
    // If staying in the same company or both null, no change needed
  }
}

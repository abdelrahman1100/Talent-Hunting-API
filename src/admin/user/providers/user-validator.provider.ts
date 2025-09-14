// src/modules/admin/services/user-validator.service.ts

import {
  BadRequestException,
  ConflictException,
  Injectable,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ILike, In, Not, Repository } from 'typeorm';
import { User } from '@/admin/user/entities/user.entity';
import { Department } from '@/admin/department/entities/department.entity';
import { Company } from '@/admin/company/entities/company.entity';
import { LookupDetail } from '@/admin/LockUp/entities/lookup_details.entity';
import { Role } from '@/admin/role/entities/role.entity';

@Injectable()
export class UserValidatorService {
  constructor(
    /** Inject User Repository */
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,

    /** Inject Department Repository */
    @InjectRepository(Department)
    private readonly departmentRepository: Repository<Department>,

    /** Inject Company Repository */
    @InjectRepository(Company)
    private readonly companyRepository: Repository<Company>,

    /** Inject Role Repository */
    @InjectRepository(Role)
    private readonly roleRepository: Repository<Role>,

    /** Inject Lookup Repository */
    @InjectRepository(LookupDetail)
    private readonly lookupRepository: Repository<LookupDetail>,
  ) {}

  /** Ensure unique email */
  async ensureUniqueEmail(email: string): Promise<void> {
    const exists = await this.userRepository.findOne({
      where: { email: ILike(email) },
    });
    if (exists)
      throw new ConflictException('User with this email already exists');
  }

  /** Validate department and company */
  async getValidDepartment(
    departmentId?: number,
  ): Promise<{ department: Department | null; company: Company | null }> {
    if (!departmentId) return { department: null, company: null };

    const department = await this.departmentRepository.findOne({
      where: { id: departmentId },
      relations: ['company'],
    });

    if (!department) throw new BadRequestException('Department not found');
    if (!department.company)
      throw new BadRequestException('Company not found for the department');

    return { department, company: department.company };
  }

  /** Validate roles */
  async getValidRoles(roleIds?: number[]): Promise<Role[]> {
    if (!roleIds) return [];

    if (roleIds.length === 0) {
      throw new BadRequestException('At least one role must be assigned.');
    }

    const roles = await this.roleRepository.find({
      where: { id: In(roleIds) },
    });

    if (roles.length !== roleIds.length) {
      throw new BadRequestException('Some role IDs are invalid.');
    }

    return roles;
  }

  /** Validate Lookup */
  async getValidLookup(
    id: number | undefined,
    label: string,
  ): Promise<LookupDetail | null> {
    if (!id) return null;

    const item = await this.lookupRepository.findOne({ where: { id } });
    if (!item) throw new BadRequestException(`Invalid ${label} ID`);

    return item;
  }
}

import {
  Injectable,
  InternalServerErrorException,
  NotFoundException,
  ConflictException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Opportunity } from '../entities/opportunity.entity';
import { CreateOpportunityDto } from '../dtos/create-opportunity.dto';
import { UpdateOpportunityDto } from '../dtos/update-oppoetunity.dto';
import { User } from '@/admin/user/entities/user.entity';
import { getUserWithRoles, hasRole } from '@/recruitment/lib/check-role.helper';

@Injectable()
export class OpportunityService {
  constructor(
    @InjectRepository(Opportunity)
    private readonly opportunityRepository: Repository<Opportunity>,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) {}

  async createOpportunity(
    createOpportunityDto: CreateOpportunityDto,
    userId: number,
  ): Promise<Opportunity> {
    // Fetch user with roles and department
    const user = await getUserWithRoles(this.userRepository, userId);

    // Check permissions based on role
    if (hasRole(user, 'admin')) {
      // Admin can create opportunities for any department
    } else if (hasRole(user, 'recruiter')) {
      // Recruiter can only create opportunities for their own department
      if (
        !user.department ||
        user.department.id !== createOpportunityDto.departmentId
      ) {
        throw new ForbiddenException(
          'Recruiters can only create opportunities for their own department',
        );
      }
    } else {
      throw new ForbiddenException(
        'You do not have permission to create opportunities',
      );
    }

    try {
      return await this.opportunityRepository.save({
        ...createOpportunityDto,
        department: { id: createOpportunityDto.departmentId },
        user: { id: userId },
        created_by: userId,
      });
    } catch (error) {
      throw new InternalServerErrorException('Failed to create opportunity');
    }
  }
  //get all opportunities
  async findAll(filters?: {
    userId: number;
    status?: string;
    jobType?: string;
    department?: number;
    search?: string;
    sortBy?: string;
    order?: 'ASC' | 'DESC';
    page?: number;
    limit?: number;
  }): Promise<Opportunity[]> {
    const query = this.opportunityRepository
      .createQueryBuilder('opportunity')
      .leftJoinAndSelect('opportunity.department', 'department');

    let user;
    if (filters?.userId) {
      user = await getUserWithRoles(this.userRepository, filters.userId);
    }
    // Apply department filter for recruiters
    if (user && hasRole(user, 'recruiter')) {
      if (user.department?.id) {
        query.andWhere('opportunity.department_id = :department', {
          department: user.department.id,
        });
      }
    } else if (filters?.department) {
      // For admin or other users, use department filter from query param
      query.andWhere('opportunity.department_id = :department', {
        department: filters.department,
      });
    }
    if (filters?.status) {
      query.andWhere('opportunity.status = :status', {
        status: filters.status,
      });
    }
    if (filters?.jobType) {
      query.andWhere('opportunity.jobType = :jobType', {
        jobType: filters.jobType,
      });
    }
    if (filters?.search) {
      query.andWhere('opportunity.title LIKE :search', {
        search: `%${filters.search}%`,
      });
    }

    if (filters?.sortBy === 'department.name') {
      query.orderBy('department.name', filters.order || 'ASC');
    } else if (filters?.sortBy) {
      query.orderBy(`opportunity.${filters.sortBy}`, filters.order || 'ASC');
    }
    const page = filters?.page && filters.page > 0 ? filters.page : 1;
    const limit = filters?.limit && filters.limit > 0 ? filters.limit : 10;
    query.skip((page - 1) * limit).take(limit);
    try {
      console.log('Query Parameters:', query.getQueryAndParameters());
      return await query.getMany();
    } catch (error) {
      console.error('Query failed:', error);
      throw error;
    }
  }

  //get one opportunity
  async findOne(id: number): Promise<Opportunity> {
    const opportunity = await this.opportunityRepository.findOne({
      where: { id },
      relations: ['department'],
    });
    if (!opportunity) {
      throw new NotFoundException(`Opportunity with id ${id} not found`);
    }
    return opportunity;
  }

  async updateOpportunity(
    id: number,
    updateDto: UpdateOpportunityDto,
    userId: number,
  ): Promise<Opportunity> {
    // Fetch user with roles
    const user = await getUserWithRoles(this.userRepository, userId);

    // Fetch opportunity with owner and department
    const opportunity = await this.opportunityRepository.findOne({
      where: { id },
      relations: ['user', 'department'],
    });
    if (!opportunity) {
      throw new NotFoundException(`Opportunity with id ${id} not found`);
    }

    // If admin, allow
    if (hasRole(user, 'admin')) {
      // proceed
    } else if (hasRole(user, 'recruiter')) {
      // Recruiter can update opportunities within their assigned department
      if (
        !user.department ||
        opportunity.department.id !== user.department.id
      ) {
        throw new ForbiddenException(
          'Recruiters can only update opportunities within their assigned department',
        );
      }
      // Check if recruiter is trying to change department to one other than their assigned department
      if (updateDto.departmentId && user.department) {
        if (updateDto.departmentId !== user.department.id) {
          throw new ForbiddenException(
            'Recruiters can only update opportunities within their assigned department',
          );
        }
      }
    } else {
      throw new ForbiddenException(
        'You do not have permission to update this opportunity',
      );
    }

    Object.assign(opportunity, updateDto);
    if (updateDto.departmentId) {
      opportunity.department = { id: updateDto.departmentId } as any;
    }
    opportunity.last_updated_by = userId;
    return this.opportunityRepository.save(opportunity);
  }

  async deleteOpportunity(id: number, userId: number) {
    // Fetch user with roles
    const user = await getUserWithRoles(this.userRepository, userId);

    // Fetch opportunity with owner and department
    const opportunity = await this.opportunityRepository.findOne({
      where: { id },
      relations: ['user', 'department'],
    });
    if (!opportunity) {
      throw new NotFoundException(`Opportunity with id ${id} not found`);
    }

    // If admin, allow
    if (hasRole(user, 'admin')) {
      // proceed
    } else if (hasRole(user, 'recruiter')) {
      // Recruiter can delete opportunities within their assigned department
      if (
        !user.department ||
        opportunity.department.id !== user.department.id
      ) {
        throw new ForbiddenException(
          'Recruiters can only delete opportunities within their assigned department',
        );
      }
    } else {
      throw new ForbiddenException(
        'You do not have permission to delete this opportunity',
      );
    }

    try {
      await this.opportunityRepository.delete(id);
      return { message: 'Opportunity deleted successfully' };
    } catch (error) {
      throw new InternalServerErrorException('Failed to delete opportunity');
    }
  }
}

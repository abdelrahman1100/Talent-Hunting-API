import {
  Injectable,
  InternalServerErrorException,
  NotFoundException,
  ConflictException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Application } from '../entities/application.entity';
import { CreateApplicationDto } from '../dtos/create-application.dto';
import { OpportunityService } from '@/recruitment/opportunity/services/opportunity.service';
import { UpdateApplicationDto } from '../dtos/update-application.dto';
import { ProfileService } from '@/recruitment/profile/services/profile.service';
import { User } from '@/admin/user/entities/user.entity';
import { Opportunity } from '@/recruitment/opportunity/entities/opportunity.entity';
import { Status } from '../enums/application-status.enum';
import { getUserWithRoles, hasRole } from '@/recruitment/lib/check-role.helper';

@Injectable()
export class ApplicationService {
  constructor(
    @InjectRepository(Application)
    private applicationRepository: Repository<Application>,
    @InjectRepository(User)
    private userRepository: Repository<User>,
    @InjectRepository(Opportunity)
    private opportunityRepository: Repository<Opportunity>,
    private opportunityService: OpportunityService,
    private profileService: ProfileService,
  ) {}

  async createApplication(
    createApplicationDto: CreateApplicationDto,
    userId: number,
  ) {
    const profile = await this.profileService.getProfileByUserId(userId);
    const opportunity = await this.opportunityService.findOne(
      createApplicationDto.opportunity_id,
    );
    if (!opportunity || !profile) {
      throw new NotFoundException('Opportunity or profile not found');
    }
    // Check if this profile has already applied to this opportunity
    const existingApplication = await this.applicationRepository.findOne({
      where: {
        profile: { id: profile.id },
        opportunity: { id: opportunity.id },
      },
    });
    if (existingApplication) {
      throw new ConflictException(
        'Profile has already applied to this opportunity',
      );
    }
    try {
      return await this.applicationRepository.save({
        application_status: Status.PENDING,
        profile,
        opportunity,
        created_by: userId,
      });
    } catch (error) {
      throw new InternalServerErrorException('Failed to create application');
    }
  }

  //find all applications
  async findAllApplications() {
    try {
      const applications = await this.applicationRepository.find();
      if (!applications) {
        throw new NotFoundException('No applications found');
      }
      return applications;
    } catch (error) {
      throw new InternalServerErrorException('Failed to fetch applications');
    }
  }
  //find one application
  async findOneApplication(id: number, userId: number) {
    const user = await getUserWithRoles(this.userRepository, userId);

    // Fetch application with profile and opportunity
    const application = await this.applicationRepository.findOne({
      where: { id },
      relations: ['profile', 'opportunity', 'opportunity.user'],
    });
    if (!application) {
      throw new NotFoundException('Application not found');
    }

    // If admin, allow
    if (hasRole(user, 'admin')) {
      return application;
    }

    // If user or recruiter, allow if it's their own profile
    if (hasRole(user, 'user') || hasRole(user, 'recruiter')) {
      if (!user.profile || user.profile.id !== application.profile.id) {
        throw new ForbiddenException('You can only view your own application');
      }
      return application;
    }

    // If recruiter, allow only if opportunity belongs to them
    if (hasRole(user, 'recruiter')) {
      if (
        !application.opportunity.user ||
        application.opportunity.user.id !== userId
      ) {
        throw new ForbiddenException(
          'You are not assigned to this opportunity',
        );
      }
      return application;
    }

    // Otherwise, forbidden
    throw new ForbiddenException(
      'You do not have permission to view this application',
    );
  }
  //find all applications for a profile
  async findAllApplicationsForProfile(profile_id: number, userId: number) {
    const user = await getUserWithRoles(this.userRepository, userId);

    // If admin, allow
    if (hasRole(user, 'admin')) {
      const applications = await this.applicationRepository.find({
        where: { profile: { id: profile_id } },
      });
      if (!applications || applications.length === 0) {
        throw new NotFoundException('No applications found');
      }
      return applications;
    }

    // Fetch the profile to check ownership
    const profile = await this.profileService.getProfileById(profile_id);
    if (!profile) throw new NotFoundException('Profile not found');

    // If user or recruiter, allow if it's their own profile
    if (
      (hasRole(user, 'user') || hasRole(user, 'recruiter')) &&
      profile.user &&
      profile.user.id === userId
    ) {
      const applications = await this.applicationRepository.find({
        where: { profile: { id: profile_id } },
      });
      if (!applications || applications.length === 0) {
        throw new NotFoundException('No applications found');
      }
      return applications;
    }

    // Otherwise, forbidden
    throw new ForbiddenException(
      'You do not have permission to view these applications',
    );
  }
  //find all applications for an opportunity
  async findAllApplicationsForOpportunity(
    opportunity_id: number,
    userId: number,
    filters?: {
      status?: string;
      search?: string;
      sortBy?: string;
      order?: 'ASC' | 'DESC';
      page?: number;
      limit?: number;
    },
  ) {
    const user = await getUserWithRoles(this.userRepository, userId);

    // Base query
    const query = this.applicationRepository
      .createQueryBuilder('application')
      .leftJoinAndSelect('application.opportunity', 'opportunity')
      .leftJoinAndSelect('application.profile', 'profile')
      .leftJoin('profile.user', 'user')
      .where('opportunity.id = :opportunityId', {
        opportunityId: opportunity_id,
      });

    // Role checks
    if (hasRole(user, 'admin')) {
      // admin can view all applications on the opportunity
    } else if (hasRole(user, 'recruiter')) {
      // ensure the recruiter owns the opportunity
      const opportunity = await this.opportunityRepository.findOne({
        where: { id: opportunity_id },
        relations: ['user'],
      });
      if (!opportunity) throw new NotFoundException('Opportunity not found');
      if (!opportunity.user || opportunity.user.id !== userId) {
        throw new ForbiddenException(
          'You are not assigned to this opportunity',
        );
      }
    } else {
      // Otherwise, forbidden
      throw new ForbiddenException(
        'You do not have permission to view these applications',
      );
    }

    // Filters
    if (filters?.status) {
      query.andWhere('application.application_status = :status', {
        status: filters.status,
      });
    }
    if (filters?.search) {
      const isNumeric = /^\d+$/.test(filters.search);
      const params: any = { search: `%${filters.search}%` };
      const clauses: string[] = [
        'application.application_status::text ILIKE :search',
      ];
      if (isNumeric) {
        params.appId = Number(filters.search);
        clauses.push('application.id = :appId');
      }
      query.andWhere(`(${clauses.join(' OR ')})`, params);
    }

    // Sorting
    if (filters?.sortBy === 'user.name') {
      query.orderBy('user.name', filters.order || 'ASC');
    } else if (filters?.sortBy === 'opportunity.title') {
      query.orderBy('opportunity.title', filters.order || 'ASC');
    } else if (filters?.sortBy) {
      query.orderBy(`application.${filters.sortBy}`, filters.order || 'ASC');
    }

    // Pagination
    const page = filters?.page && filters.page > 0 ? filters.page : 1;
    const limit = filters?.limit && filters.limit > 0 ? filters.limit : 10;
    query.skip((page - 1) * limit).take(limit);

    const applications = await query.getMany();
    if (!applications || applications.length === 0) {
      throw new NotFoundException('No applications found');
    }
    return applications;
  }
  //update an application
  async updateApplication(
    id: number,
    updateApplicationDto: UpdateApplicationDto,
    userId: number,
  ) {
    const user = await getUserWithRoles(this.userRepository, userId);

    // Fetch application with opportunity
    const application = await this.applicationRepository.findOne({
      where: { id },
      relations: ['opportunity', 'opportunity.user'],
    });
    if (!application) {
      throw new NotFoundException('Application not found');
    }

    // If admin, allow
    if (hasRole(user, 'admin')) {
      await this.applicationRepository.update(id, {
        ...updateApplicationDto,
        last_updated_by: userId,
      });
      return { message: 'Application updated successfully' };
    }

    // If recruiter, check assignment
    if (hasRole(user, 'recruiter')) {
      if (application.opportunity.user.id !== userId) {
        throw new ForbiddenException(
          'You are not assigned to this opportunity',
        );
      }
      await this.applicationRepository.update(id, {
        ...updateApplicationDto,
        last_updated_by: userId,
      });
      return { message: 'Application updated successfully' };
    }

    // Otherwise, forbidden
    throw new ForbiddenException(
      'You do not have permission to update this application',
    );
  }

  async deleteApplication(id: number, userId: number) {
    const user = await getUserWithRoles(this.userRepository, userId);

    // Fetch application with opportunity
    const application = await this.applicationRepository.findOne({
      where: { id },
      relations: ['opportunity', 'opportunity.user'],
    });
    if (!application) {
      throw new NotFoundException('Application not found');
    }


    await this.applicationRepository.delete(id);
    return { message: 'Application deleted successfully' };
    // Otherwise, forbidden
    throw new ForbiddenException(
      'You do not have permission to delete this application',
    );
  }
}

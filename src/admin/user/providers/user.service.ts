import { User } from '../entities/user.entity';
import { Role } from '../../role/entities/role.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, ILike, In, Not } from 'typeorm';
import {
  BadRequestException,
  InternalServerErrorException,
} from '@nestjs/common';
import { CreateUserDto } from '../dtos/create-user.dto';
import { UpdateUserDto } from '../dtos/update-user.dto';
import { UpdateUserProvider } from './update-user.provider';
import { CreateUserProvider } from './create-user.provider';
import { Company } from '../../company/entities/company.entity';
import { find } from 'rxjs';
import { findByIdOrFail } from '@/admin/common/baseservice/findebyid.base';

export class UserService {
  constructor(
    /** Inject User Entity */
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,

    /**Inject UpdateUserProvider */
    private readonly updateUserProvider: UpdateUserProvider,

    /** Inject CreateUserProvider */
    private readonly createUserProvider: CreateUserProvider,

    /** Inject Company Repository */
    @InjectRepository(Company)
    private readonly companyRepository: Repository<Company>,
  ) {}

  /** Function to create new User */
  async createUser(createUserDto: CreateUserDto, CreatedByUserId: number) {
    return this.createUserProvider.createUser(createUserDto, CreatedByUserId);
  }

  /** Function to get all users */
  async getAllUsers(options: {
    pageIndex: number;
    pageSize: number;
    query: string;
    sortKey: string;
    sortOrder: 'ASC' | 'DESC';
    name?: string;
    status?: string;
    department_id?: string;
    all?: boolean;
    role_ids?: number[];
  }) {
    try {
      // i need to get relation with departments and roles

      const {
        role_ids,
        all,
        pageIndex,
        pageSize,
        query: search,
        sortKey,
        sortOrder,
        name,
        status,
        department_id,
      } = options;
      console.log('Finding all users with options:', all);
      console.log(
        role_ids,
        pageIndex,
        pageSize,
        search,
        sortKey,
        sortOrder,
        name,
        status,
        '==============================',
      );
      const qb = this.userRepository.createQueryBuilder('user');

      qb.leftJoinAndSelect('user.department', 'department');
      qb.leftJoinAndSelect('department.company', 'company');
      qb.leftJoinAndSelect('user.roles', 'role');
      if (search) {
        qb.andWhere('user.name LIKE :search OR user.email LIKE :search', {
          search: `%${search}%`,
        });
      }

      if (name) {
        qb.andWhere('user.name = :name', { name });
      }

      if (status) {
        console.log(status, '+++++++++++++++++++++++++++++++++++++++++++++');
        qb.andWhere('user.status = :status', { status });
      }

      if (department_id) {
        qb.andWhere('department.id = :department_id', { department_id });
      }

      if (role_ids && role_ids.length > 0) {
        qb.andWhere('role.id IN (:...role_ids)', { role_ids });
      }

      if (sortKey) {
        qb.orderBy(`user.${sortKey}`, sortOrder || 'ASC');
      }
      // const [data, total] = await qb.getManyAndCount();
      if (all) {
        const [data, total] = await qb.getManyAndCount();
        console.log(data, '====================================');
        return {
          list: this.transformUserData(data),
          total,
          pageIndex,
          pageSize,
        };
      } else {
        qb.skip((pageIndex - 1) * pageSize).take(pageSize);
        const [data, total] = await qb.getManyAndCount();
        return {
          list: this.transformUserData(data),
          total,
          pageIndex,
          pageSize,
        };
      }
    } catch (error) {
      console.error('Error in getAllUsers:', error);
      throw new InternalServerErrorException('Failed to fetch users');
    }
  }

  /**Function Get User By ID */
  async getUserById(id: number): Promise<any> {
    const user = await this.userRepository.findOne({
      where: { id },
      relations: [
        'roles',
        'department',
        'department.company',
        'gender',
        'nationality',
      ],
    });
    if (!user) {
      throw new BadRequestException('User not found');
    }
    return this.transformUserData([user])[0];
  }

  /** Function to Update user */
  async updateUser(
    id: number,
    updateUserDto: UpdateUserDto,
    UpdatedByUserId: number,
  ): Promise<User> {
    return this.updateUserProvider.updateUser(
      id,
      updateUserDto,
      UpdatedByUserId,
    );
  }

  /** Function to delete user */
  async deleteUser(id: number) {
    const user = await findByIdOrFail(this.userRepository, id, 'User');

    try {
      // Unassign roles before delete
      user.roles = [];
      await this.userRepository.save(user);

      // Decrease employee count in the related company (if exists)
      const company = user.department?.company;
      if (company && company.employee_count > 0) {
        company.employee_count -= 1;
        await this.companyRepository.save(company);
      }

      // Remove user
      await this.userRepository.remove(user);

      return { message: 'User deleted successfully' };
    } catch (error) {
      throw new InternalServerErrorException('Failed To Delete User');
    }
  }

  /**Function for flexible Search */

  /** Function to get users by role ID */
  async getUsersByRole(options: {
    roleId: number;
    pageIndex: number;
    pageSize: number;
    query: string;
    sortKey: string;
    sortOrder: 'ASC' | 'DESC';
    name?: string;
    status?: string;
    department_id?: string;
  }) {
    try {
      const {
        roleId,
        pageIndex,
        pageSize,
        query: search,
        sortKey,
        sortOrder,
        name,
        status,
        department_id,
      } = options;

      console.log('Finding users by role with options:', {
        roleId,
        pageIndex,
        pageSize,
        search,
        sortKey,
        sortOrder,
        name,
        status,
        department_id,
      });

      const qb = this.userRepository.createQueryBuilder('user');

      // Join with roles and filter by role ID
      qb.leftJoinAndSelect('user.roles', 'role')
        .leftJoinAndSelect('user.department', 'department')
        .leftJoinAndSelect('department.company', 'company')
        .where('role.id = :roleId', { roleId });

      // Apply additional filters
      if (search) {
        qb.andWhere('user.name LIKE :search OR user.email LIKE :search', {
          search: `%${search}%`,
        });
      }

      if (name) {
        qb.andWhere('user.name = :name', { name });
      }

      if (status) {
        qb.andWhere('user.status = :status', { status });
      }

      if (department_id) {
        qb.andWhere('department.id = :department_id', { department_id });
      }

      if (sortKey) {
        qb.orderBy(`user.${sortKey}`, sortOrder || 'ASC');
      }

      // Apply pagination
      qb.skip((pageIndex - 1) * pageSize).take(pageSize);

      const [data, total] = await qb.getManyAndCount();

      return {
        list: this.transformUserData(data),
        total,
        pageIndex,
        pageSize,
      };
    } catch (error) {
      console.error('Error in getUsersByRole:', error);
      throw new InternalServerErrorException('Failed to fetch users by role');
    }
  }

  /** Function to get users by multiple role IDs */
  async getUsersByMultipleRoles(options: {
    roleIds: number[];
    pageIndex: number;
    pageSize: number;
    query: string;
    sortKey: string;
    sortOrder: 'ASC' | 'DESC';
    name?: string;
    status?: string;
    department_id?: string;
  }) {
    try {
      const {
        roleIds,
        pageIndex,
        pageSize,
        query: search,
        sortKey,
        sortOrder,
        name,
        status,
        department_id,
      } = options;

      console.log('Finding users by multiple roles with options:', {
        roleIds,
        pageIndex,
        pageSize,
        search,
        sortKey,
        sortOrder,
        name,
        status,
        department_id,
      });

      const qb = this.userRepository.createQueryBuilder('user');

      // Join with roles and filter by multiple role IDs
      qb.leftJoinAndSelect('user.roles', 'role')
        .leftJoinAndSelect('user.department', 'department')
        .leftJoinAndSelect('department.company', 'company')
        .where('role.id IN (:...roleIds)', { roleIds });

      // Apply additional filters
      if (search) {
        qb.andWhere('user.name LIKE :search OR user.email LIKE :search', {
          search: `%${search}%`,
        });
      }

      if (name) {
        qb.andWhere('user.name = :name', { name });
      }

      if (status) {
        qb.andWhere('user.status = :status', { status });
      }

      if (department_id) {
        qb.andWhere('department.id = :department_id', { department_id });
      }

      if (sortKey) {
        qb.orderBy(`user.${sortKey}`, sortOrder || 'ASC');
      }

      // Apply pagination
      qb.skip((pageIndex - 1) * pageSize).take(pageSize);

      const [data, total] = await qb.getManyAndCount();

      return {
        list: this.transformUserData(data),
        total,
        pageIndex,
        pageSize,
      };
    } catch (error) {
      console.error('Error in getUsersByMultipleRoles:', error);
      throw new InternalServerErrorException('Failed to fetch users by roles');
    }
  }

  /** Helper method to transform user data for display */
  private transformUserData(users: User[]) {
    return users.map((user) => ({
      ...user,
      department: user.department
        ? {
            ...user.department,
            company: user.department.company
              ? user.department.company
              : { id: null, name: 'No Company' },
          }
        : {
            id: null,
            name: 'No Department',
            company: { id: null, name: 'No Company' },
          },
    }));
  }
}

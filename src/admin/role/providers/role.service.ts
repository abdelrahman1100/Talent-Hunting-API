import { Role } from '../entities/role.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, ILike, In } from 'typeorm';
import {
  BadRequestException,
  InternalServerErrorException,
} from '@nestjs/common';
import { Privilege } from '@/admin/privilege/entities/privilege.entity';
import { CreateRoleDto } from '../dtos/create-role.dto';
import { UpdateRoleDto } from '../dtos/update-role.dto';
import { CreateRoleProvider } from './create-role.provider';
import { UpdateRoleProvider } from './update-role.provider';
import { find } from 'rxjs';
import { findByIdOrFail } from '@/admin/common/baseservice/findebyid.base';

export class RoleService {
  constructor(
    /** Inject Role Entity */
    @InjectRepository(Role)
    private readonly roleRepository: Repository<Role>,

    /** Inject Privilege Entity */
    @InjectRepository(Privilege)
    private readonly privilegeRepository: Repository<Privilege>,

    /** Inject CreateRoleProvider */
    private readonly createRoleProvider: CreateRoleProvider,

    /** Inject UpdateRoleProvider */
    private readonly updateRoleProvider: UpdateRoleProvider,
  ) {}

  /** Function to create new Role */
  async createRole(
    createRoleDto: CreateRoleDto,
    createdById: number,
  ): Promise<Role> {
    // check if role already exists
    try {
      const role = this.roleRepository.create({
        ...createRoleDto,
        created_by: createdById,
      });
      const newRole = await this.roleRepository.save(role);
      return newRole;
    } catch (error) {
      if (error.code === '23505') {
        throw new BadRequestException('Role with this name already exists');
      }
      // handle error case
      throw new InternalServerErrorException('Failed To Create Role');
    }
  }

  /** Function to get all roles */
  async getAllRoles() {
    // try to get all roles
    try {
      const roles = await this.roleRepository.find();
      return { list: roles };
    } catch (error) {
      // handle error case
      throw new InternalServerErrorException('Failed To Get Roles');
    }
  }

  /** Function to Update role */
  async updateRole(
    id: number,
    updateRoleDto: UpdateRoleDto,
    updatedById: number,
  ): Promise<Role> {
    return this.updateRoleProvider.updateRole(id, updateRoleDto, updatedById);
  }

  /** Function to delete role */
  async deleteRole(id: number) {
    // check if role exists
    const role = await findByIdOrFail(this.roleRepository, id, 'Role');

    // try to delete role
    try {
      role.privileges = [];
      await this.roleRepository.save(role);

      await this.roleRepository.remove(role);
      return { message: 'Role deleted successfully' };
    } catch (error) {
      // handle error case
      throw new InternalServerErrorException('Failed To Delete Role');
    }
  }

  /**Function get role by id */
  async getRoleById(id: number): Promise<Role> {
    try {
      const role = await findByIdOrFail(this.roleRepository, id, 'Role');
      return role;
    } catch (error) {
      // handle error case
      throw new InternalServerErrorException('Failed To Get Role');
    }
  }
}

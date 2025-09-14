import { InjectRepository } from '@nestjs/typeorm';
import { Repository, ILike, Not } from 'typeorm';
import {
  BadRequestException,
  ConflictException,
  InternalServerErrorException,
} from '@nestjs/common';
import { UpdatePrivilegeDto } from '../dtos/update-privilege.dto';
import { Privilege } from '../entities/privilege.entity';
import { CreatePrivilegeDto } from '../dtos/create-privilege.dto';
import { find } from 'rxjs';
import { findByIdOrFail } from '@/admin/common/baseservice/findebyid.base';

export class PrivilegeService {
  constructor(
    /** Inject Privilege Entity */
    @InjectRepository(Privilege)
    private readonly privilegeRepository: Repository<Privilege>,
  ) {}

  /** Function to create new Privilege */
  async createPrivilege(
    createPrivilegeDto: CreatePrivilegeDto,
    createdById: number,
  ): Promise<Privilege> {
    // try to create new privilege
    try {
      const privilege = this.privilegeRepository.create({
        ...createPrivilegeDto,
        created_by: createdById,
      });
      const newPrivilege = await this.privilegeRepository.save(privilege);
      return newPrivilege;
    } catch (error) {
      if (error.code === '23505') {
        throw new BadRequestException(
          'Privilege with this name already exists',
        );
      }
      // handle error case
      throw new InternalServerErrorException('Failed To Create Privilege');
    }
  }

  /** Function to get all privileges */
  async getAllPrivileges(): Promise<Privilege[]> {
    // try to get all privileges
    try {
      const privileges = await this.privilegeRepository.find();
      return privileges;
    } catch (error) {
      // handle error case
      throw new InternalServerErrorException('Failed To Get Privileges');
    }
  }

  /** Function to Update privilege */
  async updatePrivilege(
    id: number,
    updatePrivilegeDto: UpdatePrivilegeDto,
    updatedById: number,
  ): Promise<Privilege> {
    // check if privilege exists
    const privilege = await findByIdOrFail(
      this.privilegeRepository,
      id,
      'Privilege',
    );

    // try to update privilege
    try {
      const updatedPrivilege: Privilege = await this.privilegeRepository.save({
        ...privilege,
        ...updatePrivilegeDto,
        last_updated_by: updatedById,
      });
      return updatedPrivilege;
    } catch (error) {
      if (error.code === '23505') {
        throw new ConflictException('Privilege with this name already exists');
      }
      // handle error case
      throw new InternalServerErrorException('Failed To Update Privilege');
    }
  }

  /** Function to delete privilege */
  async deletePrivilege(id: number) {
    // check if privilege exists
    const privilege = await findByIdOrFail(
      this.privilegeRepository,
      id,
      'Privilege',
    );

    // try to delete privilege
    try {
      await this.privilegeRepository.remove(privilege);
      return { message: 'Privilege deleted successfully' };
    } catch (error) {
      // handle error case
      throw new InternalServerErrorException('Failed To Delete Privilege');
    }
  }

  /**Function to get privilege by ID */
  async getPrivilegeById(id: number): Promise<Privilege> {
    // check if privilege exists
    try {
      const privilege = await findByIdOrFail(
        this.privilegeRepository,
        id,
        'Privilege',
      );
      return privilege;
    } catch (error) {
      throw new InternalServerErrorException('Failed to get privilege by id');
    }
  }
}

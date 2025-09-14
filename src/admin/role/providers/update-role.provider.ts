// update role provider
import {
  Injectable,
  BadRequestException,
  InternalServerErrorException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In, Not } from 'typeorm';
import { Role } from '../entities/role.entity';
import { UpdateRoleDto } from '../dtos/update-role.dto';
import { Privilege } from '@/admin/privilege/entities/privilege.entity';
import { find } from 'rxjs';
import { findByIdOrFail } from '@/admin/common/baseservice/findebyid.base';
@Injectable()
export class UpdateRoleProvider {
  constructor(
    /** Inject Role Entity */
    @InjectRepository(Role)
    private readonly roleRepository: Repository<Role>,

    /** Inject Privilege Entity */
    @InjectRepository(Privilege)
    private readonly privilegeRepository: Repository<Privilege>,
  ) {}

  async updateRole(
    id: number,
    updateRoleDto: UpdateRoleDto,
    updatedById: number,
  ): Promise<Role> {
    // check if role exists
    const role = await findByIdOrFail(this.roleRepository, id, 'Role');
    console.log('Role to be updated:----------------', role);
    try {
      // update privileges if provided
      if (updateRoleDto.privilegeIds) {
        // find privileges by IDs
        if (updateRoleDto.privilegeIds.length === 0) {
          // exception
          throw new BadRequestException(
            'At least one privilege ID must be provided',
          );
        }
        const privileges = await this.privilegeRepository.find({
          where: { id: In(updateRoleDto.privilegeIds) },
        });

        // check if any privileges were found
        if (privileges.length !== updateRoleDto.privilegeIds.length) {
          throw new BadRequestException(
            'All or some of the provided privilege IDs are invalid.',
          );
        }

        role.privileges = privileges;
      }

      // update other fields
      role.name = updateRoleDto.name ?? role.name;
      role.description = updateRoleDto.description ?? role.description;
      role.last_updated_by = updatedById;

      const updatedRole = await this.roleRepository.save(role);
      return updatedRole;
    } catch (error) {
      // handle error case
      if (error instanceof BadRequestException) {
        throw error;
      }
      if (error.code === '23505') {
        throw new BadRequestException('Role with this name already exists');
      }
      throw new InternalServerErrorException('Failed To Update Role');
    }
  }
}

// separate create-role.provider.ts file
import {
  Injectable,
  BadRequestException,
  InternalServerErrorException,
  ConflictException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, ILike, In } from 'typeorm';
import { Role } from '../entities/role.entity';
import { Privilege } from '@/admin/privilege/entities/privilege.entity';
import { CreateRoleDto } from '../dtos/create-role.dto';

@Injectable()
export class CreateRoleProvider {
  constructor(
    /** Inject Role Entity */
    @InjectRepository(Role)
    private readonly roleRepository: Repository<Role>,

    /** Inject Privilege Entity */
    @InjectRepository(Privilege)
    private readonly privilegeRepository: Repository<Privilege>,
  ) {}

  async createRole(createRoleDto: CreateRoleDto): Promise<Role> {
    // check if privileges are provided and valid
    if (
      !createRoleDto.privilegeIds ||
      createRoleDto.privilegeIds.length === 0
    ) {
      throw new BadRequestException(
        'At least one privilege must be assigned to the role.',
      );
    }
    // find privileges by IDs
    const privileges = await this.privilegeRepository.find({
      where: { id: In(createRoleDto.privilegeIds) },
    });

    // check if any privileges were found
    if (privileges.length !== createRoleDto.privilegeIds.length) {
      throw new BadRequestException(
        'All or some of the provided privilege IDs are invalid.',
      );
    }

    // try to create new role
    try {
      const role = this.roleRepository.create({
        ...createRoleDto,
        privileges: privileges,
      });
      const newRole = await this.roleRepository.save(role);
      return newRole;
    } catch (error) {
      if (error.code === '23505') {
        throw new ConflictException('Role with this name already exists');
      }
      // handle error case
      throw new InternalServerErrorException('Failed To Create Role');
    }
  }
}

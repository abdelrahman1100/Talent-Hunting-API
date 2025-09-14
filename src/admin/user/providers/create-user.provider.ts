// src/modules/admin/providers/create-user.provider.ts

import {
  BadRequestException,
  ConflictException,
  Injectable,
} from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { DataSource, Repository } from 'typeorm';
import { InjectDataSource, InjectRepository } from '@nestjs/typeorm';
import { User } from '@/admin/user/entities/user.entity';
import { CreateUserDto } from '@/admin/user/dtos/create-user.dto';
import { Company } from '@/admin/company/entities/company.entity';
import { UserValidatorService } from './user-validator.provider';

@Injectable()
export class CreateUserProvider {
  constructor(
    /** Inject DataSource for transaction management */
    @InjectDataSource()
    private readonly dataSource: DataSource,

    /** Inject User Repository */
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,

    private readonly userValidator: UserValidatorService,
  ) {}

  async createUser(
    createUserDto: CreateUserDto,
    CreatedByUserId: number,
  ): Promise<User> {
    return await this.dataSource.transaction(async () => {
      /** Check if email is unique */
      await this.userValidator.ensureUniqueEmail(createUserDto.email);

      /** Validate department and company */
      const { department, company } =
        await this.userValidator.getValidDepartment(
          createUserDto.department_id,
        );

      /** Validate gender and nationality */
      const gender = await this.userValidator.getValidLookup(
        createUserDto.gender_id,
        'gender',
      );
      /** Validate nationality */
      const nationality = await this.userValidator.getValidLookup(
        createUserDto.nationality_id,
        'nationality',
      );

      /** Validate roles */
      const roles = await this.userValidator.getValidRoles(
        createUserDto.role_ids,
      );

      /** Hash password */
      const hashedPassword = await bcrypt.hash(createUserDto.password, 10);

      /** Create user entity */
      const user = this.userRepository.create({
        ...createUserDto,
        password: hashedPassword,
        ...(gender && { gender }),
        ...(nationality && { nationality }),
        ...(department && { department }),
        ...(roles.length && { roles }),
        created_by: CreatedByUserId,
      });

      const savedUser = await this.userRepository.save(user);

      /** Update company employee count */
      if (company) {
        company.employee_count += 1;
        await this.userRepository.manager.save(company);
      }

      /** Load saved user with relations */
      const fullUser = await this.userRepository.findOne({
        where: { id: savedUser.id },
        relations: ['department', 'department.company'],
      });

      if (!fullUser) {
        throw new BadRequestException('Failed to load saved user');
      }

      return fullUser;
    });
  }
}

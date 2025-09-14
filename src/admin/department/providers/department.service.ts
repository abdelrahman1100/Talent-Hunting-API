import { Department } from '../entities/department.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, ILike, Not } from 'typeorm';
import {
  BadRequestException,
  ConflictException,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { UpdateDepartmentDto } from '../dtos/update-department.dto';
import { CreateDepartmentDto } from '../dtos/create-department.dto';
import { findByIdOrFail } from '@/admin/common/baseservice/findebyid.base';
import { find } from 'rxjs';
import { Company } from '@/admin/company/entities/company.entity';

export class DepartmentService {
  constructor(
    /** Inject Department Entity */
    @InjectRepository(Department)
    private readonly departmentRepository: Repository<Department>,
    /** Inject Company Repository */
    @InjectRepository(Company)
    private readonly companyRepository: Repository<Company>,
  ) {}

  /** Function to create new Department */
  async createDepartment(
    createDepartmentDto: CreateDepartmentDto,
    createdById: number,
  ): Promise<Department> {
    /** check company existence */
    const companyExists = await findByIdOrFail(
      this.departmentRepository.manager.getRepository('Company'),
      createDepartmentDto.company_id,
      'Company',
    );

    /** Create new department */
    try {
      // check there is no department with the same name in the same company
      const existingDepartment = await this.departmentRepository.findOne({
        where: {
          name: ILike(createDepartmentDto.name),
          company: { id: createDepartmentDto.company_id },
        },
      });
      if (existingDepartment) {
        throw new ConflictException(
          'Department with this name already exists in the same company',
        );
      }

      const department = this.departmentRepository.create({
        ...createDepartmentDto,
        created_by: createdById,
        company: { id: createDepartmentDto.company_id },
      });

      const newDepartment = await this.departmentRepository.save(department);

      return newDepartment;
    } catch (error) {
      if (error instanceof ConflictException) {
        throw error; // rethrow the conflict exception
      }
      throw new InternalServerErrorException('Failed To Create Department');
    }
  }

  async findAll(options: {
    all: boolean;
    pageIndex: number;
    pageSize: number;
    query: string;
    sortKey: string;
    sortOrder: 'ASC' | 'DESC';
    name?: string;
    status?: string;
  }) {
    const {
      all,
      pageIndex,
      pageSize,
      query: search,
      sortKey,
      sortOrder,
      name,
      status,
    } = options;
    console.log('Finding all departments with options:', all);
    const qb = this.departmentRepository
      .createQueryBuilder('department')
      .leftJoinAndSelect('department.company', 'company');

    if (search) {
      qb.andWhere('department.name LIKE :search', { search: `%${search}%` });
    }

    if (name) {
      qb.andWhere('department.name = :name', { name });
    }

    if (status) {
      qb.andWhere('department.status = :status', { status });
    }

    if (sortKey) {
      qb.orderBy(`department.${sortKey}`, sortOrder || 'ASC');
    }

    if (!all) {
      // console.log("Finding all departments with options:", all);
      qb.skip((pageIndex - 1) * pageSize).take(pageSize);
    }

    const [data, total] = await qb.getManyAndCount();

    return {
      list: data,
      total,
      pageIndex,
      pageSize,
    };
  }

  /** Function to Update department */
  async updateDepartment(
    id: number,
    updateDepartmentDto: UpdateDepartmentDto,
    updatedById: number,
  ): Promise<Department> {
    /**check if department exists */
    const department = await findByIdOrFail(
      this.departmentRepository,
      id,
      'Department',
    );

    /** check if company_id is provided and exists */
    if (updateDepartmentDto.company_id) {
      const companyExists = await findByIdOrFail(
        this.companyRepository,
        updateDepartmentDto.company_id,
        'Company',
      );
      /** Assign company to department */
      department.company = companyExists;
    }
    /** Update department */
    try {
      const { company_id, ...rest } = updateDepartmentDto;

      Object.assign(department, rest, {
        last_updated_by: updatedById,
      });

      const updatedDepartment =
        await this.departmentRepository.save(department);
      return updatedDepartment;
    } catch (error) {
      /** if department name already exists */
      if (error.code === '23505') {
        throw new ConflictException('Department with this name already exists');
      }
      // handle error case
      throw new InternalServerErrorException('Failed To Update Department');
    }
  }

  /** Function to delete department */
  async deleteDepartment(id: number) {
    // how to handle one many repletion in delete
    // check if department exists
    const department = await findByIdOrFail(
      this.departmentRepository,
      id,
      'Department',
    );
    /** try to delete department */
    try {
      await this.departmentRepository.remove(department);
      return { message: 'Department deleted successfully' };
    } catch (error) {
      // handle error case
      throw new InternalServerErrorException('Failed To Delete Department');
    }
  }

  /**Function get user by ID*/
  async getDepartmentById(id: number): Promise<Department> {
    /** check if department exists */
    try {
      return await findByIdOrFail(this.departmentRepository, id, 'Department');
    } catch (error) {
      throw new InternalServerErrorException('Failed to get department by id');
    }
  }
}

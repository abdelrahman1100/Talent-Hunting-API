import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import {
  BadRequestException,
  ConflictException,
  InternalServerErrorException,
} from '@nestjs/common';
import { Company } from '../entities/company.entity';
import { CreateCompanyDto } from '../dtos/create-company.dto';
import { UpdateCompanyDto } from '../dtos/update-company.dto';
import { Category } from '@/admin/category/entities/category.entity';
import { findByIdOrFail } from '@/admin/common/baseservice/findebyid.base';

export class CompanyService {
  constructor(
    /** Inject Company Entity */
    @InjectRepository(Company)
    private readonly companyRepository: Repository<Company>,

    /** Inject Category Entity */
    @InjectRepository(Category)
    private readonly categoryRepository: Repository<Category>,
  ) {}

  /** Function to create new Company */
  async createCompany(
    createCompanyDto: CreateCompanyDto,
    createdById: number,
  ): Promise<Company> {
    let categoryExist: Category | null = null;

    /** Check if category exists only if category_id is provided */
    if (createCompanyDto.category_id && createCompanyDto.category_id !== null) {
      categoryExist = await findByIdOrFail(
        this.categoryRepository,
        createCompanyDto.category_id,
        'Category',
      );
    }

    /** Create new company */
    try {
      const { category_id, ...companyData } = createCompanyDto;
      const company = this.companyRepository.create({
        ...companyData,
        created_by: createdById,
      });

      // Set category separately to handle null case
      if (categoryExist) {
        company.category = categoryExist;
      }

      const newCompany = await this.companyRepository.save(company);
      console.log('After create:', newCompany);
      return newCompany;
    } catch (error) {
      /** Handle unique constraint violation */
      if (error.code === '23505') {
        throw new ConflictException('Company with this name already exists');
      }
      // handle error case
      throw new InternalServerErrorException('Failed To Create Company');
    }
  }
  async findAllCompanies(options: {
    pageIndex: number;
    pageSize: number;
    query: string;
    sortKey: string;
    sortOrder: 'ASC' | 'DESC';
    name?: string;
    location?: string;
    status?: string;
    category_id?: number;
    employee_count?: number;
  }) {
    const {
      pageIndex,
      pageSize,
      query: search,
      sortKey,
      sortOrder,
      name,
      location,
      status,
      category_id,
      employee_count,
    } = options;

    const qb = this.companyRepository
      .createQueryBuilder('company')
      .leftJoinAndSelect('company.category', 'category');

    // بحث عام
    if (search) {
      qb.andWhere(
        '(company.name LIKE :search OR company.location LIKE :search OR category.name LIKE :search)',
        { search: `%${search}%` },
      );
    }

    // using like
    if (name) {
      qb.andWhere('company.name LIKE :name', { name: `%${name}%` });
    }

    // using like
    if (location) {
      qb.andWhere('company.location LIKE :location', {
        location: `%${location}%`,
      });
    }

    // فلترة بالحالة
    if (status) {
      qb.andWhere('company.status = :status', { status });
    }

    // فلترة بالكاتيجوري
    if (category_id) {
      qb.andWhere('category.id = :category_id', { category_id });
    }

    // فلترة بعدد الموظفين
    if (employee_count) {
      qb.andWhere('company.employee_count = :employee_count', {
        employee_count,
      });
    }

    // الترتيب
    if (sortKey) {
      if (['name', 'location', 'status', 'employee_count'].includes(sortKey)) {
        qb.orderBy(`company.${sortKey}`, sortOrder || 'ASC');
      } else if (sortKey === 'category') {
        qb.orderBy('category.name', sortOrder || 'ASC');
      }
    }

    // Pagination
    qb.skip((pageIndex - 1) * pageSize).take(pageSize);

    const [data, total] = await qb.getManyAndCount();

    return {
      list: data,
      total,
      pageIndex,
      pageSize,
    };
  }

  /** Function to Update company */
  async updateCompany(
    id: number,
    updateCompanyDto: UpdateCompanyDto,
    updatedById: number,
  ): Promise<Company> {
    /** check if company exists */
    const company = await findByIdOrFail(this.companyRepository, id, 'Company');

    /** check if category id exist */
    if (updateCompanyDto.category_id !== undefined) {
      if (updateCompanyDto.category_id) {
        const categoryExist = await findByIdOrFail(
          this.categoryRepository,
          updateCompanyDto.category_id,
          'Category',
        );
        company.category = categoryExist;
      } else {
        // Set category to null if category_id is explicitly set to null/0
        company.category = null as any;
      }
    }
    /** try to update company */
    try {
      const { category_id, ...rest } = updateCompanyDto;

      Object.assign(company, rest, {
        last_updated_by: updatedById,
      });

      const updatedCompany = await this.companyRepository.save(company);

      console.log('After update:', updatedCompany);
      return updatedCompany;
    } catch (error) {
      if (error.code === '23505') {
        throw new ConflictException('Company with this name already exists');
      }
      /** handle error case */
      throw new InternalServerErrorException('Failed To Update Company');
    }
  }

  /** Function to delete company */
  async deleteCompany(id: number) {
    /** check if company exists */
    const company = await findByIdOrFail(this.companyRepository, id, 'Company');
    /** try to delete company */
    try {
      await this.companyRepository.remove(company);
      return { message: 'Company deleted successfully' };
    } catch (error) {
      /** handle error case */
      throw new InternalServerErrorException('Failed To Delete Company');
    }
  }

  /**Function get user by Id */
  async getCompanyById(id: number): Promise<Company> {
    /** check if company exists */
    const company = await this.companyRepository.findOne({
      where: { id },
      relations: ['category'],
    });

    if (!company) {
      throw new BadRequestException('Company not found');
    }
    return company;
  }
}

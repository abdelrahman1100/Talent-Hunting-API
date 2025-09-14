import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { Category } from '../entities/category.entity';
import { CreateCategoryDto } from '../dtos/create-category.dto';
import { UpdateCategoryDto } from '../dtos/update-category.dto';
import { findByIdOrFail } from '@/admin/common/baseservice/findebyid.base';

import {
  ConflictException,
  InternalServerErrorException,
} from '@nestjs/common';


export class CategoryService {
  constructor(
    /** Inject Category Entity */
    @InjectRepository(Category)
    private readonly categoryRepository: Repository<Category>,
  ) {}

  /** Function to create new Category */

  async createCategory(
    createCategoryDto: CreateCategoryDto,
    createdById: number,
  ): Promise<Category> {
    /** try to create new category */
    /** using create method to create a new instance of the entity */
    try {
      const category = this.categoryRepository.create({
        ...createCategoryDto,
        created_by: createdById,
      });
      return await this.categoryRepository.save(category);
    } catch (error) {
      /** handle error case  violation of unique constraint */
      if (error.code === '23505') {
        throw new ConflictException('Category with this name already exists');
      }
      /** handle error case */
      throw new InternalServerErrorException('Failed to create category');
    }
  }

  /** Function to get all Categories */
/** Function to get all Categories */
async findAll(options:{
  pageIndex: number,
  pageSize: number,
  query: string,
  sortKey: string,
  sortOrder: 'ASC' | 'DESC',
  name?: string,
  status?: string
}) {
  const { pageIndex, pageSize, query: search, sortKey, sortOrder, name, status } = options;

  const qb = this.categoryRepository.createQueryBuilder('category')

  if (search) {
    qb.andWhere('category.name LIKE :search', { search: `%${search}%` })
  }

  if (name) {
    qb.andWhere('category.name = :name', { name })
  }

  if (status) {
    qb.andWhere('category.status = :status', { status })
  }

  if (sortKey) {
    qb.orderBy(`category.${sortKey}`, sortOrder || 'ASC')
  }

  qb.skip((pageIndex - 1) * pageSize).take(pageSize)

  const [data, total] = await qb.getManyAndCount()


  return {
    list:data,
    total,
    pageIndex,
    pageSize,
  }
}



  /** Function to update a Category */
  async updateCategory(
    id: number,
    updateCategoryDto: UpdateCategoryDto,
    updatedById: number,
  ): Promise<Category> {
    /** check if category already exists */
    const category = await findByIdOrFail(
      this.categoryRepository,
      id,
      'Category',
    );

    /** try to update category */
    try {
      Object.assign(category, {
        ...updateCategoryDto,
        last_updated_by: updatedById,
      });
      return await this.categoryRepository.save(category);
    } catch (error) {
      /** handle error case when duplicates in name exist
       * i made this to avoid make request find by name this is less time consuming
       */
      if (error.code === '23505') {
        throw new ConflictException('Category with this name already exists');
      }
      throw new InternalServerErrorException('Failed to update category');
    }
  }

  async deleteCategory(id: number) {
    /** check if category exists */
    const category = await findByIdOrFail(
      this.categoryRepository,
      id,
      'Category',
    );

    /** try to delete category */
    try {
      await this.categoryRepository.remove(category);
      return { message: 'Category deleted successfully' };
    } catch (error) {
      /** handle error case */
      console.error(error);
      throw new InternalServerErrorException('Failed to delete category');
    }
  }

  /** Function to get Category by Id */
  async getCategoryById(id: number): Promise<Category> {
    /** check if category exists */
    try {
      return await findByIdOrFail(this.categoryRepository, id, 'Category');
    } catch (error) {
      throw new InternalServerErrorException('Failed to get category by id');
    }
  }
}

// lookup.service.ts
import { Injectable, ConflictException, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { LookupMaster } from '../entities/lookup_master.entity';
import { LookupDetail } from '../entities/lookup_details.entity';
import { CreateLookupMasterDto } from '../dtos/create-master.dto';
import { UpdateLookupMasterDto } from '../dtos/update-master.dto';
import { CreateLookupDetailDto } from '../dtos/create.detail.dto';
import { UpdateLookupDetailDto } from '../dtos/update-detail.dto';
import { findByIdOrFail } from '@/admin/common/baseservice/findebyid.base';

@Injectable()
export class LookupService {
  constructor(
    @InjectRepository(LookupMaster)
    private masterRepo: Repository<LookupMaster>,

    @InjectRepository(LookupDetail)
    private detailRepo: Repository<LookupDetail>,
  ) {}

  // ---- Master ----
  async createMaster(dto: CreateLookupMasterDto, userId: number): Promise<LookupMaster> {
    try {
      const master = this.masterRepo.create({
        ...dto,
        created_by: userId,
      });
      return await this.masterRepo.save(master);
    } catch (error) {
      if (error.code === '23505') {
        throw new ConflictException('Lookup Master with this name already exists');
      }
      throw new InternalServerErrorException('Failed to create Lookup Master');
    }
  }

  async findAllMasters(options: {
    pageIndex: number;
    pageSize: number;
    query: string;
    sortKey: string;
    sortOrder: 'ASC' | 'DESC';
    name?: string;
    status?: string;
  }) {
    console.log("Finding all masters with options:", options);
    const { pageIndex, pageSize, query:search, sortKey, sortOrder, name,status } = options;

    console.log(pageIndex, pageSize, search, sortKey, sortOrder, name, status ,"==============================");
    const qb = this.masterRepo.createQueryBuilder('master');

    if (search) {
      qb.andWhere('master.label LIKE :search OR master.name LIKE :search', { search: `%${search}%` });
    }
    


    if (name) {
      qb.andWhere('master.name = :name', { name });
    }
 if (status) {
  console.log(status ,'+++++++++++++++++++++++++++++++++++++++++++++')
    qb.andWhere('master.status = :status', { status })
  }

    if (sortKey) {
      qb.orderBy(`master.${sortKey}`, sortOrder || 'ASC');
    }

    qb.skip((pageIndex - 1) * pageSize).take(pageSize);

    const [data, total] = await qb.getManyAndCount();

    return {
      list: data,
      total,
      pageIndex,
      pageSize,
    };
  }

  async findMaster(id: number){

    const master = await findByIdOrFail(this.masterRepo, id, 'Lookup Master');
    return master;
  }

  async updateMaster(id: number, dto: UpdateLookupMasterDto, userId: number): Promise<LookupMaster> {
    const master = await findByIdOrFail(this.masterRepo, id, 'Lookup Master');

    try {
      Object.assign(master, dto, { last_updated_by: userId });
      return await this.masterRepo.save(master);
    } catch (error) {
      if (error.code === '23505') {
        throw new ConflictException('Lookup Master with this name already exists');
      }
      throw new InternalServerErrorException('Failed to update Lookup Master');
    }
  }

  async removeMaster(id: number) {
    const master = await findByIdOrFail(this.masterRepo, id, 'Lookup Master');
    try {
      await this.masterRepo.remove(master);
      return { message: 'Lookup Master deleted successfully' };
    } catch (error) {
      throw new InternalServerErrorException('Failed to delete Lookup Master');
    }
  }

  // ---- Detail ----
  async createDetail(dto: CreateLookupDetailDto, userId: number): Promise<LookupDetail> {
    const master = await findByIdOrFail(this.masterRepo, dto.masterId, 'Lookup Master');
    try {
      const detail = this.detailRepo.create({
        value: dto.value,
        label: dto.label,
        master,
        created_by: userId,
      });
      return await this.detailRepo.save(detail);
    } catch (error) {
      if (error.code === '23505') {
        throw new ConflictException('Lookup Detail with this value already exists');
      }
      throw new InternalServerErrorException('Failed to create Lookup Detail');
    }
  }

  async findAllDetails(masterId: number): Promise<{ list: LookupDetail[] }> {
    try {
      const master = await findByIdOrFail(this.masterRepo, masterId, 'Lookup Master');

      if (!master) {
        throw new NotFoundException('Lookup Master not found');
      }


      const details = await this.detailRepo.find({
        where: { master: { id: master.id } },
      });
      return { list: details };
    } catch (error) {
      throw new InternalServerErrorException('Failed to find Lookup Details');
    }
  }

  async updateDetail(id: number, dto: UpdateLookupDetailDto, userId: number): Promise<LookupDetail> {
    const detail = await findByIdOrFail(this.detailRepo, id, 'Lookup Detail');

    try {
      Object.assign(detail, dto, { last_updated_by: userId });
      return await this.detailRepo.save(detail);
    } catch (error) {
      if (error.code === '23505') {
        throw new ConflictException('Lookup Detail with this value already exists');
      }
      throw new InternalServerErrorException('Failed to update Lookup Detail');
    }
  }

  async removeDetail(id: number) {
    const detail = await findByIdOrFail(this.detailRepo, id, 'Lookup Detail');
    try {
      await this.detailRepo.remove(detail);
      return { message: 'Lookup Detail deleted successfully' };
    } catch (error) {
      throw new InternalServerErrorException('Failed to delete Lookup Detail');
    }
  }
}

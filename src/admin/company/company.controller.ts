import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
  Req,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';

import { ApiTags, ApiOperation, ApiResponse, ApiParam } from '@nestjs/swagger';
import { Roles } from '@/auth/decorators/roles.decorator';
import { RolesGuard } from '@/auth/guards/roles.guard';
import { CreateCompanyDto } from './dtos/create-company.dto';
import { UpdateCompanyDto } from './dtos/update-company.dto';
import { CompanyService } from './providers/company.service';
import { JwtAuthGuard } from '@/auth/guards/jwt-auth.guard';
import { EncodeCommercialIdInterceptor } from '../interceptors/company/company.commercialid';
@ApiTags('Companies')
// @UseGuards(JwtAuthGuard, RolesGuard)
// @Roles('admin')
@Controller('companies')
export class CompanyController {
  constructor(private readonly companyService: CompanyService) {}

  /** Create a new company */
  @Post()
  @ApiOperation({ summary: 'Create a new company' })
  @ApiResponse({ status: 201, description: 'Company created successfully' })
  @ApiResponse({ status: 400, description: 'Validation failed' })
  // @UseInterceptors(EncodeCommercialIdInterceptor)
  async create(@Body() createCompanyDto: CreateCompanyDto, @Req() req) {
    const createdById = req.user?.sub;
    return this.companyService.createCompany(createCompanyDto, createdById);
  }

  /** Get all companies */
  @Get()
  @ApiOperation({ summary: 'Get all companies' })
  @ApiResponse({ status: 200, description: 'List of companies' })
  async findAll(
    @Query('pageIndex') pageIndex: string,
    @Query('pageSize') pageSize: string,
    @Query('query') query: string,
    @Query('sortKey') sortKey: string,
    @Query('sortOrder') sortOrder: 'ASC' | 'DESC',
    @Query('name') name?: string,
    @Query('location') location?: string,
    @Query('status') status?: string,
    @Query('category_id') category_id?: string,
    @Query('employee_count') employee_count?: string,
  ) {
    const options = {
      pageIndex: Number(pageIndex) || 1,
      pageSize: Number(pageSize) || 10,
      query: query || '',
      sortKey: sortKey || 'id',
      sortOrder: sortOrder || 'ASC',
      name,
      location,
      status,
      category_id: category_id ? Number(category_id) : undefined,
      employee_count: employee_count ? Number(employee_count) : undefined,
    }

    return this.companyService.findAllCompanies(options)
  }


  /** Update a company */
  @Patch(':id')
  @ApiOperation({ summary: 'Update a company by ID' })
  @ApiParam({ name: 'id', type: Number, description: 'Company ID' })
  @ApiResponse({ status: 200, description: 'Company updated successfully' })
  @ApiResponse({ status: 404, description: 'Company not found' })
  // @UseInterceptors(EncodeCommercialIdInterceptor)
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateCompanyDto: UpdateCompanyDto,
    @Req() req,
  ) {
    const updatedById = req.user?.sub;
    return this.companyService.updateCompany(id, updateCompanyDto, updatedById);
  }

  /** Delete a company */
  @Delete(':id')
  @ApiOperation({ summary: 'Delete a company by ID' })
  @ApiParam({ name: 'id', type: Number, description: 'Company ID' })
  @ApiResponse({ status: 200, description: 'Company deleted successfully' })
  @ApiResponse({ status: 404, description: 'Company not found' })
  delete(@Param('id', ParseIntPipe) id: number) {
    return this.companyService.deleteCompany(id);
  }

  /** Get company by ID */
  @Get(':id')
  @ApiOperation({ summary: 'Get a company by ID' })
  @ApiParam({ name: 'id', type: Number, description: 'Company ID' })
  @ApiResponse({ status: 200, description: 'Company retrieved successfully' })
  @ApiResponse({ status: 404, description: 'Company not found' })
  getById(@Param('id', ParseIntPipe) id: number) {
    return this.companyService.getCompanyById(id);
  }
}

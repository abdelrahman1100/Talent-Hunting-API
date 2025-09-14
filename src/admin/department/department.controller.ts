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
} from '@nestjs/common';
import { DepartmentService } from './providers/department.service';
import { CreateDepartmentDto } from './dtos/create-department.dto';
import { UpdateDepartmentDto } from './dtos/update-department.dto';
import { JwtAuthGuard } from '@/auth/guards/jwt-auth.guard';
import { Roles } from '@/auth/decorators/roles.decorator';
import { RolesGuard } from '@/auth/guards/roles.guard';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBody,
  ApiParam,
} from '@nestjs/swagger';
import { Department } from './entities/department.entity';

@ApiTags('Departments')
@Controller('departments')
// @UseGuards(JwtAuthGuard, RolesGuard)
// @Roles('admin')
export class DepartmentController {
  constructor(private readonly departmentService: DepartmentService) {}

  /** Create a new department */
  @Post()
  @ApiOperation({ summary: 'Create a new department' })
  @ApiBody({ type: CreateDepartmentDto })
  @ApiResponse({
    status: 201,
    description: 'Department created successfully',
    type: Department,
  })
  async createDepartment(
    @Body() createDepartmentDto: CreateDepartmentDto,
    @Req() req,
  ) {
    const createdById = req.user.sub;
    return this.departmentService.createDepartment(
      createDepartmentDto,
      createdById,
    );
  }

  /** Get all departments */
  @Get()
  @ApiOperation({ summary: 'Get all departments' })
  @ApiResponse({
    status: 200,
    description: 'List of departments',
    type: [Department],
  })


async  getAll(@Query() query: any) {
    const all = query.all === 'true';
    const sortOrder = query.sort?.order || 'ASC';
    const sortKey = query.sort?.key || 'id';
  
    const pageIndex = parseInt(query.pageIndex) || 1;
    const pageSize = parseInt(query.pageSize) || 10;
    const search = query.query || '';
    const name = query.name || '';
    const status = query.status || '';
      return this.departmentService.findAll({
        pageIndex,
        pageSize,
        query: search,
        sortKey,
        sortOrder,
        name,
        status,
        all,
      });
    }
  /** Update a department */
  @Patch(':id')
  @ApiOperation({ summary: 'Update a department by ID' })
  @ApiParam({ name: 'id', type: Number })
  @ApiBody({ type: UpdateDepartmentDto })
  @ApiResponse({
    status: 200,
    description: 'Department updated successfully',
    type: Department,
  })
  async updateDepartment(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateDepartmentDto: UpdateDepartmentDto,
    @Req() req,
  ) {
    const updatedById = req.user.sub;
    return this.departmentService.updateDepartment(
      id,
      updateDepartmentDto,
      updatedById,
    );
  }

  /** Delete a department */
  @Delete(':id')
  @ApiOperation({ summary: 'Delete a department by ID' })
  @ApiParam({ name: 'id', type: Number })
  @ApiResponse({ status: 200, description: 'Department deleted successfully' })
  async deleteDepartment(@Param('id', ParseIntPipe) id: number) {
    return this.departmentService.deleteDepartment(id);
  }

  /** Get a department by ID */
  @Get(':id')
  @ApiOperation({ summary: 'Get a department by ID' })
  @ApiParam({ name: 'id', type: Number })
  @ApiResponse({
    status: 200,
    description: 'Department retrieved successfully',
    type: Department,
  })
  async getDepartmentById(@Param('id', ParseIntPipe) id: number) {
    return this.departmentService.getDepartmentById(id);
  }
}

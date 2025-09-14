import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { CreateRoleDto } from './dtos/create-role.dto';
import { UpdateRoleDto } from './dtos/update-role.dto';
import { RoleService } from './providers/role.service';
import { JwtAuthGuard } from '@/auth/guards/jwt-auth.guard';
import { RolesGuard } from '@/auth/guards/roles.guard';
import { Roles } from '@/auth/decorators/roles.decorator';
import { ApiTags, ApiOperation, ApiResponse, ApiParam } from '@nestjs/swagger';

@ApiTags('Roles')
@Controller('roles')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin')
export class RoleController {
  constructor(private readonly roleService: RoleService) {}

  // Create a new role
  @ApiOperation({ summary: 'Create a new role (Admin only)' })
  @ApiResponse({ status: 201, description: 'Role successfully created' })
  @ApiResponse({ status: 400, description: 'Validation error' })
  @ApiResponse({ status: 409, description: 'Role already exists' })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  @Post()
  create(@Body() createRoleDto: CreateRoleDto, @Req() req) {
    const createdById = req.user.sub;
    return this.roleService.createRole(createRoleDto, createdById);
  }

  // Get all roles
  @ApiOperation({ summary: 'Get all roles (Admin only)' })
  @ApiResponse({
    status: 200,
    description: 'List of roles retrieved successfully',
  })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  @Get()
  getAll() {
    return this.roleService.getAllRoles();
  }

  // Update a role
  @ApiOperation({ summary: 'Update a role by ID (Admin only)' })
  @ApiParam({ name: 'id', type: Number, description: 'Role ID' })
  @ApiResponse({ status: 200, description: 'Role updated successfully' })
  @ApiResponse({ status: 404, description: 'Role not found' })
  @ApiResponse({ status: 409, description: 'Duplicate role name' })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateRoleDto: UpdateRoleDto,
    @Req() req,
  ) {
    const updatedById = req.user.sub;
    return this.roleService.updateRole(id, updateRoleDto, updatedById);
  }

  // Delete a role
  @ApiOperation({ summary: 'Delete a role by ID (Admin only)' })
  @ApiParam({ name: 'id', type: Number, description: 'Role ID' })
  @ApiResponse({ status: 200, description: 'Role deleted successfully' })
  @ApiResponse({ status: 404, description: 'Role not found' })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  @Delete(':id')
  delete(@Param('id', ParseIntPipe) id: number) {
    return this.roleService.deleteRole(id);
  }

  /** get role by id */
  @ApiOperation({ summary: 'Get a role by ID (Admin only)' })
  @ApiParam({ name: 'id', type: Number, description: 'Role ID' })
  @ApiResponse({ status: 200, description: 'Role retrieved successfully' })
  @ApiResponse({ status: 404, description: 'Role not found' })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  @Get(':id')
  getById(@Param('id', ParseIntPipe) id: number) {
    return this.roleService.getRoleById(id);
  }
}

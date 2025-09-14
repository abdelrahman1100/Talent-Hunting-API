import { FileInterceptor } from '@nestjs/platform-express';
import { CreateUserDto } from './dtos/create-user.dto';
import { UpdateUserDto } from './dtos/update-user.dto';
import { TransformUserInterceptor } from '../interceptors/user/create-user.interceptor';
import { UserService } from './providers/user.service';
import { User } from './entities/user.entity';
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
import { TransformUpdateUserInterceptor } from '../interceptors/user/update-user.interceptor';
import { ApiOperation, ApiParam, ApiResponse, ApiTags } from '@nestjs/swagger';
import { RolesGuard } from '@/auth/guards/roles.guard';
import { Roles } from '@/auth/decorators/roles.decorator';
@ApiTags('Users')
@Controller('users')
// @UseGuards(RolesGuard)
// @Roles('admin')
export class UserController {
  constructor(private readonly userService: UserService) {}

  // create a new user
  @Post()
  @ApiOperation({ summary: 'Create a new user (Admin only)' })
  @ApiResponse({ status: 201, description: 'User successfully created' })
  @ApiResponse({ status: 400, description: 'Bad Request' })
  @ApiResponse({ status: 409, description: 'User already exists' })
  @ApiResponse({ status: 500, description: 'Internal Server Error' })
  // @UseInterceptors(FileInterceptor('user_img'), TransformUserInterceptor)
  create(@Body() createUserDto: CreateUserDto, @Req() req) {
    console.log('Creating user with data:', req);
    const CreatedByUserId = req.user?.sub;
    return this.userService.createUser(createUserDto, CreatedByUserId);
  }

  // get all users
  @Get()
  @ApiOperation({ summary: 'Get all users (Admin only)' })
  @ApiResponse({ status: 200, description: 'List of all users' })
  @ApiResponse({ status: 500, description: 'Internal Server Error' })
  findAllUsers(@Query() query: any) {
    const all = query.all === 'true';
    const sortOrder = query.sort?.order || 'ASC';
    const sortKey = query.sort?.key || 'id';
    const pageIndex = parseInt(query.pageIndex) || 1;
    const pageSize = parseInt(query.pageSize) || 10;
    const search = query.query || '';
    const name = query.name || '';
    const status = query.status || '';
    const department_id = query.department_id || '';
    // Handle role_ids - convert string to array if needed
    let role_ids = [];
    if (query.role_ids) {
      role_ids = Array.isArray(query.role_ids)
        ? query.role_ids.map((id) => parseInt(id))
        : [parseInt(query.role_ids)];
    }

    console.log('Finding all users with options:', {
      all,
      pageIndex,
      pageSize,
      search,
      sortKey,
      sortOrder,
      name,
      status,
      department_id,
      role_ids,
    });

    return this.userService.getAllUsers({
      pageIndex,
      pageSize,
      query: search,
      sortKey,
      sortOrder,
      name,
      status,
      department_id,
      all,
      role_ids,
    });
  }

  // Get User By Id
  @Get(':id')
  @ApiOperation({ summary: 'Get a specific user by ID (Admin only)' })
  @ApiParam({ name: 'id', type: Number, description: 'User ID' })
  @ApiResponse({ status: 200, description: 'User found' })
  @ApiResponse({ status: 404, description: 'User not found' })
  getById(@Param('id', ParseIntPipe) id: number): Promise<any> {
    return this.userService.getUserById(id);
  }

  // update an existing user (Note check when update that this update make user same as other user)
  @Patch(':id')
  @ApiOperation({ summary: 'Update an existing user (Admin only)' })
  @ApiParam({ name: 'id', type: Number, description: 'User ID' })
  @ApiResponse({ status: 200, description: 'User successfully updated' })
  @ApiResponse({ status: 404, description: 'User not found' })
  @ApiResponse({ status: 409, description: 'Duplicate user data' })
  // @UseInterceptors(FileInterceptor('user_img'), TransformUpdateUserInterceptor)
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateUserDto: UpdateUserDto,
    @Req() req,
  ) {
    const UpdatedByUserId = req.user.sub;
    return this.userService.updateUser(id, updateUserDto, UpdatedByUserId);
  }

  // delete a user by id
  @ApiOperation({ summary: 'Delete a user by ID (Admin only)' })
  @ApiParam({ name: 'id', type: Number, description: 'User ID' })
  @ApiResponse({ status: 200, description: 'User deleted successfully' })
  @ApiResponse({ status: 404, description: 'User not found' })
  @Delete(':id')
  delete(@Param('id', ParseIntPipe) id: number) {
    return this.userService.deleteUser(id);
  }

  /** Flexible Search include Id  */

  // Get Users By Role ID
  @Get('role/:roleId')
  @ApiOperation({ summary: 'Get all users assigned to a specific role' })
  @ApiParam({ name: 'roleId', type: Number, description: 'Role ID' })
  @ApiResponse({
    status: 200,
    description: 'List of users with the specified role',
  })
  @ApiResponse({ status: 404, description: 'Role not found' })
  @ApiResponse({ status: 500, description: 'Internal Server Error' })
  getUsersByRole(
    @Param('roleId', ParseIntPipe) roleId: number,
    @Query() query: any,
  ) {
    const pageIndex = parseInt(query.pageIndex) || 1;
    const pageSize = parseInt(query.pageSize) || 10;
    const search = query.query || '';
    const name = query.name || '';
    const status = query.status || '';
    const department_id = query.department_id || '';
    const sortOrder = query.sort?.order || 'ASC';
    const sortKey = query.sort?.key || 'id';

    console.log('Finding users by role with options:', {
      roleId,
      pageIndex,
      pageSize,
      search,
      sortKey,
      sortOrder,
      name,
      status,
      department_id,
    });

    return this.userService.getUsersByRole({
      roleId,
      pageIndex,
      pageSize,
      query: search,
      sortKey,
      sortOrder,
      name,
      status,
      department_id,
    });
  }

  // Get Users By Multiple Role IDs
  @Get('roles')
  @ApiOperation({ summary: 'Get all users assigned to multiple roles' })
  @ApiResponse({
    status: 200,
    description: 'List of users with the specified roles',
  })
  @ApiResponse({ status: 500, description: 'Internal Server Error' })
  getUsersByMultipleRoles(@Query() query: any) {
    const pageIndex = parseInt(query.pageIndex) || 1;
    const pageSize = parseInt(query.pageSize) || 10;
    const search = query.query || '';
    const name = query.name || '';
    const status = query.status || '';
    const department_id = query.department_id || '';
    const sortOrder = query.sort?.order || 'ASC';
    const sortKey = query.sort?.key || 'id';

    // Handle role_ids - convert string to array if needed
    let roleIds = [];
    if (query.role_ids) {
      roleIds = Array.isArray(query.role_ids)
        ? query.role_ids.map((id) => parseInt(id))
        : [parseInt(query.role_ids)];
    }

    console.log('Finding users by multiple roles with options:', {
      roleIds,
      pageIndex,
      pageSize,
      search,
      sortKey,
      sortOrder,
      name,
      status,
      department_id,
    });

    return this.userService.getUsersByMultipleRoles({
      roleIds,
      pageIndex,
      pageSize,
      query: search,
      sortKey,
      sortOrder,
      name,
      status,
      department_id,
    });
  }
}

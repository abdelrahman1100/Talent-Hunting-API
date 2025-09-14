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

import { UpdatePrivilegeDto } from './dtos/update-privilege.dto';
import { CreatePrivilegeDto } from './dtos/create-privilege.dto';
import { PrivilegeService } from './providers/privilege.service';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { RolesGuard } from '@/auth/guards/roles.guard';
import { JwtAuthGuard } from '@/auth/guards/jwt-auth.guard';
import { Roles } from '@/auth/decorators/roles.decorator';

@ApiTags('Privileges') // Swagger tag for grouping
@Controller('privileges')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin')
export class PrivilegeController {
  constructor(private readonly privilegeService: PrivilegeService) {}

  /** Create a new privilege */
  @Post()
  @ApiOperation({ summary: 'Create a new privilege' })
  @ApiResponse({ status: 201, description: 'Privilege created successfully' })
  @ApiResponse({ status: 400, description: 'Invalid input data' })
  @ApiResponse({ status: 409, description: 'Privilege already exists' })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  create(@Body() createPrivilegeDto: CreatePrivilegeDto, @Req() req) {
    const createdById = req.user.sub;
    return this.privilegeService.createPrivilege(
      createPrivilegeDto,
      createdById,
    );
  }

  /** Get all privileges */
  @Get()
  @ApiOperation({ summary: 'Get all privileges' })
  @ApiResponse({ status: 200, description: 'List of privileges returned' })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  getAll() {
    return this.privilegeService.getAllPrivileges();
  }

  /** Update privilege by ID */
  @Patch(':id')
  @ApiOperation({ summary: 'Update a privilege by ID' })
  @ApiResponse({ status: 200, description: 'Privilege updated successfully' })
  @ApiResponse({ status: 404, description: 'Privilege not found' })
  @ApiResponse({ status: 409, description: 'Conflict with existing privilege' })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updatePrivilegeDto: UpdatePrivilegeDto,
    @Req() req,
  ) {
    const updatedById = req.user.sub;
    return this.privilegeService.updatePrivilege(
      id,
      updatePrivilegeDto,
      updatedById,
    );
  }

  /** Delete privilege by ID */
  @Delete(':id')
  @ApiOperation({ summary: 'Delete a privilege by ID' })
  @ApiResponse({ status: 200, description: 'Privilege deleted successfully' })
  @ApiResponse({ status: 404, description: 'Privilege not found' })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  delete(@Param('id', ParseIntPipe) id: number) {
    return this.privilegeService.deletePrivilege(id);
  }

  /** Get privilege by ID */
  @Get(':id')
  @ApiOperation({ summary: 'Get a privilege by ID' })
  @ApiResponse({ status: 200, description: 'Privilege found' })
  @ApiResponse({ status: 404, description: 'Privilege not found' })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  getById(@Param('id', ParseIntPipe) id: number) {
    return this.privilegeService.getPrivilegeById(id);
  }
}

import { Status } from './../../recruitment/application/enums/application-status.enum';
// src/modules/admin/controllers/lookup.controller.ts
import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Put,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { LookupService } from './providers/lockup.service';
import { CreateLookupMasterDto } from './dtos/create-master.dto';
import { UpdateLookupMasterDto } from './dtos/update-master.dto';
import { CreateLookupDetailDto } from './dtos/create.detail.dto';
import { UpdateLookupDetailDto } from './dtos/update-detail.dto';
import {
  ApiOperation,
  ApiParam,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
// import { JwtAuthGuard } from '@/auth/guards/jwt-auth.guard';
// import { RolesGuard } from '@/auth/guards/roles.guard';
// import { Roles } from '@/auth/decorators/roles.decorator';

@ApiTags('Lookups')
@Controller('lookups')
// @UseGuards(JwtAuthGuard, RolesGuard)
// @Roles('admin')
export class LookupController {
  constructor(private readonly lookupService: LookupService) {}

  // ---- Master ----
  @Post('masters')
  @ApiOperation({ summary: 'Create a new lookup master' })
  @ApiResponse({ status: 201, description: 'Master created successfully' })
  createMaster(@Body() dto: CreateLookupMasterDto, @Req() req) {
    const createdById = req.user?.sub;
    return this.lookupService.createMaster(dto, createdById);
  }

  @Get('masters')
  @ApiOperation({ summary: 'Get all lookup masters' })
  @ApiResponse({ status: 200, description: 'Return all masters' })
  findAllMasters(@Query() query: any) {
   
  const sortOrder = query.sort?.order || 'ASC';
  const sortKey = query.sort?.key || 'id';
  const pageIndex = parseInt(query.pageIndex) || 1;
  const pageSize = parseInt(query.pageSize) || 10;
  const search = query.query || '';
  const name = query.name || '';
  const status = query.status || '';
    return this.lookupService.findAllMasters({
      pageIndex,
      pageSize,
      query: search,
      sortKey,
      sortOrder,
      name,
      status
    });
  }

  @Get('masters/:id')
  @ApiOperation({ summary: 'Get master by ID' })
  @ApiParam({ name: 'id', type: Number })
  @ApiResponse({ status: 200, description: 'Master found' })
  findMaster(@Param('id', ParseIntPipe) id: number) {
    return this.lookupService.findMaster(id);
  }

  @Patch('masters/:id')
  @ApiOperation({ summary: 'Update master by ID' })
  @ApiParam({ name: 'id', type: Number })
  @ApiResponse({ status: 200, description: 'Master updated successfully' })
  updateMaster(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateLookupMasterDto,
    @Req() req,
  ) {
    const updatedById = req.user?.sub;
    return this.lookupService.updateMaster(id, dto, updatedById);
  }

  @Delete('masters/:id')
  @ApiOperation({ summary: 'Delete master by ID' })
  @ApiParam({ name: 'id', type: Number })
  @ApiResponse({ status: 200, description: 'Master deleted successfully' })
  removeMaster(@Param('id', ParseIntPipe) id: number) {
    return this.lookupService.removeMaster(id);
  }

  // ---- Detail ----
  @Post('details')
  @ApiOperation({ summary: 'Create new detail under a master' })
  @ApiResponse({ status: 201, description: 'Detail created successfully' })
  createDetail(@Body() dto: CreateLookupDetailDto, @Req() req) {
    const createdById = req.user?.sub;
    return this.lookupService.createDetail(dto, createdById);
  }

  @Get('details/:masterId')
  @ApiOperation({ summary: 'Get all details for a master' })
  @ApiParam({ name: 'masterId', type: Number })
  findAllDetails(@Param('masterId', ParseIntPipe) masterId: number) {
    return this.lookupService.findAllDetails(masterId);
  }

  @Put('details/:id')
  @ApiOperation({ summary: 'Update a detail by ID' })
  @ApiParam({ name: 'id', type: Number })
  updateDetail(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateLookupDetailDto,
    @Req() req,
  ) {
    const updatedById = req.user?.sub;
    return this.lookupService.updateDetail(id, dto, updatedById);
  }

  @Delete('details/:id')
  @ApiOperation({ summary: 'Delete a detail by ID' })
  @ApiParam({ name: 'id', type: Number })
  removeDetail(@Param('id', ParseIntPipe) id: number) {
    return this.lookupService.removeDetail(id);
  }
}

import {
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  Req,
} from '@nestjs/common';
import { ApplicationService } from '../services/application.service';
import { CreateApplicationDto } from '../dtos/create-application.dto';
import { Body } from '@nestjs/common';
import { UpdateApplicationDto } from '../dtos/update-application.dto';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { RolesGuard } from '@/auth/guards/roles.guard';
import { UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '@/auth/guards/jwt-auth.guard';
import { Roles } from '@/auth/decorators/roles.decorator';

@ApiTags('Application')
@UseGuards(RolesGuard)
@Controller('recruitment/application')
export class ApplicationController {
  constructor(private applicationService: ApplicationService) {}

  @Post()
  @ApiOperation({
    summary: 'Create a new application',
  })
  @ApiResponse({
    status: 201,
    description: 'Application created',
  })
  @Roles('user', 'admin', 'recruiter')
  createApplication(
    @Body() createApplicationDto: CreateApplicationDto,
    @Req() req: any,
  ) {
    return this.applicationService.createApplication(
      createApplicationDto,
      req.user.sub,
    );
  }

  @Get()
  @Roles('admin', 'recruiter')
  @ApiOperation({
    summary: 'Get all applications',
  })
  @ApiResponse({
    status: 200,
    description: 'Applications fetched successfully',
  })
  findAllApplications() {
    return this.applicationService.findAllApplications();
  }

  @Get(':id')
  @Roles('admin', 'recruiter', 'user')
  @ApiOperation({
    summary: 'Get an application by id',
  })
  @ApiResponse({
    status: 200,
    description: 'Application fetched successfully',
  })
  findOneApplication(@Param('id') id: number, @Req() req: any) {
    return this.applicationService.findOneApplication(id, req.user.sub);
  }

  @Get('profile/:profile_id')
  @Roles('admin', 'user', 'recruiter')
  @ApiOperation({
    summary: 'Get all applications for a profile',
  })
  @ApiResponse({
    status: 200,
    description: 'Applications fetched successfully',
  })
  findAllApplicationsForProfile(
    @Param('profile_id') profile_id: number,
    @Req() req: any,
  ) {
    return this.applicationService.findAllApplicationsForProfile(
      profile_id,
      req.user.sub,
    );
  }

  @Get('opportunity/:opportunity_id')
  @Roles('admin', 'recruiter')
  @ApiOperation({
    summary: 'Get all applications for an opportunity',
  })
  @ApiResponse({
    status: 200,
    description: 'Applications fetched successfully',
  })
  findAllApplicationsForOpportunity(
    @Param('opportunity_id') opportunity_id: number,
    @Req() req: any,
    @Query('status') status?: string,
    @Query('search') search?: string,
    @Query('sortBy') sortBy?: string,
    @Query('order') order?: 'ASC' | 'DESC',
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 10,
  ) {
    return this.applicationService.findAllApplicationsForOpportunity(
      opportunity_id,
      req.user.sub,
      { status, search, sortBy, order, page, limit },
    );
  }
  @Patch(':id')
  @ApiOperation({
    summary: 'Update an application by id',
  })
  @ApiResponse({
    status: 200,
    description: 'Application updated successfully',
  })
  @Roles('admin', 'recruiter')
  updateApplication(
    @Param('id') id: number,
    @Body() updateApplicationDto: UpdateApplicationDto,
    @Req() req: any,
  ) {
    return this.applicationService.updateApplication(
      id,
      updateApplicationDto,
      req.user.sub,
    );
  }

  @Delete(':id')
  @ApiOperation({
    summary: 'Delete an application by id',
  })
  @ApiResponse({
    status: 200,
    description: 'Application deleted successfully',
  })
  @Roles('admin', 'recruiter','user')
  deleteApplication(@Param('id') id: number, @Req() req: any) {
    return this.applicationService.deleteApplication(id, req.user.sub);
  }
}

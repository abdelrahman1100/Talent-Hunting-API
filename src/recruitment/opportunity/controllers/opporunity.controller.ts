import {
  Controller,
  Post,
  Get,
  Param,
  Body,
  Patch,
  Delete,
  ParseIntPipe,
  UseGuards,
  Req,
  Query,
} from '@nestjs/common';
import { OpportunityService } from '../services/opportunity.service';
import { CreateOpportunityDto } from '../dtos/create-opportunity.dto';
import { UpdateOpportunityDto } from '../dtos/update-oppoetunity.dto';
import { ApiTags, ApiOperation, ApiParam, ApiResponse } from '@nestjs/swagger';
import { Opportunity } from '../entities/opportunity.entity';
import { RolesGuard } from '@/auth/guards/roles.guard';
import { Roles } from '@/auth/decorators/roles.decorator';

@ApiTags('Opportunity')
@UseGuards(RolesGuard)

@Controller('recruitment/opportunity')
export class OpportunityController {
  constructor(private readonly opportunityService: OpportunityService) {}

  @Post()
  @Roles('admin', 'recruiter')
  @ApiOperation({
    summary: 'Create a new opportunity',
  })
  @ApiResponse({
    status: 201,
    description: 'Opportunity created',
    type: Opportunity,
  })
  async create(
    @Body() createOpportunityDto: CreateOpportunityDto,
    @Req() req: any,
  ) {
    return this.opportunityService.createOpportunity(
      createOpportunityDto,
      req.user.sub,
    );
  }

  @Get()
  @Roles('admin', 'recruiter', 'user')
  @ApiOperation({
    summary: 'Get all opportunities',
  })
  @ApiResponse({
    status: 200,
    description: 'Opportunities found',
    type: [Opportunity],
  })
  async findAll(
    @Req() req: any,
    @Query('status') status?: string,
    @Query('jobType') jobType?: string,
    @Query('department') department?: number,
    @Query('search') search?: string,
    @Query('sortBy') sortBy?: string,
    @Query('order') order?: 'ASC' | 'DESC',
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 10,
  ) {
    return this.opportunityService.findAll({
      status,
      jobType,
      department,
      search,
      sortBy,
      order,
      page,
      limit,
      userId: req.user.sub,
    });
  }

  @Get(':id')
  @Roles('admin', 'recruiter', 'user')
  @ApiOperation({
    summary: 'Get an opportunity by id',
  })
  @ApiParam({ name: 'id', type: Number })
  @ApiResponse({
    status: 200,
    description: 'Opportunity found',
    type: Opportunity,
  })
  async findOne(@Param('id', ParseIntPipe) id: number) {
    return this.opportunityService.findOne(id);
  }

  @Patch(':id')
  @Roles('admin', 'recruiter')
  @ApiOperation({
    summary: 'Update an opportunity by id',
  })
  @ApiParam({ name: 'id', type: Number })
  @ApiResponse({
    status: 200,
    description: 'Opportunity updated',
    type: Opportunity,
  })
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateOpportunityDto: UpdateOpportunityDto,
    @Req() req: any,
  ) {
    return this.opportunityService.updateOpportunity(
      id,
      updateOpportunityDto,
      req.user.sub,
    );
  }

  @Delete(':id')
  @Roles('admin', 'recruiter')
  @ApiOperation({
    summary: 'Delete an opportunity by id',
  })
  @ApiParam({ name: 'id', type: Number })
  @ApiResponse({
    status: 200,
    description: 'Opportunity deleted',
    type: Opportunity,
  })
  async remove(@Param('id', ParseIntPipe) id: number, @Req() req: any) {
    await this.opportunityService.deleteOpportunity(id, req.user.sub);
    return { message: 'Opportunity deleted successfully' };
  }
}

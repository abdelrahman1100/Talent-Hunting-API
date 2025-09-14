import { Controller, Get, Query } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags, ApiQuery } from '@nestjs/swagger';
import { DashboardService } from './dashboard.service';
import { OverviewResponseDto } from './dtos/overview.dto';
import { UserAnalyticsResponseDto } from './dtos/user-analytics.dto';
import { SystemHealthResponseDto } from './dtos/system-health.dto';

@ApiTags('Admin Dashboard')
@Controller('admin/dashboard')
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  // 1. Overview Statistics
  @Get('overview')
  @ApiOperation({ summary: 'Get dashboard overview statistics' })
  @ApiResponse({
    status: 200,
    description: 'Overview statistics retrieved successfully',
    type: OverviewResponseDto,
  })
  @ApiResponse({ status: 500, description: 'Internal Server Error' })
  getOverview(): Promise<OverviewResponseDto> {
    return this.dashboardService.getOverview();
  }

  // 2. User Analytics
  @Get('user-analytics')
  @ApiOperation({ summary: 'Get user analytics data' })
  @ApiQuery({
    name: 'period',
    enum: ['30d', '90d', '1y'],
    required: false,
    description: 'Analytics period',
  })
  @ApiResponse({
    status: 200,
    description: 'User analytics retrieved successfully',
    type: UserAnalyticsResponseDto,
  })
  @ApiResponse({ status: 500, description: 'Internal Server Error' })
  getUserAnalytics(
    @Query('period') period: string = '30d',
  ): Promise<UserAnalyticsResponseDto> {
    return this.dashboardService.getUserAnalytics(period);
  }

  // 3. Role Analytics
  @Get('role-analytics')
  @ApiOperation({ summary: 'Get role analytics data' })
  @ApiResponse({
    status: 200,
    description: 'Role analytics retrieved successfully',
  })
  @ApiResponse({ status: 500, description: 'Internal Server Error' })
  getRoleAnalytics() {
    return this.dashboardService.getRoleAnalytics();
  }

  // 4. Company Analytics
  @Get('company-analytics')
  @ApiOperation({ summary: 'Get company analytics data' })
  @ApiResponse({
    status: 200,
    description: 'Company analytics retrieved successfully',
  })
  @ApiResponse({ status: 500, description: 'Internal Server Error' })
  getCompanyAnalytics() {
    return this.dashboardService.getCompanyAnalytics();
  }

  // 5. Activity Analytics
  @Get('activity-analytics')
  @ApiOperation({ summary: 'Get activity analytics data' })
  @ApiQuery({
    name: 'period',
    enum: ['7d', '30d', '90d'],
    required: false,
    description: 'Activity period',
  })
  @ApiResponse({
    status: 200,
    description: 'Activity analytics retrieved successfully',
  })
  @ApiResponse({ status: 500, description: 'Internal Server Error' })
  getActivityAnalytics(@Query('period') period: string = '7d') {
    return this.dashboardService.getActivityAnalytics(period);
  }

  // 6. System Health
  @Get('system-health')
  @ApiOperation({ summary: 'Get system health status' })
  @ApiResponse({
    status: 200,
    description: 'System health status retrieved successfully',
    type: SystemHealthResponseDto,
  })
  @ApiResponse({ status: 500, description: 'Internal Server Error' })
  async getSystemHealth(): Promise<SystemHealthResponseDto> {
    const health = await this.dashboardService.getSystemHealth();
    // Ensure serverStatus is one of the allowed enum values
    let serverStatus: 'healthy' | 'warning' | 'error';
    switch (health.serverStatus) {
      case 'healthy':
      case 'warning':
      case 'error':
        serverStatus = health.serverStatus;
        break;
      default:
        serverStatus = 'error';
    }
    return {
      ...health,
      serverStatus,
    };
  }
}

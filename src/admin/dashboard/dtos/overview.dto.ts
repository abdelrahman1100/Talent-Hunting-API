import { ApiProperty } from '@nestjs/swagger';

export class OverviewResponseDto {
  @ApiProperty({ description: 'Total number of users' })
  totalUsers: number;

  @ApiProperty({ description: 'Total number of active users' })
  totalActiveUsers: number;

  @ApiProperty({ description: 'Total number of inactive users' })
  totalInactiveUsers: number;

  @ApiProperty({ description: 'Total number of roles' })
  totalRoles: number;

  @ApiProperty({ description: 'Total number of companies' })
  totalCompanies: number;

  @ApiProperty({ description: 'Total number of departments' })
  totalDepartments: number;

  @ApiProperty({ description: 'Number of recent registrations (last 30 days)' })
  recentRegistrations: number;

  @ApiProperty({ description: 'Current system activity (active sessions)' })
  systemActivity: number;
}

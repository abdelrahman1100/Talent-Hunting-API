import { ApiProperty } from '@nestjs/swagger';

export class UserGrowthDto {
  @ApiProperty({ description: 'Date in YYYY-MM-DD format' })
  date: string;

  @ApiProperty({ description: 'Number of users registered on this date' })
  count: number;
}

export class DepartmentUserDto {
  @ApiProperty({ description: 'Department name' })
  department: string;

  @ApiProperty({ description: 'Number of users in this department' })
  count: number;
}

export class CompanyUserDto {
  @ApiProperty({ description: 'Company name' })
  company: string;

  @ApiProperty({ description: 'Number of users in this company' })
  count: number;
}

export class UserStatusBreakdownDto {
  @ApiProperty({ description: 'Number of active users' })
  active: number;

  @ApiProperty({ description: 'Number of inactive users' })
  inactive: number;

  @ApiProperty({ description: 'Number of pending users' })
  pending: number;
}

export class UserAnalyticsResponseDto {
  @ApiProperty({ type: [UserGrowthDto], description: 'User growth over time' })
  userGrowth: UserGrowthDto[];

  @ApiProperty({
    type: [DepartmentUserDto],
    description: 'Users grouped by department',
  })
  usersByDepartment: DepartmentUserDto[];

  @ApiProperty({
    type: [CompanyUserDto],
    description: 'Users grouped by company',
  })
  usersByCompany: CompanyUserDto[];

  @ApiProperty({
    type: UserStatusBreakdownDto,
    description: 'User status breakdown',
  })
  userStatusBreakdown: UserStatusBreakdownDto;
}

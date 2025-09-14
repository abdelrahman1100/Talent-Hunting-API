import { ApiProperty } from '@nestjs/swagger';

export class SystemHealthResponseDto {
  @ApiProperty({
    enum: ['healthy', 'warning', 'error'],
    description: 'Current server status',
  })
  serverStatus: 'healthy' | 'warning' | 'error';

  @ApiProperty({ description: 'Number of active database connections' })
  databaseConnections: number;

  @ApiProperty({ description: 'Average API response time in milliseconds' })
  apiResponseTime: number;

  @ApiProperty({ description: 'Error rate as a decimal (e.g., 0.05 for 5%)' })
  errorRate: number;

  @ApiProperty({ description: 'System uptime in hours and minutes' })
  uptime: string;
}

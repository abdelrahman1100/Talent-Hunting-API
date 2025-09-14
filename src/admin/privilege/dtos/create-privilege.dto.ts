import { BaseDto } from '@/shared/base.dto';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';

export class CreatePrivilegeDto extends BaseDto {}
// API documentation for the privilege name
ApiProperty({
  description: 'The name of the privilege (e.g., Read, Write)',
  example: 'Read',
  maxLength: 255,
})(CreatePrivilegeDto.prototype, 'name');

// API documentation for the privilege description
ApiPropertyOptional({
  description: 'Optional description of the privilege',
  example: 'This privilege allows read access to documents',
  maxLength: 500,
})(CreatePrivilegeDto.prototype, 'description');

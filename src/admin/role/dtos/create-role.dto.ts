import { BaseDto } from '@/shared/base.dto';

import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { ArrayNotEmpty, IsArray, IsNotEmpty, IsNumber, IsOptional } from 'class-validator';

export class CreateRoleDto extends BaseDto {
  // api doc for role privileges
  @ApiProperty({
    description: 'Array of privilege IDs to be assigned to this role',
    example: [1, 2, 3],
    type: [Number],
  })
  // optional

  @IsArray({ message: 'Privilege IDs must be an array of numbers.' })
  @IsOptional({ message: 'Privilege IDs must be an array of numbers.' })
  @IsNumber({}, { each: true, message: 'Each privilege ID must be a number.' })
  privilegeIds: number[];
}

// API documentation for the role name
ApiProperty({
  description: 'The name of the role (e.g., Admin, User)',
  example: 'Admin',
  maxLength: 255,
})(CreateRoleDto.prototype, 'name');

// API documentation for the role description
ApiPropertyOptional({
  description: 'Optional description of the role',
  example: 'This role has admin privileges',
  maxLength: 500,
})(CreateRoleDto.prototype, 'description');

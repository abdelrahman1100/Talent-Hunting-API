import { ApiProperty } from '@nestjs/swagger';
import {
  IsEmail,
  IsNotEmpty,
  IsString,
  IsOptional,
  IsArray,
  IsNumber,
} from 'class-validator';

export class CreateUserDto {
  /** User Name  */
  @ApiProperty({ example: 'Eman ibrahim', description: 'username' })
  @IsString({ message: 'Name must be a string' })
  @IsNotEmpty({ message: 'Name is required' })
  name: string;

  /** User Email */
  @ApiProperty({
    example: 'eman@example.com',
    description: 'Unique email address',
  })
  @IsEmail()
  @IsNotEmpty({ message: 'Email is required' })
  email: string;

  /** User Password */
  @ApiProperty({ example: 'StrongPassword123!', description: 'User password' })
  @IsString({ message: 'Password must be a string' })
  @IsNotEmpty({ message: 'Password is required' })
  password: string;

  /** User Image */
  @ApiProperty({
    type: 'string',
    format: 'binary',
    description: 'User image (optional)',
    required: false,
  })
  @IsString({ message: 'User image must be a string' })
  @IsOptional({ message: 'User image is optional' })
  user_img?: string;

  /** Gender ID (number) */
  @ApiProperty({ example: 1, description: 'Gender ID (number)' })
  @IsNumber({}, { message: 'Gender ID must be a number' })
  @IsOptional()
  gender_id?: number;

  /** Nationality ID (number) */
  @ApiProperty({ example: 2, description: 'Nationality ID (number)' })
  @IsNumber({}, { message: 'Nationality ID must be a number' })
  @IsOptional()
  nationality_id?: number;

  /** Department ID (number) */
  @ApiProperty({ example: 3, description: 'Department ID (number)' })
  @IsNumber({}, { message: 'Department ID must be a number' })
  @IsOptional()
  department_id?: number;

  /** Role IDs (array of numbers) */
  @ApiProperty({
    example: [1, 2],
    description: 'Array of Role IDs (numbers)',
  })
  @IsArray()
  @IsNumber({}, { each: true, message: 'Role IDs must be numbers' })
  @IsOptional()
  role_ids?: number[];
}

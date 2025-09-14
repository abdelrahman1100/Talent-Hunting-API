import { ApiProperty } from '@nestjs/swagger';
import {
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';
export class CreateCompanyDto {
  /** Company name */
  @ApiProperty({ example: 'Vodafone', description: 'Company name' })
  @IsString({ message: 'Company name must be a string' })
  @IsNotEmpty({ message: 'Company name is required' })
  @MaxLength(100, {
    message: 'Company name must be at most 100 characters long',
  })
  name: string;

  @ApiProperty({ example: 'Cairo', description: 'Company location' })
  @IsString({ message: 'Company location must be a string' })
  @IsNotEmpty({ message: 'Company location is required' })
  location: string;

  /** Commercial ID */
  @ApiProperty({
    example: 'base64string...',
    description: 'Commercial ID in base64',
  })
  @IsString({ message: 'Commercial ID must be a string' })
  @IsNotEmpty({ message: 'Commercial ID is required' })
  commercial_id: string;

  /** Category ID */
  @ApiProperty({ example: 2, description: 'Category ID for the company' })
  @IsNumber({}, { message: 'Category ID must be a number' })
  @IsOptional({ message: 'Category ID is optional' })
  category_id: number;
}

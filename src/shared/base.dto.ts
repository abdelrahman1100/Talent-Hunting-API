import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';
import { Unique } from 'typeorm';

export class BaseDto {
  // name validations
  @IsString({ message: 'Name must be a string.' })
  @IsNotEmpty({ message: 'Name is required.' })
  @MinLength(2, { message: 'Name must be at least 2 characters long.' })
  @MaxLength(255)
  name: string;

  // description validations
  @IsString({ message: 'Description must be a string.' })
  @IsOptional({ message: 'Description is optional.' })
  @MinLength(5, { message: 'Description must be at least 5 characters long.' })
  @MaxLength(500)
  description?: string;
}

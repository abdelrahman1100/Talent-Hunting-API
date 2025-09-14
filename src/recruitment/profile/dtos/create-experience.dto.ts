import { IsString, IsInt } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateExperienceDto {
  @ApiProperty({ example: 'Backend Developer' })
  @IsString()
  title: string;

  @ApiProperty({ example: 'Google' })
  @IsString()
  company: string;

  @ApiProperty({ example: 2 })
  @IsInt()
  years: number;
}

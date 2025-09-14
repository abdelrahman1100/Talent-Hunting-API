import { IsString, IsInt } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateEducationDto {
  @ApiProperty({ example: 'BSc Computer Science' })
  @IsString()
  degree: string;

  @ApiProperty({ example: 'Cairo University' })
  @IsString()
  university: string;

  @ApiProperty({ example: 2023 })
  @IsInt()
  year: number;
}

import {
  IsString,
  IsOptional,
  IsNotEmpty,
  IsArray,
  ValidateNested,
  IsUrl,
  IsBase64,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';
import { CreateSkillDto } from './create-skill.dto';
import { CreateExperienceDto } from './create-experience.dto';
import { CreateEducationDto } from './create-education.dto';

export class CreateProfileDto {
  // //should change later and extract it from JWT token
  // @ApiProperty({ example: 12 })
  // @IsNotEmpty()
  // user_id: number;

  @ApiProperty({ example: 'Backend developer with 3 years experience' })
  @IsString()
  summary: string;

  @ApiProperty({ example: 'base64-pdf-content' })
  @IsBase64()
  cvFile: string;

  @ApiProperty({ example: 'https://linkedin.com/in/dev', required: false })
  @IsOptional()
  @IsUrl()
  linkedinUrl?: string;

  @ApiProperty({ type: [CreateSkillDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateSkillDto)
  skills: CreateSkillDto[];

  @ApiProperty({ type: [CreateExperienceDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateExperienceDto)
  experiences: CreateExperienceDto[];

  @ApiProperty({ type: [CreateEducationDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateEducationDto)
  educations: CreateEducationDto[];
}

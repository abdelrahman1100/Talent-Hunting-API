import { IsString, IsNotEmpty, IsNumber, IsEnum } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { JobType } from '../enums/job-type.enum';
import { PublishScope } from '../enums/publish-scope.enum';

export class CreateOpportunityDto {
  @ApiProperty({ example: 'Software Engineer' })
  @IsString()
  @IsNotEmpty()
  title: string;

  @ApiProperty({ example: 'Software Engineer' })
  @IsString()
  @IsNotEmpty()
  description: string;

  @ApiProperty({ example: JobType.FULL_TIME })
  @IsEnum(JobType)
  jobType: JobType;

  @ApiProperty({ example: 100000 })
  @IsNumber()
  @IsNotEmpty()
  salary_min: number;

  @ApiProperty({ example: 150000 })
  @IsNumber()
  @IsNotEmpty()
  salary_max: number;

  @ApiProperty({ example: PublishScope.INTERNAL })
  @IsEnum(PublishScope)
  publishScope: PublishScope;

  @ApiProperty({ example: 1 })
  @IsNumber()
  @IsNotEmpty()
  departmentId: number;
}

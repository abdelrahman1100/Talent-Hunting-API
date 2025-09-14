import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsNumber, IsString, MaxLength } from 'class-validator';
export class CreateDepartmentDto {
  /**API documentation */
  @ApiProperty({ example: 'HR', description: 'Department name' })
  /**Validation rules */
  @IsNotEmpty({ message: 'Department name is required' })
  @IsString({ message: 'Department name must be a string' })
  @MaxLength(255)
  name: string;

  /** Company ID */
  /**API documentation */
  @ApiProperty({
    example: 1,
    description: 'ID of the company this department belongs to',
  })
  /** Validation rules */
  @IsNotEmpty({ message: 'Company ID is required' })
  @IsNumber({}, { message: 'Company ID must be a number' })
  company_id: number;
}

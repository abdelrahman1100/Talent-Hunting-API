// create-lookup-master.dto.ts
import {
  IsNotEmpty,
  IsOptional,
  IsString,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';

class CreateLookupDetailDto {

  @IsNotEmpty()
  @IsString()
  label: string;
  @IsNotEmpty()
  @IsString()
  value: string;

 
}

export class CreateLookupMasterDto {
  @IsNotEmpty()
  @IsString()
  name: string;

  @IsNotEmpty()
  @IsString()
  label: string;

  @IsOptional()
  @ValidateNested({ each: true })
  @Type(() => CreateLookupDetailDto)
  details?: CreateLookupDetailDto[];
}

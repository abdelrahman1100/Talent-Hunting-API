// create-lookup-detail.dto.ts
import { IsNotEmpty, IsNumber, IsString } from 'class-validator';

export class CreateLookupDetailDto {
  @IsNotEmpty()
  @IsString()
  value: string;

  @IsNotEmpty()
  @IsString()
  label: string;

  @IsNotEmpty()
  @IsNumber()
  masterId: number;
}

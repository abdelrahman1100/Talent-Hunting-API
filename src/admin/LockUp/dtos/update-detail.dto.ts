// update-lookup-detail.dto.ts
import { PartialType } from '@nestjs/mapped-types';
import { CreateLookupDetailDto } from './create.detail.dto';

export class UpdateLookupDetailDto extends PartialType(CreateLookupDetailDto) {}

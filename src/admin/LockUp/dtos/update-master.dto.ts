// update-lookup-master.dto.ts
import { PartialType } from '@nestjs/mapped-types';
import { CreateLookupMasterDto } from './create-master.dto';

export class UpdateLookupMasterDto extends PartialType(CreateLookupMasterDto) {}

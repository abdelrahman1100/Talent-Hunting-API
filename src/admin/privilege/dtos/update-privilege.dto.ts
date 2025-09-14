import { PartialType } from '@nestjs/swagger';
import { CreatePrivilegeDto } from './create-privilege.dto';
// partial update DTO for Category
export class UpdatePrivilegeDto extends PartialType(CreatePrivilegeDto) {}

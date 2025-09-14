import { PartialType } from '@nestjs/swagger';
import { CreateRoleDto } from './create-role.dto';
// partial update DTO for Category
export class UpdateRoleDto extends PartialType(CreateRoleDto) {}

import { PartialType } from '@nestjs/swagger';
import { CreateUserDto } from './create-user.dto';
// partial update DTO for Category
export class UpdateUserDto extends PartialType(CreateUserDto) {}

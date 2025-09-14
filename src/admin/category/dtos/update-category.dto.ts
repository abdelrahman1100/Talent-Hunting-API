import { PartialType } from '@nestjs/swagger';
import { CreateCategoryDto } from './create-category.dto';

// partial update-category.dto.ts
export class UpdateCategoryDto extends PartialType(CreateCategoryDto) {}

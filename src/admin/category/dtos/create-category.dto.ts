// create-category.dto.ts

import { BaseDto } from '@/shared/base.dto';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateCategoryDto extends BaseDto {}
/** API documentation for the category name */
ApiProperty({
  description: 'The name of the category (e.g., Private, Public)',
  example: 'Private',
  maxLength: 255,
  minLength: 2,
})(CreateCategoryDto.prototype, 'name');

/** API documentation for the category description */
ApiPropertyOptional({
  description: 'Optional description of the category',
  example: 'This category is for private organizations',
  minLength:5,
  maxLength: 500,
})(CreateCategoryDto.prototype, 'description');

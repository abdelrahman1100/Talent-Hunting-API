import { IsEnum, IsNotEmpty } from 'class-validator';
import { Status } from '../enums/application-status.enum';
import { CreateApplicationDto } from './create-application.dto';
import { ApiProperty, PartialType } from '@nestjs/swagger';

export class UpdateApplicationDto extends PartialType(CreateApplicationDto) {
  @ApiProperty({ example: Status.PENDING })
  @IsNotEmpty()
  @IsEnum(Status)
  application_status: Status;
}

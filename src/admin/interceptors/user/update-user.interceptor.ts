import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
  BadRequestException,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { plainToInstance } from 'class-transformer';
import { validateOrReject } from 'class-validator';
import { UpdateUserDto } from '@/admin/user/dtos/update-user.dto';

@Injectable()
export class TransformUpdateUserInterceptor implements NestInterceptor {
  async intercept(
    context: ExecutionContext,
    next: CallHandler,
  ): Promise<Observable<any>> {
    const request = context.switchToHttp().getRequest();
    const file = request.file;
    const body = request.body;

    try {
      const transformed = {
        ...body,
      };

      if ('gender_id' in body) {
        transformed.gender_id = Number(body.gender_id);
      }

      if ('nationality_id' in body) {
        transformed.nationality_id = Number(body.nationality_id);
      }

      if ('department_id' in body) {
        transformed.department_id = Number(body.department_id);
      }

      if ('role_ids' in body) {
        try {
          transformed.role_ids = JSON.parse(body.role_ids);
        } catch (e) {
          transformed.role_ids = [];
        }
      }

      if (file) {
        transformed.user_img = file.buffer.toString('base64');
      }

      const dto = plainToInstance(UpdateUserDto, transformed);
      await validateOrReject(dto);
      request.body = dto;
    } catch (err) {
      throw new BadRequestException(
        err instanceof Array ? err : 'Invalid user update data',
      );
    }

    return next.handle();
  }
}

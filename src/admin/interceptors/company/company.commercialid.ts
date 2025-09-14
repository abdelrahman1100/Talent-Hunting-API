// src/common/interceptors/encode-commercial-id.interceptor.ts

import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Observable } from 'rxjs';

@Injectable()
export class EncodeCommercialIdInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const request = context.switchToHttp().getRequest();

    if (request.body?.commercial_id) {
      request.body.commercial_id = Buffer.from(
        request.body.commercial_id,
      ).toString('base64');
    }

    return next.handle();
  }
}

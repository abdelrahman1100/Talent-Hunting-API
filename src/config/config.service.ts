import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class AppConfigService {
  constructor(private configService: ConfigService) {}

  get port(): number {
    return this.configService.get<number>('app.port') ?? 3000;
  }

  get environment(): string {
    return this.configService.get<string>('app.environment') ?? 'development';
  }

  get database() {
    return {
      host: this.configService.get<string>('app.database.host') ?? '',
      port: this.configService.get<number>('app.database.port') ?? 5432,
      username: this.configService.get<string>('app.database.username') ?? '',
      password: this.configService.get<string>('app.database.password') ?? '',
      database: this.configService.get<string>('app.database.database') ?? '',
    };
  }

  get isDevelopment(): boolean {
    return this.environment === 'development';
  }

  get isProduction(): boolean {
    return this.environment === 'production';
  }
}

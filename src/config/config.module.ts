import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule, TypeOrmModuleOptions } from '@nestjs/typeorm';
import appConfig from './app.config';
import { AppConfigService } from './config.service';
import googleOAuthConfig from './google-oauth.config';
import githubOAuthConfig from './github-oauth.config';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [appConfig, googleOAuthConfig, githubOAuthConfig],
      envFilePath: '.env',
    }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService): TypeOrmModuleOptions => ({
        type: 'postgres',
        host: configService.get('app.database.host') ?? '',
        port: configService.get('app.database.port') ?? 5432,
        username: configService.get('app.database.username') ?? '',
        password: configService.get('app.database.password') ?? '',
        database: configService.get('app.database.database') ?? '',
        entities: [__dirname + '/../**/*.entity{.ts,.js}'],
        synchronize: false,
        logging: true,
        ssl: {
          rejectUnauthorized: false,
        },
      }),
      inject: [ConfigService],
    }),
  ],
  providers: [AppConfigService],
  exports: [ConfigModule, TypeOrmModule, AppConfigService],
})
export class AppConfigModule {}

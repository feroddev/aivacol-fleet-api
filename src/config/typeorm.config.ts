import { ConfigService } from '@nestjs/config';
import { TypeOrmModuleOptions } from '@nestjs/typeorm';
import { Brand } from '../modules/brands/entities/brand.entity';
import { Model } from '../modules/models/entities/model.entity';
import { User } from '../modules/users/entities/user.entity';
import { Vehicle } from '../modules/vehicles/entities/vehicle.entity';

export function createTypeOrmOptions(
  configService: ConfigService,
): TypeOrmModuleOptions {
  return {
    type: 'mssql',
    host: configService.getOrThrow<string>('DB_HOST'),
    port: Number(configService.getOrThrow<string>('DB_PORT')),
    username: configService.getOrThrow<string>('DB_USERNAME'),
    password: configService.getOrThrow<string>('DB_PASSWORD'),
    database: configService.getOrThrow<string>('DB_DATABASE'),
    entities: [User, Brand, Model, Vehicle],
    migrations: ['dist/database/migrations/*.js'],
    synchronize: false,
    options: {
      encrypt: configService.get<string>('DB_ENCRYPT') === 'true',
      trustServerCertificate:
        configService.get<string>('DB_TRUST_SERVER_CERTIFICATE', 'true') ===
        'true',
    },
  };
}

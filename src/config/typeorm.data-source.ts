import 'reflect-metadata';
import { DataSource } from 'typeorm';
import { Brand } from '../modules/brands/entities/brand.entity';
import { Model } from '../modules/models/entities/model.entity';
import { User } from '../modules/users/entities/user.entity';
import { Vehicle } from '../modules/vehicles/entities/vehicle.entity';

export default new DataSource({
  type: 'mssql',
  host: process.env.DB_HOST ?? 'localhost',
  port: Number(process.env.DB_PORT ?? 1433),
  username: process.env.DB_USERNAME ?? 'sa',
  password: process.env.DB_PASSWORD ?? 'YourStrong!Passw0rd',
  database: process.env.DB_DATABASE ?? 'aivacol_fleet',
  entities: [User, Brand, Model, Vehicle],
  migrations: [`${__dirname}/../database/migrations/*{.ts,.js}`],
  synchronize: false,
  options: {
    encrypt: process.env.DB_ENCRYPT === 'true',
    trustServerCertificate: process.env.DB_TRUST_SERVER_CERTIFICATE !== 'false',
  },
});

import { ConfigService } from '@nestjs/config';

export type RedisConfig = {
  host: string;
  port: number;
};

export function createRedisConfig(configService: ConfigService): RedisConfig {
  return {
    host: configService.getOrThrow<string>('REDIS_HOST'),
    port: Number(configService.getOrThrow<string>('REDIS_PORT')),
  };
}

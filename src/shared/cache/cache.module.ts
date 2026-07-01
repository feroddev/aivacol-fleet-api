import { Global, Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Redis from 'ioredis';
import { createRedisConfig } from '../../config/redis.config';
import { REDIS_CLIENT, RedisCacheService } from './redis-cache.service';

@Global()
@Module({
  providers: [
    {
      provide: REDIS_CLIENT,
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => {
        const config = createRedisConfig(configService);
        return new Redis(config);
      },
    },
    RedisCacheService,
  ],
  exports: [RedisCacheService],
})
export class CacheModule {}

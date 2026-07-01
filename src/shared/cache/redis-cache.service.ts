import { Inject, Injectable, OnModuleDestroy } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Redis from 'ioredis';

export const REDIS_CLIENT = Symbol('REDIS_CLIENT');

@Injectable()
export class RedisCacheService implements OnModuleDestroy {
  constructor(
    @Inject(REDIS_CLIENT) private readonly redisClient: Redis,
    private readonly configService: ConfigService,
  ) {}

  async get<T>(key: string): Promise<T | null> {
    const value = await this.redisClient.get(key);
    return value ? (JSON.parse(value) as T) : null;
  }

  async set<T>(key: string, value: T, ttlSeconds?: number): Promise<void> {
    const ttl =
      ttlSeconds ??
      Number(
        this.configService.getOrThrow<string>('VEHICLES_CACHE_TTL_SECONDS'),
      );

    await this.redisClient.set(key, JSON.stringify(value), 'EX', ttl);
  }

  async delete(key: string): Promise<void> {
    await this.redisClient.del(key);
  }

  async deleteByPattern(pattern: string): Promise<void> {
    const keys = await this.scanKeys(pattern);

    if (keys.length > 0) {
      await this.redisClient.del(keys);
    }
  }

  onModuleDestroy(): void {
    this.redisClient.disconnect();
  }

  private async scanKeys(pattern: string): Promise<string[]> {
    const stream = this.redisClient.scanStream({ match: pattern });
    const keys: string[] = [];

    return new Promise((resolve, reject) => {
      stream.on('data', (resultKeys: string[]) => {
        keys.push(...resultKeys);
      });
      stream.on('end', () => resolve(keys));
      stream.on('error', reject);
    });
  }
}

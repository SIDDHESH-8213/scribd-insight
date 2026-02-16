import Redis from 'ioredis';
import { config } from '../config/config';

/**
 * Redis Connection Options
 * We configure a retry strategy to ensure resilience if the Redis server blips.
 */
const redisOptions = {
  host: config.REDIS_HOST,
  port: config.REDIS_PORT,
  password: config.REDIS_PASSWORD,
  maxRetriesPerRequest: null, // Critical for BullMQ!
  retryStrategy(times: number) {
    const delay = Math.min(times * 50, 2000);
    return delay;
  },
};

// 1. Singleton Redis Client for Caching
export const redisClient = new Redis(redisOptions);

redisClient.on('connect', () => {
  console.log('✅ Redis Connected');
});

redisClient.on('error', (err) => {
  console.error('❌ Redis Connection Error:', err);
});

/**
 * Semantic Cache Helper
 * * Instead of raw Redis calls, we wrap this logic here.
 * We use a standard TTL (Time To Live) to expire old cache entries.
 */
const CACHE_TTL_SECONDS = 3600; // 1 Hour

export const cacheService = {
  async get(key: string): Promise<string | null> {
    return await redisClient.get(key);
  },

  async set(key: string, value: string): Promise<void> {
    // 'EX' sets an expiration time in seconds
    await redisClient.set(key, value, 'EX', CACHE_TTL_SECONDS);
  },
  
  async delete(key: string): Promise<void> {
    await redisClient.del(key);
  }
};

/**
 * BullMQ Connection
 * BullMQ needs a separate connection or at least a compatible config.
 * We export the options so BullMQ can create its own connections internally.
 */
export const queueConnectionOptions = {
    connection: redisOptions
};
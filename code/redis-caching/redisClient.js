// File: redisClient.js
// One shared connection to Redis for the whole application.
import { createClient } from 'redis';

export const redis = createClient({ url: process.env.REDIS_URL ?? 'redis://localhost:6379' });

redis.on('error', (err) => console.error('Redis error:', err.message));

await redis.connect();
console.log('Connected to Redis');

// File: cache.js
// The cache-aside pattern in one helper function:
//   1. look for the key in Redis
//   2. HIT  -> return the cached copy
//   3. MISS -> run the slow function, store its result with a TTL, return it
import { redis } from './redisClient.js';

const TTL = Number(process.env.CACHE_TTL_SECONDS ?? 60);
const PREFIX = 'portal:';

export async function getOrSetCache(key, loadFromDatabase) {
  const fullKey = PREFIX + key;
  const cached = await redis.get(fullKey);
  if (cached !== null) {
    await redis.incr(`${PREFIX}stats:hits`);
    return { data: JSON.parse(cached), source: 'HIT' };
  }
  const data = await loadFromDatabase();
  await redis.set(fullKey, JSON.stringify(data), { EX: TTL });   // EX = expire after TTL seconds
  await redis.incr(`${PREFIX}stats:misses`);
  return { data, source: 'MISS' };
}

// Removes every cached student list, e.g. after a new student is added
export async function clearStudentCache() {
  let removed = 0;
  for await (const keys of redis.scanIterator({ MATCH: `${PREFIX}students:*`, COUNT: 100 })) {
    if (keys.length > 0) removed += await redis.del(keys);
  }
  return removed;
}

export async function getStats() {
  const [hits, misses] = await redis.mGet([`${PREFIX}stats:hits`, `${PREFIX}stats:misses`]);
  return { hits: Number(hits ?? 0), misses: Number(misses ?? 0), ttlSeconds: TTL };
}

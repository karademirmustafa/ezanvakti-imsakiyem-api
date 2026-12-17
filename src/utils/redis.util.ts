import { redisClient } from "../config/redis.config";

const CACHE_TIMEOUT_MS = 100;
const RETRY_DELAY_MS = 1000;
let retryAt = 0;

// isReady does not detect an open but stalled socket. Limit waiting and avoid
// queueing more commands during a stall. Expiry in the cached payload also
// prevents late writes from extending the lifetime of a prayer response.
async function tryCache<T>(execute: () => Promise<T>): Promise<T | null> {
  if (!redisClient.isReady || Date.now() < retryAt) return null;
  let timer: NodeJS.Timeout;
  const deadline = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new Error("Redis timeout")), CACHE_TIMEOUT_MS);
  });
  try {
    return await Promise.race([execute(), deadline]);
  } catch (err) {
    if (Date.now() >= retryAt) console.error("Redis cache:", err.message);
    retryAt = Date.now() + RETRY_DELAY_MS;
    return null;
  } finally {
    clearTimeout(timer);
  }
}

export async function getFromCache(key: string): Promise<string | null> {
  return tryCache(() => redisClient.get(key));
}

export async function setToCache(
  key: string,
  value: string,
  ttlInSeconds: number = 3600
): Promise<void> {
  await tryCache(() => redisClient.setEx(key, ttlInSeconds, value));
}

export async function deleteFromCache(key: string): Promise<void> {
  await tryCache(() => redisClient.del(key));
}

import { redisClient } from "../connection.redis.js";

export const setValue = async ({
  key,
  value,
  ttl,
}: {
  key: string;
  value: unknown;
  ttl?: number;
}): Promise<void> => {
  const data = typeof value === "string" ? value : JSON.stringify(value);
  if (ttl) await redisClient.set(key, data, { EX: ttl });
  else await redisClient.set(key, data);
};

// بيرجع string، ولو القيمة JSON بيرجعها object
export const getValue = async <T = string>(key: string): Promise<T | null> => {
  const raw = await redisClient.get(key);
  if (raw === null) return null;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return raw as T;
  }
};

export const ttl = async (key: string): Promise<number> => redisClient.ttl(key);
export const exist = async (key: string): Promise<number> => redisClient.exists(key);
export const expire = async ({ key, ttl }: { key: string; ttl: number }) =>
  redisClient.expire(key, ttl);
export const deleteKey = async (key: string): Promise<number> => {
  if (!key?.length) return 0;
  return redisClient.del(key);
};
export const increment = async (key: string): Promise<number> => redisClient.incr(key);
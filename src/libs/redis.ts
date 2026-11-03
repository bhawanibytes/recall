import { env } from "@/configs/env";

/** Several apps share one Redis, so every key starts with the app's name. */
export const REDIS_PREFIX = "recall";

export const redisConnection = {
  url: env.REDIS_URL,
  // BullMQ workers need this to keep waiting when Redis is away for a moment
  maxRetriesPerRequest: null,
};

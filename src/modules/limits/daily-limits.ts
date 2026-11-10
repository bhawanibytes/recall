import { redis, REDIS_PREFIX } from "@/libs/redis";

/**
 * Keeps the app inside the free plans of the services it uses.
 * Gemini allows 500 requests a day for each model. A question needs two from
 * the chat model, and a video up to eleven from the video model.
 */
export const DAILY_LIMITS = {
  questions: { perPerson: 30, forEveryone: 240 },
  files: { perPerson: 10, forEveryone: 100 },
  videos: { perPerson: 3, forEveryone: 20 },
};

type LimitedThing = keyof typeof DAILY_LIMITS;

const ONE_DAY_IN_SECONDS = 24 * 60 * 60;

/** Counts one more use. Returns a message if a limit is reached. */
export async function countDailyUse(userId: string, thing: LimitedThing) {
  const { perPerson, forEveryone } = DAILY_LIMITS[thing];

  if ((await addOneToday(userId, thing)) > perPerson) {
    return `The limit is ${perPerson} ${thing} a day. Please come back tomorrow.`;
  }
  if ((await addOneToday("everyone", thing)) > forEveryone) {
    return "Recall is free and has reached its limit for today. Please come back tomorrow.";
  }
}

async function addOneToday(owner: string, thing: LimitedThing) {
  const today = new Date().toISOString().slice(0, 10);
  const key = `${REDIS_PREFIX}:${owner}:${thing}:${today}`;

  const count = await redis.incr(key);
  await redis.expire(key, ONE_DAY_IN_SECONDS);
  return count;
}

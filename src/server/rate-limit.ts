import "server-only";
import { randomUUID } from "node:crypto";
import { db } from "./db";

/** How many times one member can do each thing, and in how many seconds. One hour is the longest allowed: Better Auth clears older rows. */
const RULES = {
  save: { max: 60, seconds: 60 },
  newStory: { max: 20, seconds: 3600 },
  photo: { max: 40, seconds: 3600 },
  comment: { max: 6, seconds: 60 },
  like: { max: 60, seconds: 60 },
  profile: { max: 20, seconds: 3600 },
  view: { max: 1, seconds: 3600 },
};

export const TOO_FAST = "That was a lot in a short time. Wait a minute, then try again.";

/** Counts one try and says if it is allowed. One statement, so tries at the same moment cannot slip past. */
export async function allow(action: keyof typeof RULES, who: string): Promise<boolean> {
  const { max, seconds } = RULES[action];
  const now = Date.now();
  const cutoff = now - seconds * 1000;
  const [{ count }] = await db.$queryRaw<{ count: number }[]>`
    INSERT INTO "RateLimit" AS r (id, key, count, "lastRequest")
    VALUES (${randomUUID()}, ${`${action}:${who}`}, 1, ${now})
    ON CONFLICT (key) DO UPDATE SET
      count = CASE WHEN r."lastRequest" <= ${cutoff} THEN 1 ELSE r.count + 1 END,
      "lastRequest" = CASE WHEN r."lastRequest" <= ${cutoff} THEN ${now} ELSE r."lastRequest" END
    RETURNING count`;
  return count <= max;
}

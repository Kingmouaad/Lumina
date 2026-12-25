import "dotenv/config";
import { readFile } from "node:fs/promises";
import sharp from "sharp";
import { db } from "@/server/db";
import { photoStorage } from "@/server/storage";
import { coverKey } from "./cover-key";
import { STORIES } from "./seed-data";

// Gives the 12 example stories their newer covers in a database that was seeded with the first ones.
// Safe to run again. A story whose cover was changed by hand is left alone.
async function main() {
  console.log(`Photos go to ${process.env.PHOTOS_URL && process.env.PHOTOS_SECRET ? "R2" : "a folder on this computer"}.`);
  for (const { id, image, coverAlt, title } of STORIES) {
    const first = `${id}.webp`; // the name the first covers had
    const file = await readFile(new URL(`./seed-images/${image}`, import.meta.url));
    const key = coverKey(file);
    const post = await db.post.findUnique({ where: { id }, select: { coverKey: true, updatedAt: true } });
    if (post?.coverKey === first) {
      const { width, height } = await sharp(file).metadata();
      await photoStorage.save(key, file);
      await db.$transaction([
        // Naming the old cover again: if somebody changes it right now, everything here fails and nothing is lost.
        db.post.update({ where: { id, coverKey: first }, data: { coverKey: key, coverAlt, updatedAt: post.updatedAt } }),
        db.photo.update({ where: { key: first }, data: { key, width, height } }),
      ]);
    } else if (post?.coverKey !== key) {
      console.log(`Skipped: ${title}`);
      continue;
    }
    await photoStorage.remove(first); // also finishes a run that stopped halfway
    console.log(`New cover: ${title}`);
  }
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());

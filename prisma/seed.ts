import "dotenv/config";
import { readFile } from "node:fs/promises";
import sharp from "sharp";
import { db } from "@/server/db";
import { photoStorage } from "@/server/storage";
import { STORIES, WRITERS } from "./seed-data";

// Safe to run again, and on the live database: it adds what is missing and never deletes or changes anything.
async function main() {
  // These writers have no password, so nobody can sign in as them.
  await db.user.createMany({
    data: WRITERS.map((writer) => ({ ...writer, email: `${writer.id}@writers.lumina.example` })),
    skipDuplicates: true,
  });
  for (const { writer, image, publishedAt, ...story } of STORIES) {
    const key = `${story.id}.webp`;
    const file = await readFile(new URL(`./seed-images/${image}`, import.meta.url));
    if (!(await photoStorage.read(key))) await photoStorage.save(key, file);
    if (await db.post.findUnique({ where: { id: story.id }, select: { id: true } })) continue;
    const { width, height } = await sharp(file).metadata();
    const date = new Date(publishedAt);
    await db.post.create({
      data: {
        ...story,
        authorId: writer,
        coverKey: key,
        publishedAt: date,
        createdAt: date,
        photos: { create: { key, ownerId: writer, width, height } },
      },
    });
  }
  console.log(`${await db.post.count()} stories, ${await db.user.count()} people.`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());

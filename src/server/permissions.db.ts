// Run with: npm run test:db. It needs a database, so `npm test` leaves it out.
// It makes two members, checks what one can do to the other, and deletes both.
import "dotenv/config";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { after, before, test } from "node:test";
import sharp from "sharp";
import type { StoryInput } from "@/lib/schemas";
import { addComment, deleteComment, likeComment, listComments } from "./comments";
import { db } from "./db";
import { PhotoError, readPhoto, removeAllPhotosOf, saveStoryPhoto } from "./photos";
import { deleteStory, getOwnStory, getStory, listStories, saveStory, StoryError, unpublishStory } from "./posts";
import { allow } from "./rate-limit";

const amina = `test-${randomUUID()}`;
const omar = `test-${randomUUID()}`;
const word = `zz${randomUUID().slice(0, 8)}`;
const story: StoryInput = { title: `${word} 100%`, body: "Words.", topic: "food", coverKey: null, coverAlt: "", coverCaption: "" };
const photo = async () =>
  new File([new Uint8Array(await sharp({ create: { width: 40, height: 30, channels: 3, background: "red" } }).withExif({ IFD0: { Copyright: "secret-place" } }).jpeg().toBuffer())], "a.jpg");

before(async () => {
  await db.user.createMany({ data: [amina, omar].map((id) => ({ id, name: id, email: `${id}@example.test` })) });
});
after(async () => {
  await removeAllPhotosOf(amina);
  await db.user.deleteMany({ where: { id: { in: [amina, omar] } } });
  await db.rateLimit.deleteMany({ where: { key: { contains: amina } } });
  await db.$disconnect();
});

test("only the writer sees a draft", async () => {
  const id = await saveStory(amina, null, story, false);
  assert.ok(await getStory(id, amina));
  assert.equal(await getStory(id, omar), null);
  assert.equal(await getStory(id, undefined), null);
  assert.equal(await getOwnStory(omar, id), null);
  assert.equal((await listStories({ q: word })).total, 0);
  assert.equal((await listStories({ authorId: amina })).total, 0);
  assert.equal(await addComment(omar, { postId: id, body: "hi" }), false);
});

test("nobody else can change, unpublish or delete a story", async () => {
  const id = await saveStory(amina, null, story, true);
  await assert.rejects(saveStory(omar, id, { ...story, title: "Mine now" }, true), StoryError);
  assert.equal(await unpublishStory(omar, id), false);
  assert.equal(await deleteStory(omar, id), false);
  const after = await getStory(id, undefined);
  assert.equal(after?.title, story.title);
  assert.ok(after?.publishedAt);
  assert.equal(await deleteStory(amina, id), true);
});

test("an autosave cannot change a published story", async () => {
  const id = await saveStory(amina, null, story, true);
  await assert.rejects(saveStory(amina, id, { ...story, body: "half a sen" }, false), StoryError);
  assert.equal((await getStory(id, amina))?.body, story.body);
});

test("nobody else can delete a comment", async () => {
  const id = await saveStory(amina, null, story, true);
  assert.equal(await addComment(omar, { postId: id, body: "Lovely" }), true);
  const [comment] = await listComments(id, amina);
  assert.equal(await deleteComment(amina, comment.id), false);
  await likeComment(amina, comment.id, true);
  await likeComment(amina, comment.id, true);
  assert.deepEqual((await listComments(id, amina)).map(({ likes, liked }) => ({ likes, liked })), [{ likes: 1, liked: true }]);
  assert.equal(await deleteComment(omar, comment.id), true);
});

test("a story cannot use another writer's photo, and deleting it removes its own", async () => {
  const { key } = await saveStoryPhoto(amina, await photo());
  await assert.rejects(saveStory(omar, null, { ...story, coverKey: key }, false), StoryError);
  assert.equal(await db.post.count({ where: { authorId: omar } }), 0, "the refused story must not stay behind");

  const id = await saveStory(amina, null, { ...story, coverKey: key }, true);
  await assert.rejects(saveStory(amina, null, { ...story, body: `Hi\n\n![](${key})` }, false), StoryError);
  assert.ok(await readPhoto(key));
  await deleteStory(amina, id);
  assert.equal(await readPhoto(key), null);
});

test("a photo that is taken out goes away on publish, not on autosave", async () => {
  const { key } = await saveStoryPhoto(amina, await photo());
  const id = await saveStory(amina, null, { ...story, coverKey: key }, false);
  await saveStory(amina, id, story, false);
  assert.ok(await readPhoto(key));
  await saveStory(amina, id, story, true);
  assert.equal(await readPhoto(key), null);
});

test("uploads must be real photos and lose their hidden details", async () => {
  const bad = (content: string, name: string) => assert.rejects(saveStoryPhoto(amina, new File([content], name)), PhotoError);
  await bad("<svg xmlns='http://www.w3.org/2000/svg'><script/></svg>", "a.jpg");
  await bad("\xff\xd8\xff not a picture", "a.jpg");
  await assert.rejects(saveStoryPhoto(amina, new File([new Uint8Array(1024 * 1024 + 1)], "big.jpg")), PhotoError);
  const { key } = await saveStoryPhoto(amina, await photo());
  const saved = Buffer.from((await readPhoto(key))!);
  const { format, exif } = await sharp(saved).metadata();
  assert.equal(format, "webp");
  assert.equal(exif, undefined);
  assert.equal(await readPhoto("../../.env"), null);
});

test("search treats % and _ as ordinary characters", async () => {
  const id = await saveStory(amina, null, story, true);
  assert.ok((await listStories({ q: `${word} 100%` })).total >= 1);
  assert.equal((await listStories({ q: `${word}%100` })).total, 0);
  assert.equal((await listStories({ q: `${word}_100` })).total, 0);
  await deleteStory(amina, id);
});

test("writes are limited, also when they arrive together", async () => {
  const tries = await Promise.all(Array.from({ length: 10 }, () => allow("comment", amina)));
  assert.equal(tries.filter(Boolean).length, 6);
});

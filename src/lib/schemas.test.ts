import assert from "node:assert/strict";
import { test } from "node:test";
import { MAX_BODY, MAX_COMMENT, MAX_PHOTOS, MAX_TITLE } from "./limits.ts";
import { commentSchema, draftSchema, idSchema, nameSchema, publishSchema } from "./schemas.ts";

const KEY = "0193f0aa-0000-7000-8000-000000000001.webp";
const story = { title: "Rechta", body: "Noodles.", topic: "food", coverKey: null, coverAlt: "", coverCaption: "" };
const draftOk = (change: object) => draftSchema.safeParse({ ...story, ...change }).success;
const publishOk = (change: object) => publishSchema.safeParse({ ...story, ...change }).success;

test("a draft can be empty, a published story cannot", () => {
  assert.equal(draftOk({ title: "", body: "" }), true);
  assert.equal(publishOk({}), true);
  assert.equal(publishOk({ title: "  " }), false);
  assert.equal(publishOk({ body: " \n " }), false);
  assert.equal(publishOk({ body: `![only a photo](${KEY})` }), false);
});

test("limits hold", () => {
  assert.equal(draftOk({ title: "x".repeat(MAX_TITLE + 1) }), false);
  assert.equal(draftOk({ body: "x".repeat(MAX_BODY + 1) }), false);
  assert.equal(draftOk({ body: `![](${KEY})\n`.repeat(MAX_PHOTOS + 1) }), false);
  assert.equal(nameSchema.safeParse("  ").success, false);
});

test("unknown topics and made-up cover files are refused", () => {
  assert.equal(draftOk({ topic: "news" }), false);
  assert.equal(draftOk({ coverKey: "../../.env" }), false);
  assert.equal(draftOk({ coverKey: "https://example.com/a.webp" }), false);
  assert.equal(draftOk({ coverKey: KEY }), true);
});

test("fields that are not part of the form are dropped", () => {
  const parsed = draftSchema.parse({ ...story, authorId: "someone", views: 9999, publishedAt: "2026-01-01" });
  assert.deepEqual(Object.keys(parsed).sort(), Object.keys(story).sort());
});

test("comments need text and a real story id", () => {
  const postId = "0193f0aa-0000-7000-8000-000000000001";
  assert.equal(commentSchema.safeParse({ postId, body: "Nice" }).success, true);
  assert.equal(commentSchema.safeParse({ postId, body: " " }).success, false);
  assert.equal(commentSchema.safeParse({ postId, body: "x".repeat(MAX_COMMENT + 1) }).success, false);
  assert.equal(commentSchema.safeParse({ postId: "1 OR 1=1", body: "Nice" }).success, false);
});

test("the ids of the first stories still work", () => {
  assert.equal(idSchema.safeParse("b1111111-1111-1111-1111-111111111111").success, true);
  assert.equal(idSchema.safeParse("b1111111").success, false);
});

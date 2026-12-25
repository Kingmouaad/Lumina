import assert from "node:assert/strict";
import { test } from "node:test";
import { parseBlocks, parseInline, photoKeysIn, photoLine, plainText } from "./markup.ts";

const KEY = "0193f0aa-0000-7000-8000-000000000001.webp";

test("a story becomes blocks", () => {
  const story = `First line\nsame paragraph\n\n## Heading\n> Quoted\n> — Amina\n\n- one\n- two\n\n1. first\n\n![A plate](${KEY} "Friday lunch")`;
  assert.deepEqual(parseBlocks(story), [
    { type: "p", text: "First line\nsame paragraph" },
    { type: "h2", text: "Heading" },
    { type: "quote", text: "Quoted", by: "Amina" },
    { type: "list", ordered: false, items: ["one", "two"] },
    { type: "list", ordered: true, items: ["first"] },
    { type: "photo", key: KEY, alt: "A plate", caption: "Friday lunch" },
  ]);
});

test("only web links become links", () => {
  assert.deepEqual(parseInline("[ok](https://example.com)"), [{ type: "link", href: "https://example.com", text: "ok" }]);
  for (const bad of ["[x](javascript:alert(1))", "[x](data:text/html,hi)", "[x](/sign-out)"]) {
    assert.deepEqual(parseInline(bad), [{ type: "text", text: bad }]);
  }
});

test("photos can only come from our own storage", () => {
  for (const bad of ["![x](https://example.com/a.webp)", "![x](../../.env)", "![x](a.webp)"]) {
    assert.deepEqual(photoKeysIn(bad), []);
  }
});

test("HTML stays text", () => {
  const html = "<script>alert(1)</script>";
  assert.deepEqual(parseBlocks(html), [{ type: "p", text: html }]);
  assert.deepEqual(parseInline(html), [{ type: "text", text: html }]);
});

test("a photo line survives awkward descriptions", () => {
  const line = photoLine(KEY, "a [plate]\nof food", 'the "best"');
  assert.deepEqual(parseBlocks(line), [{ type: "photo", key: KEY, alt: "a  plate  of food", caption: "the 'best'" }]);
});

test("plain text drops the marks", () => {
  assert.equal(plainText(`## Hi\n\n**Bold** and *it*\n\n![x](${KEY})\n\n- a\n- b`), "Hi Bold and it a b");
});

test("a hostile text stays quick to read", () => {
  const start = performance.now();
  for (const text of ["**a ".repeat(10_000), "[".repeat(40_000), "*a".repeat(20_000)]) parseInline(text);
  assert.ok(performance.now() - start < 2000);
});

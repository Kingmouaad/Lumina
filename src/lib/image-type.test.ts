import assert from "node:assert/strict";
import { test } from "node:test";
import { isAllowedPhoto } from "./image-type.ts";

const bytes = (text: string) => new TextEncoder().encode(text);

test("only JPEG, PNG and WebP content passes", () => {
  assert.equal(isAllowedPhoto(new Uint8Array([0xff, 0xd8, 0xff, 0xe0])), true);
  assert.equal(isAllowedPhoto(new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])), true);
  assert.equal(isAllowedPhoto(bytes("RIFF....WEBPVP8 ")), true);
  assert.equal(isAllowedPhoto(bytes("RIFF....WAVEfmt ")), false);
  assert.equal(isAllowedPhoto(bytes('<svg xmlns="http://www.w3.org/2000/svg">')), false);
  assert.equal(isAllowedPhoto(bytes("GIF89a")), false);
  assert.equal(isAllowedPhoto(new Uint8Array()), false);
});

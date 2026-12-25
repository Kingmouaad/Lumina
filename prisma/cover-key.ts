import { createHash } from "node:crypto";

/** A name made from the content: a new picture gets a new name, so no cache keeps showing the old one. */
export const coverKey = (file: Uint8Array) =>
  `${createHash("sha256").update(file).digest("hex").replace(/^(.{8})(.{4})(.{4})(.{4})(.{12}).*/, "$1-$2-$3-$4-$5")}.webp`;

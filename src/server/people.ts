import "server-only";
import { randomUUID } from "node:crypto";
import { db } from "./db";
import { preparePhoto, removeFiles } from "./photos";
import { photoStorage } from "./storage";

export const getWriter = (id: string) =>
  db.user.findUnique({ where: { id }, select: { id: true, name: true, image: true, bio: true } });

export const updateProfile = (id: string, profile: { name: string; bio: string }) =>
  db.user.update({ where: { id }, data: profile, select: { id: true } });

/** Replaces the profile photo, or takes it away when there is no file. */
export async function setPortrait(id: string, file: File | null) {
  let image: string | null = null;
  if (file) {
    const { data } = await preparePhoto(file, 480);
    image = `${randomUUID()}.webp`;
    await photoStorage.save(image, data);
  }
  const old = await db.user.findUniqueOrThrow({ where: { id }, select: { image: true } });
  await db.user.update({ where: { id }, data: { image }, select: { id: true } });
  if (old.image) await removeFiles([old.image]);
}

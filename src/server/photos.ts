import "server-only";
import { randomUUID } from "node:crypto";
import sharp from "sharp";
import { isAllowedPhoto } from "@/lib/image-type";
import { MAX_PHOTO_BYTES } from "@/lib/limits";
import { PHOTO_KEY } from "@/lib/markup";
import { db } from "./db";
import { photoStorage, type PhotoStorage } from "./storage";

/** A problem with the file itself, with a message that is safe to show. */
export class PhotoError extends Error {}

export async function preparePhoto(file: File, side = 1600) {
  if (file.size > MAX_PHOTO_BYTES) {
    throw new PhotoError(`A photo can be up to ${MAX_PHOTO_BYTES / 1024 / 1024} MB`);
  }
  const bytes = new Uint8Array(await file.arrayBuffer());
  if (!isAllowedPhoto(bytes)) throw new PhotoError("Photos must be JPEG, PNG or WebP");
  try {
    // Re-encoding proves the file is a real picture and drops its metadata,
    // which on a phone photo often includes where it was taken.
    return await sharp(bytes, { limitInputPixels: 50_000_000 })
      .rotate()
      .resize(side, side, { fit: "inside", withoutEnlargement: true })
      .webp({ quality: 82 })
      .toBuffer({ resolveWithObject: true });
  } catch {
    throw new PhotoError("That photo could not be read");
  }
}

/** Saves a photo for a story that is being written. */
export async function saveStoryPhoto(ownerId: string, file: File) {
  const { data, info } = await preparePhoto(file);
  const key = `${randomUUID()}.webp`;
  await photoStorage.save(key, data);
  await db.photo.create({ data: { key, ownerId, width: info.width, height: info.height } });
  return { key, width: info.width, height: info.height };
}

/** Best effort: a file that stays behind is untidy, but must not fail the user's action. */
export async function removeFiles(keys: string[], storage: PhotoStorage = photoStorage) {
  const results = await Promise.allSettled(keys.map((key) => storage.remove(key)));
  for (const result of results) {
    if (result.status === "rejected") console.error("Could not remove a photo", result.reason);
  }
}

/** Every file of a member who is about to be deleted. The rows go with the member. */
export async function removeAllPhotosOf(userId: string) {
  const user = await db.user.findUnique({
    where: { id: userId },
    select: { image: true, photos: { select: { key: true } } },
  });
  if (user) await removeFiles([...user.photos.map((photo) => photo.key), ...(user.image ? [user.image] : [])]);
}

/** The key comes from a URL. Only names we could have made are allowed near the disk. */
export async function readPhoto(key: string, storage: PhotoStorage = photoStorage) {
  return PHOTO_KEY.test(key) ? storage.read(key) : null;
}

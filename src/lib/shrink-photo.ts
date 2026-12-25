import { MAX_PHOTO_BYTES, MAX_PICKED_BYTES } from "./limits";

const LONGEST_SIDE = 1600; // the size the server keeps

/** Makes a photo small enough to send. The host refuses requests over 4.5 MB. Runs in the browser. */
async function shrinkPhoto(file: File): Promise<Blob> {
  const picture = await createImageBitmap(file);
  const scale = Math.min(1, LONGEST_SIDE / Math.max(picture.width, picture.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(picture.width * scale));
  canvas.height = Math.max(1, Math.round(picture.height * scale));
  const context = canvas.getContext("2d")!;
  context.fillStyle = "#fff"; // JPEG has no transparency
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(picture, 0, 0, canvas.width, canvas.height);
  picture.close();
  // JPEG, because Safari cannot write WebP. The server turns it into WebP.
  for (const quality of [0.9, 0.75, 0.5, 0.3]) {
    const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, "image/jpeg", quality));
    if (blob && blob.size <= MAX_PHOTO_BYTES) return blob;
  }
  throw new Error("Could not make the photo small enough");
}

/** The picked file, checked and shrunk, as the form our upload actions read. Its errors are safe to show. */
export async function photoForm(file: File): Promise<FormData> {
  if (file.size > MAX_PICKED_BYTES) throw new Error("That photo is too big. Choose one under 20 MB.");
  const form = new FormData();
  const photo = await shrinkPhoto(file).catch(() => {
    throw new Error("That photo could not be read. Use a JPEG, PNG or WebP.");
  });
  form.set("photo", photo, "photo.jpg");
  return form;
}

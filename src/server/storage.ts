import "server-only";
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";

/** What the app needs from a place that keeps photos. Nothing here mentions a disk. */
export interface PhotoStorage {
  save(key: string, bytes: Uint8Array): Promise<void>;
  /** null when there is no such photo */
  read(key: string): Promise<Uint8Array<ArrayBuffer> | null>;
  remove(key: string): Promise<void>;
}

function diskStorage(folder: string): PhotoStorage {
  const pathOf = (key: string) => path.join(/* turbopackIgnore: true */ folder, key);
  return {
    async save(key, bytes) {
      await mkdir(folder, { recursive: true });
      await writeFile(pathOf(key), bytes);
    },
    async read(key) {
      try {
        return new Uint8Array(await readFile(pathOf(key)));
      } catch (error) {
        if ((error as NodeJS.ErrnoException).code === "ENOENT") return null;
        throw error;
      }
    },
    async remove(key) {
      await rm(pathOf(key), { force: true });
    },
  };
}

/** Cloudflare R2, through the small worker in photos-worker/. */
function remoteStorage(address: string, secret: string): PhotoStorage {
  async function call(method: string, key: string, body?: Uint8Array) {
    const response = await fetch(new URL(key, address), {
      method,
      body: body && new Uint8Array(body),
      headers: { Authorization: `Bearer ${secret}` },
      cache: "no-store",
      signal: AbortSignal.timeout(15_000),
    });
    if (!response.ok && response.status !== 404) throw new Error(`Photo storage: ${method} gave ${response.status}`);
    return response;
  }
  return {
    async save(key, bytes) {
      if (!(await call("PUT", key, bytes)).ok) throw new Error("Photo storage was not found");
    },
    async read(key) {
      const response = await call("GET", key);
      return response.ok ? new Uint8Array(await response.arrayBuffer()) : null;
    },
    async remove(key) {
      await call("DELETE", key);
    },
  };
}

const { PHOTOS_URL, PHOTOS_SECRET, UPLOAD_DIR } = process.env;

// R2 when it is set up, a local folder otherwise.
export const photoStorage: PhotoStorage =
  PHOTOS_URL && PHOTOS_SECRET ? remoteStorage(PHOTOS_URL, PHOTOS_SECRET) : diskStorage(UPLOAD_DIR ?? "./uploads");

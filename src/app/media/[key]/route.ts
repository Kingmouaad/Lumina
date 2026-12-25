import { readPhoto } from "@/server/photos";

/** Open to everyone, like the stories. The photo of a draft is protected by its random name. */
export async function GET(_request: Request, { params }: RouteContext<"/media/[key]">) {
  const photo = await readPhoto((await params).key);
  if (!photo) return new Response("Not found", { status: 404 });
  return new Response(photo, {
    headers: {
      "Content-Type": "image/webp",
      // A key never gets new content. Shared caches keep it for a day only, so a deleted photo goes away.
      "Cache-Control": "public, max-age=31536000, s-maxage=86400, immutable",
    },
  });
}

// The only door to the private photo bucket. Lumina calls it with a shared secret; browsers never do.
const digest = (text) => crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));

const worker = {
  async fetch(request, env) {
    if (!env.PHOTOS_SECRET) return new Response("Not configured", { status: 503 });
    const [given, expected] = await Promise.all([
      digest(request.headers.get("Authorization") ?? ""),
      digest(`Bearer ${env.PHOTOS_SECRET}`),
    ]);
    if (!crypto.subtle.timingSafeEqual(given, expected)) return new Response("Forbidden", { status: 403 });

    const key = new URL(request.url).pathname.slice(1);
    if (!/^[0-9a-f-]{36}\.webp$/.test(key)) return new Response("Bad key", { status: 400 });

    switch (request.method) {
      case "GET": {
        const photo = await env.PHOTOS.get(key);
        return photo ? new Response(photo.body) : new Response("Not found", { status: 404 });
      }
      case "PUT":
        await env.PHOTOS.put(key, request.body, { httpMetadata: { contentType: "image/webp" } });
        return new Response(null, { status: 204 });
      case "DELETE":
        await env.PHOTOS.delete(key);
        return new Response(null, { status: 204 });
      default:
        return new Response("Method not allowed", { status: 405 });
    }
  },
};

export default worker;

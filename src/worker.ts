export interface Env {
  ASSETS: {
    fetch: (request: Request) => Promise<Response>;
  };
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    // 1. Permanent 301 redirect from www.masalamood.com to canonical apex domain
    if (url.hostname === "www.masalamood.com") {
      url.hostname = "masalamood.com";
      return Response.redirect(url.toString(), 301);
    }

    // 2. Edge geolocation endpoint for LocalStoreFinder.astro
    if (url.pathname === "/api/geo") {
      const cf = (request as Request & { cf?: Record<string, unknown> }).cf || {};
      const payload = {
        country: typeof cf.country === "string" ? cf.country : "US",
        region: typeof cf.region === "string" ? cf.region : "",
        city: typeof cf.city === "string" ? cf.city : "",
        continent: typeof cf.continent === "string" ? cf.continent : "NA"
      };
      return new Response(JSON.stringify(payload), {
        status: 200,
        headers: {
          "Content-Type": "application/json; charset=utf-8",
          "Cache-Control": "public, max-age=3600"
        }
      });
    }

    // 3. Shared Edge Visitor Counter (/api/visits) backed by Cloudflare Cache API
    if (url.pathname === "/api/visits") {
      const cache = (caches as unknown as { default: Cache }).default;
      const cacheKey = new Request("https://masalamood.com/__internal/visitor-counter");
      let count = 0;
      const cached = await cache.match(cacheKey);
      if (cached) {
        try {
          const data = (await cached.json()) as { count?: number };
          count = typeof data.count === "number" ? data.count : 0;
        } catch {}
      }
      if (request.method === "POST") {
        count += 1;
        await cache.put(
          cacheKey,
          new Response(JSON.stringify({ count }), {
            headers: {
              "Content-Type": "application/json",
              "Cache-Control": "public, max-age=31536000"
            }
          })
        );
      }
      return new Response(JSON.stringify({ count }), {
        status: 200,
        headers: {
          "Content-Type": "application/json; charset=utf-8",
          "Cache-Control": "no-store"
        }
      });
    }

    // 4. Serve static Astro assets with hardened security headers
    const assetResponse = await env.ASSETS.fetch(request);
    const headers = new Headers(assetResponse.headers);
    headers.set("X-Content-Type-Options", "nosniff");
    headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
    headers.set("X-Frame-Options", "SAMEORIGIN");

    return new Response(assetResponse.body, {
      status: assetResponse.status,
      statusText: assetResponse.statusText,
      headers
    });
  }
};

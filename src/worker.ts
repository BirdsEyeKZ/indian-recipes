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

    // 2. Edge geolocation endpoint for LocalStoreFinder.astro on Cloudflare Workers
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

    // 3. Serve static Astro assets with hardened security headers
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

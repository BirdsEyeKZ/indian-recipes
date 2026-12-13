export interface KVNamespace {
  get(key: string, type: "json"): Promise<unknown>;
  put(key: string, value: string): Promise<void>;
}

export interface Env {
  ASSETS: {
    fetch: (request: Request) => Promise<Response>;
  };
  MASALAMOOD_KV?: KVNamespace;
}

interface ReviewComment {
  id: string;
  stars: number;
  author: string;
  text: string;
  date: string;
}

interface RecipeReviewEntry {
  ratings: number[];
  comments: ReviewComment[];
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

    // 3. Global Persistent Visitor Counter (/api/visits) via Cloudflare KV
    if (url.pathname === "/api/visits") {
      let count = 0;
      if (env.MASALAMOOD_KV) {
        const stored = await env.MASALAMOOD_KV.get("stats:visits", "json");
        count = typeof stored === "number" ? stored : 0;
        if (request.method === "POST") {
          count += 1;
          await env.MASALAMOOD_KV.put("stats:visits", JSON.stringify(count));
        }
      }
      return new Response(JSON.stringify({ count }), {
        status: 200,
        headers: {
          "Content-Type": "application/json; charset=utf-8",
          "Cache-Control": "no-store"
        }
      });
    }

    // 4. Global Persistent Recipe Ratings & Comments (/api/reviews)
    if (url.pathname === "/api/reviews" && env.MASALAMOOD_KV) {
      const slug = (url.searchParams.get("slug") || "").toLowerCase().replace(/[^a-z0-9-]/g, "");

      if (request.method === "GET") {
        if (slug) {
          const entry = ((await env.MASALAMOOD_KV.get(`reviews:${slug}`, "json")) as RecipeReviewEntry) || {
            ratings: [],
            comments: []
          };
          return new Response(JSON.stringify(entry), {
            headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" }
          });
        }
        const index =
          ((await env.MASALAMOOD_KV.get("reviews:index", "json")) as Record<string, { avg: string; count: number }>) || {};
        return new Response(JSON.stringify(index), {
          headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" }
        });
      }

      if (request.method === "POST" && slug) {
        const body = (await request.json()) as { stars?: number; author?: string; text?: string };
        const entry = ((await env.MASALAMOOD_KV.get(`reviews:${slug}`, "json")) as RecipeReviewEntry) || {
          ratings: [],
          comments: []
        };
        const stars = typeof body.stars === "number" && body.stars >= 1 && body.stars <= 5 ? Math.round(body.stars) : 0;
        if (stars > 0) entry.ratings.push(stars);
        if (body.text && body.text.trim()) {
          entry.comments.unshift({
            id: "rev_" + Date.now(),
            stars,
            author: (body.author || "").trim().slice(0, 60) || "Home Cook",
            text: body.text.trim().slice(0, 1000),
            date: new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })
          });
        }
        await env.MASALAMOOD_KV.put(`reviews:${slug}`, JSON.stringify(entry));

        const index =
          ((await env.MASALAMOOD_KV.get("reviews:index", "json")) as Record<string, { avg: string; count: number }>) || {};
        if (entry.ratings.length > 0) {
          const sum = entry.ratings.reduce((a, b) => a + b, 0);
          index[slug] = { avg: (sum / entry.ratings.length).toFixed(1), count: entry.ratings.length };
          await env.MASALAMOOD_KV.put("reviews:index", JSON.stringify(index));
        }

        return new Response(JSON.stringify(entry), {
          headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" }
        });
      }

      if (request.method === "DELETE" && slug) {
        const id = url.searchParams.get("id") || "";
        const entry = ((await env.MASALAMOOD_KV.get(`reviews:${slug}`, "json")) as RecipeReviewEntry) || {
          ratings: [],
          comments: []
        };
        const removed = entry.comments.find((c) => c.id === id);
        entry.comments = entry.comments.filter((c) => c.id !== id);
        if (removed && removed.stars > 0 && entry.ratings.length > 0) {
          const idx = entry.ratings.indexOf(removed.stars);
          if (idx !== -1) entry.ratings.splice(idx, 1);
        }
        await env.MASALAMOOD_KV.put(`reviews:${slug}`, JSON.stringify(entry));

        const index =
          ((await env.MASALAMOOD_KV.get("reviews:index", "json")) as Record<string, { avg: string; count: number }>) || {};
        if (entry.ratings.length > 0) {
          const sum = entry.ratings.reduce((a, b) => a + b, 0);
          index[slug] = { avg: (sum / entry.ratings.length).toFixed(1), count: entry.ratings.length };
        } else {
          delete index[slug];
        }
        await env.MASALAMOOD_KV.put("reviews:index", JSON.stringify(index));

        return new Response(JSON.stringify(entry), {
          headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" }
        });
      }
    }

    // 5. Serve static Astro assets with hardened security headers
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

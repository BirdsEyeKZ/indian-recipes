import type { APIRoute } from "astro";
import { getCollection } from "astro:content";

export const GET: APIRoute = async ({ site }) => {
  const origin = site ? site.origin : "https://indian-recipes.kratos36zeus.workers.dev";
  const recipes = await getCollection("recipes");
  const staticPaths = ["/", "/pantry-101", "/cheat-sheet", "/about", "/privacy-policy"];

  const urls = [
    ...staticPaths.map((p) => `${origin}${p}`),
    ...recipes.map((r) => `${origin}/recipes/${r.id}`),
  ];

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((loc) => `  <url><loc>${loc}</loc></url>`).join("\n")}
</urlset>`;

  return new Response(xml, {
    headers: { "Content-Type": "application/xml" },
  });
};

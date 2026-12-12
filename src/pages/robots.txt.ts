import type { APIRoute } from "astro";

export const GET: APIRoute = ({ site }) => {
  const origin = site ? site.origin : "https://indian-recipes.kratos36zeus.workers.dev";
  const body = [
    "User-agent: *",
    "Allow: /",
    "Disallow: /api/",
    "",
    `Sitemap: ${origin}/sitemap.xml`,
    "",
  ].join("\n");

  return new Response(body, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
};

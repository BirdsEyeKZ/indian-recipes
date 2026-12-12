interface Env {
  ASSETS: { fetch: (request: Request) => Promise<Response> };
}

interface CfRequest extends Request {
  cf?: {
    country?: string;
    city?: string;
  };
}

export default {
  async fetch(request: CfRequest, env: Env): Promise<Response> {
    const url = new URL(request.url);

    if (url.pathname === "/api/geo") {
      const country = request.cf?.country || "US";
      const city = request.cf?.city || "";

      return new Response(JSON.stringify({ country, city }), {
        headers: {
          "Content-Type": "application/json",
          "Cache-Control": "no-store",
        },
      });
    }

    return env.ASSETS.fetch(request);
  },
};

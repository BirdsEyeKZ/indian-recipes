interface Env {
  ASSETS: { fetch: (request: Request) => Promise<Response> };
  BUTTONDOWN_API_KEY?: string;
}

interface CfRequest extends Request {
  cf?: {
    country?: string;
    city?: string;
  };
}

export default {
  async fetch(request: CfRequest, env: Env): Promise<Response> {
    const reqUrl = new URL(request.url);
    if (reqUrl.hostname === "www.masalamood.com") {
      reqUrl.hostname = "masalamood.com";
      return Response.redirect(reqUrl.toString(), 301);
    }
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

    if (url.pathname === "/api/subscribe" && request.method === "POST") {
      const formData = await request.formData();
      const email = String(formData.get("email") || "").trim();

      if (!email || !email.includes("@")) {
        return new Response("Please enter a valid email address.", { status: 400 });
      }

      if (env.BUTTONDOWN_API_KEY) {
        await fetch("https://api.buttondown.com/v1/subscribers", {
          method: "POST",
          headers: {
            Authorization: `Token ${env.BUTTONDOWN_API_KEY}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ email_address: email }),
        }).catch(() => {});
      }

      return Response.redirect(`${url.origin}/cheat-sheet?subscribed=1`, 303);
    }

    return env.ASSETS.fetch(request);
  },
};

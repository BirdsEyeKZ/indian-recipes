interface CfRequest extends Request {
  cf?: { country?: string; city?: string };
}

export const onRequestGet = async ({ request }: { request: CfRequest }) => {
  const country = request.cf?.country || "US";
  const city = request.cf?.city || "";

  return new Response(JSON.stringify({ country, city }), {
    headers: {
      "Content-Type": "application/json",
      "Cache-Control": "no-store",
    },
  });
};

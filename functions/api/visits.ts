interface Env {
  MASALAMOOD_KV?: KVNamespace;
  [key: string]: unknown;
}

export const onRequest: PagesFunction<Env> = async (context) => {
  const kv = (context.env.MASALAMOOD_KV || Object.values(context.env).find((v: any) => v && typeof v.get === "function" && typeof v.put === "function")) as KVNamespace | undefined;
  const headers = {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store, no-cache, must-revalidate"
  };

  if (!kv) {
    return new Response(JSON.stringify({ count: 1, fallback: true }), { status: 200, headers });
  }

  const raw = await kv.get("visits");
  let count = Number.parseInt(raw || "0", 10);
  if (!Number.isFinite(count) || count < 0) count = 0;

  if (context.request.method === "POST") {
    count += 1;
    await kv.put("visits", String(count));
  } else if (count === 0) {
    count = 1;
  }

  return new Response(JSON.stringify({ count }), { status: 200, headers });
};

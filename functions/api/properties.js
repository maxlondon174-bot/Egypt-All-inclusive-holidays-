const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, x-api-key"
};

export async function onRequestOptions() {
  return new Response(null, { headers: CORS_HEADERS });
}

export async function onRequestGet({ env }) {
  const { results } = await env.DB.prepare(
    "SELECT * FROM properties ORDER BY id DESC"
  ).all();

  return Response.json({ count: results.length, properties: results }, { headers: CORS_HEADERS });
}

export async function onRequestPost({ request, env }) {
  const apiKey = request.headers.get("x-api-key");
  if (!apiKey || apiKey !== env.ADMIN_API_KEY) {
    return Response.json({ error: "Unauthorized: invalid API key" }, { status: 401, headers: CORS_HEADERS });
  }

  const body = await request.json();
  const { title, location, price_per_night, image_url, description } = body;

  if (!title || !location || !price_per_night) {
    return Response.json({ error: "title, location, and price_per_night are required" }, { status: 400, headers: CORS_HEADERS });
  }

  const result = await env.DB.prepare(
    "INSERT INTO properties (title, location, price_per_night, image_url, description) VALUES (?, ?, ?, ?, ?)"
  ).bind(title, location, Number(price_per_night), image_url || "", description || "").run();

  return Response.json({ success: true, id: result.meta.last_row_id }, { status: 201, headers: CORS_HEADERS });
}

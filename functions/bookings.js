const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type"
};

export async function onRequestOptions() {
  return new Response(null, { headers: CORS_HEADERS });
}

export async function onRequestPost({ request, env }) {
  const { property_id, guest_name, guest_email, check_in, check_out } = await request.json();

  if (!property_id || !guest_name || !guest_email || !check_in || !check_out) {
    return Response.json({ error: "All booking fields are required" }, { status: 400, headers: CORS_HEADERS });
  }

  await env.DB.prepare(
    "INSERT INTO bookings (property_id, guest_name, guest_email, check_in, check_out) VALUES (?, ?, ?, ?, ?)"
  ).bind(Number(property_id), guest_name, guest_email, check_in, check_out).run();

  return Response.json({ success: true, message: "Booking request received!" }, { status: 201, headers: CORS_HEADERS });
}

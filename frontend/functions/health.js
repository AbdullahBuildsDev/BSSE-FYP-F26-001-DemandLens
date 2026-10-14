/** Cloudflare Pages Function — /health (status check for the dashboard). */
export function onRequestGet() {
  return new Response(
    JSON.stringify({ status: "ok", service: "DemandLens API (Cloudflare)", version: "0.1.0" }),
    { headers: { "content-type": "application/json", "access-control-allow-origin": "*" } }
  );
}

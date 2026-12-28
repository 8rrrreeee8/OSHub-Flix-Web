export const dynamic = "force-dynamic";
export const runtime = "nodejs";
// OSHub Flix stores watch history on the user's own device (localStorage key
// oshub_flix_history). This route is kept for compatibility only and never
// fails: it returns an empty list or a clean success acknowledgement.
const headers = {
  "Cache-Control": "private, no-store",
  "X-Content-Type-Options": "nosniff",
};
export async function GET() {
  return Response.json({ films: [], local: true }, { headers });
}
export async function POST() {
  return Response.json({ ok: true, local: true }, { headers });
}

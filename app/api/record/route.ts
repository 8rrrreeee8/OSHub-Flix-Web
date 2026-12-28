export const dynamic = "force-dynamic";
export const runtime = "nodejs";
// OSHub Flix records playback locally on the device. There is no shared daily
// limit or Telegram bot anymore; this route stays for compatibility and always
// allows playback.
const headers = {
  "Cache-Control": "private, no-store",
  "X-Content-Type-Options": "nosniff",
};
export async function POST() {
  return Response.json({ ok: true, allowed: true, local: true }, { headers });
}

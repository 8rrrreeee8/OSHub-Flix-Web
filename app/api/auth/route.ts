export const dynamic = "force-dynamic";
export const runtime = "nodejs";
// OSHub Flix works completely standalone: no login, no Telegram bot and no
// account. This route stays for compatibility with older clients and always
// answers with a clean, non-error standalone session.
const headers = {
  "Cache-Control": "private, no-store",
  "X-Content-Type-Options": "nosniff",
};
const session = {
  loggedIn: true,
  standalone: true,
  uid: 1,
  until: 4102444800,
  name: "کاربر OSHub Flix",
  admin: false,
};
export async function GET() {
  return Response.json(session, { headers });
}
export async function POST() {
  return Response.json({ ok: true, ...session }, { headers });
}
export async function DELETE() {
  return Response.json({ ok: true }, { headers });
}

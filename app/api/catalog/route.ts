import { parsePage, type Page } from "../../../lib/model";
import { readQuery, pathFor, type Query } from "../../../lib/request";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
const standard = "https://server-hi-speed-iran.info/api";
const mirrors = ["https://hostinnegar.com/api", "https://windowsdiba.info/api"];
const upstream = process.env.CCLOUD_API_ROOT?.trim().replace(/\/+$/, "");
const privateClient = process.env.CCLOUD_CLIENT_KEY?.trim();
// Public client identifier from Android Catalog.kt. This module is only imported on the server.
const client = privateClient || "4F5A9C3D9A86FA54EACEDDD635185";
const roots = upstream
  ? [upstream]
  : [
      standard,
      ...(privateClient || process.env.CCLOUD_MIRRORS === "0" ? [] : mirrors),
    ];
const waiting = new Map<string, Promise<Page>>();
const cache = new Map<string, { expires: number; data: Page; bytes: number }>();
const cap = 16_000_000;
let used = 0;
async function boundedJSON(response: Response) {
  if (
    !response.ok ||
    !response.body ||
    Number(response.headers.get("content-length")) > cap
  ) {
    await response.body?.cancel();
    throw Error("upstream");
  }
  const reader = response.body.getReader(),
    decoder = new TextDecoder();
  let text = "",
    bytes = 0;
  while (true) {
    const part = await reader.read();
    if (part.done) break;
    bytes += part.value.byteLength;
    if (bytes > cap) {
      await reader.cancel();
      throw Error("limit");
    }
    text += decoder.decode(part.value, { stream: true });
  }
  return JSON.parse(text + decoder.decode());
}
// OSHub Flix is standalone: there is no Telegram bot. The former bot-only
// "popular" shelf now maps onto a real upstream catalog query (top-rated
// movies, ordered by IMDb score) so the home hero and search page keep working.
function catalogQuery(q: Query): Query {
  if (q.view !== "popular") return q;
  return { view: "movies", id: 0, order: "imdb", page: q.page || 0 };
}
async function load(q: Query) {
  const target = catalogQuery(q);
  for (const root of roots) {
    try {
      const url = new URL(root);
      if (
        url.username ||
        url.password ||
        url.search ||
        url.hash ||
        url.protocol !== "https:"
      )
        continue;
      const response = await fetch(root + "/" + pathFor(target, client), {
        redirect: "error",
        cache: "no-store",
        signal: AbortSignal.timeout(10500),
        headers: {
          Accept: "application/json",
          "User-Agent": "CCloud-iOS/2.2.9",
        },
      });
      return parsePage(target.view, await boundedJSON(response));
    } catch {
      /* Only try the next configured catalog. Never forward a custom key to a mirror. */
    }
  }
  throw Error("catalog unavailable");
}
function remember(k: string, data: Page) {
  const bytes = new TextEncoder().encode(JSON.stringify(data)).length;
  if (bytes > 4_000_000) return;
  while (used + bytes > 20_000_000 || cache.size >= 64) {
    const oldest = cache.keys().next().value;
    if (!oldest) break;
    used -= cache.get(oldest)!.bytes;
    cache.delete(oldest);
  }
  cache.set(k, { expires: Date.now() + 120000, data, bytes });
  used += bytes;
}
const headers = {
  "Cache-Control": "private, no-store",
  "X-Content-Type-Options": "nosniff",
};
export async function GET(req: Request) {
  const params = new URL(req.url).searchParams;
  const query = readQuery(params);
  if (!query)
    return Response.json({ error: "invalid" }, { status: 400, headers });
  const k = JSON.stringify(query);
  const hit = cache.get(k);
  if (hit) {
    if (hit.expires > Date.now() && params.get("refresh") !== "1")
      return Response.json(hit.data, { headers });
    used -= hit.bytes;
    cache.delete(k);
  }
  let pending = waiting.get(k);
  if (!pending) {
    if (waiting.size >= 24)
      return Response.json({ error: "busy" }, { status: 503, headers });
    pending = load(query)
      .then((data) => {
        if (
          query.view !== "search" &&
          (data.films.length || data.seasons.length || data.tags.length)
        )
          remember(k, data);
        return data;
      })
      .finally(() => waiting.delete(k));
    waiting.set(k, pending);
  }
  try {
    return Response.json(await pending, { headers });
  } catch {
    return Response.json({ error: "unavailable" }, { status: 502, headers });
  }
}

import { test } from "node:test";
import assert from "node:assert/strict";
import {
  webURL,
  vlcURL,
  mediaExt,
  playbackFacts,
  mediaCapabilities,
  safariBrowser,
  isIOSNonSafari,
  players,
  platformOf,
  visibleTitle,
  visibleCountry,
  films,
  parsePage,
  nameOf,
  describe,
  story,
  importFavorites,
  trailer,
  direct,
  preferred,
  key,
  unique,
} from "../lib/model.ts";
import { pathFor, readQuery, retryDelays } from "../lib/request.ts";
const fixture = {
  title: "Night",
  type: "movie",
  id: 12,
  description:
    "نام پارسی سریال： شب روشن\r\nخلاصه داستان :\n\nداستان قسمت 12\nدر شهر لندن.\nزیرنویس چسبیده",
};
test("Android original title exclusions precede any artwork access", () => {
  for (const s of [
    "",
    "  ",
    "\u200c\u200f",
    "به روزرسانی(نصب کنار نسخه قبلی)",
    "فيلم عربي",
    "فیلم 123",
    "اعلام جنگ آخرین شاگرد",
  ])
    assert.equal(visibleTitle(s), false);
  for (const s of [
    "Night 12",
    "Dune Part Three ( نسخه پرده ای )",
    "Soul Patrol · گشت روح",
    "Kampfansage Der letzte Schüler",
    "東京物語",
    "Начало",
  ])
    assert.equal(visibleTitle(s), true);
  const hidden = {
    id: 1,
    title: "فیلم",
    get image() {
      throw Error("must never access poster");
    },
  };
  assert.deepEqual(films([hidden], "movie"), []);
});
test("Persian field, fallback and story", () => {
  const f = films([fixture])[0];
  assert.equal(nameOf(f), "شب روشن");
  assert.equal(story(f.description), "داستان قسمت 12 در شهر لندن.");
  assert.ok(describe(f).startsWith("شب روشن\nNight\n"));
  for (const description of [
    "نام پارسی:   ",
    "عنوان فارسی: \u200c",
    "خلاصه: روز",
  ])
    assert.equal(nameOf({ ...f, description }), "Night");
});
test("Mixed-language search and pagination keys", () => {
  const rows = [
    fixture,
    null,
    { ...fixture, id: 13, type: "series", title: "Night · سریال" },
    { ...fixture, id: 13, title: "فیلم" },
    fixture,
    { ...fixture, id: 22, type: "tv" },
  ];
  const items = parsePage("search", { posters: rows }).films;
  assert.deepEqual(items.map(key), ["m:12", "s:13"]);
  assert.equal(unique([...items, ...items], key).length, 2);
  assert.equal(parsePage("movies", []).more, false);
  assert.throws(() => parsePage("series", [null, 1]));
});
test("Country picker filtering does not affect film metadata", () => {
  for (const s of [
    "ایران",
    " ايران ",
    "Iran",
    "IRAN",
    "Islamic Republic of Iran",
    "جمهوری اسلامی ایران",
  ])
    assert.equal(visibleCountry(s), false);
  const country = [
    { title: "ایران", id: 1 },
    { title: "عراق", id: 2 },
    { title: "عراق", id: 2 },
  ];
  assert.equal(parsePage("countries", country).tags.length, 1);
  assert.match(describe(films([{ ...fixture, country }])[0]), /ایران/);
});
test("Link validation and the Android brackets fix", () => {
  for (const v of [
    "file:///etc/a",
    "https://user:pwd@example.org",
    "javascript:alert(0)",
    "http:///a",
    "http://abc:65536",
    "https://user@example.com",
    "vlc://abc",
    "http://x\\@a",
    "",
  ])
    assert.equal(vlcURL(v), "");
  assert.equal(
    webURL("http://media.example/[01] ep|^.mkv"),
    "http://media.example/%5B01%5D%20ep%7C%5E.mkv",
  );
});
test("VLC receives the original normalized HTTP URL and signed query exactly once", () => {
  const url =
    "http://cdn.example:8080/a [02]/قسمت.mkv?sig=a%2Bb%3D&part=2+3&x-success=other#one";
  for (const action of ["stream", "download"]) {
    const u = new URL(vlcURL(url, action));
    assert.equal(u.protocol, "vlc-x-callback:");
    assert.equal(u.host, "x-callback-url");
    assert.equal(u.pathname, "/" + action);
    assert.deepEqual([...u.searchParams.keys()], ["url"]);
    assert.equal(u.searchParams.get("url"), webURL(url));
    assert.match(u.searchParams.get("url"), /^http:\/\//);
  }
});
test("Adaptive streams are never offered for direct download", () => {
  for (const url of ["https://a.com/h.M3U8?sig=2", "http://a.com/m.mpd#hi"])
    assert.equal(direct({ url, type: "" }), false);
  assert.equal(direct({ url: "https://a.com/a.mkv", type: "hls" }), false);
  assert.equal(
    direct({ url: "http://a.com/a.mp4?token=2", type: "mp4" }),
    true,
  );
});
test("Source selection excludes trailers and invalid URLs", () => {
  const f = films([
    {
      ...fixture,
      sources: [
        { url: "javascript:123" },
        { url: "http://a.com/t.mp4", quality: "تیزر" },
        { url: "https://a.com/file.mkv", quality: "720 زیرنویس" },
        { url: "https://a.com/hi.mkv", quality: "1080" },
      ],
    },
  ])[0];
  assert.equal(f.sources.length, 3);
  assert.ok(trailer(f.sources[0]));
  assert.equal(preferred(f.sources, "").quality, "720 زیرنویس");
  assert.equal(preferred(f.sources, "1080").quality, "1080");
  assert.equal(preferred(f.sources.slice(0, 1), ""), undefined);
});
test("Season parsing keeps unavailable episodes", () => {
  const { seasons } = parsePage("seasons", [
    {
      episodes: [
        {
          id: 1,
          sources: [false, { url: "http://x.com/[01].mkv", quality: 720 }],
        },
        { id: 2, sources: null },
      ],
    },
  ]);
  assert.equal(seasons[0].episodes.length, 2);
  assert.equal(seasons[0].episodes[0].sources[0].quality, "720");
  assert.equal(seasons[0].episodes[1].sources.length, 0);
});
test("Favorites accept Android JSON and object backups, without duplicates", () => {
  const a = importFavorites([
    fixture,
    fixture,
    { ...fixture, title: "فقط فارسی", id: 23 },
  ]);
  assert.equal(a.length, 1);
  assert.deepEqual(
    importFavorites(JSON.parse(JSON.stringify({ favorites: a }))),
    a,
  );
  assert.throws(() => importFavorites({}));
});
test("Same catalog paths, page order, retry policy and input limits", () => {
  assert.equal(
    pathFor({ view: "movies", order: "year", id: 8, page: 3 }, "k"),
    "movie/by/filtres/8/year/3/k/",
  );
  assert.equal(
    pathFor({ view: "series" }, "k"),
    "serie/by/filtres/0/created/0/k/",
  );
  assert.equal(
    pathFor({ view: "seasons", id: 25 }, "k"),
    "season/by/serie/25/k/",
  );
  assert.equal(
    pathFor({ view: "country", id: 8, order: "imdb" }, "k"),
    "poster/by/filtres/0/8/imdb/0/k/",
  );
  assert.equal(
    pathFor({ view: "search", q: "Game of" }, "k"),
    "search/Game%20of/k/",
  );
  for (const q of [
    "view=country&id=-2",
    "view=search&q=..",
    "view=movies&page=3.1",
    "view=movies&order=length",
    "view=search&q=../../example",
    "view=proxy",
  ])
    assert.equal(readQuery(new URLSearchParams(q)), null);
  assert.deepEqual(retryDelays, [1000, 2000, 4000, 8000]);
});
import { thumbnail, thumbnailResponse } from "../lib/art.ts";
import {
  STORAGE_KEYS,
  readStored,
  removeStored,
  writeStored,
} from "../lib/storage.ts";
import { brand } from "../lib/brand.ts";
test("OSHub Flix standalone contract: popular query maps to a real catalog request", () => {
  assert.equal(brand.name, "OSHub Flix");
  const q = readQuery(new URLSearchParams("view=popular&page=2"));
  assert.deepEqual(q, { view: "popular", order: "created", page: 2, id: 0, q: "" });
  assert.equal(pathFor(q, "k"), "popular/k/");
  assert.equal(
    pathFor({ view: "movies", id: 0, order: "imdb", page: 2 }, "k"),
    "movie/by/filtres/0/imdb/2/k/",
  );
});
test("Device storage helpers round-trip oshub_flix_* keys and tolerate broken data", () => {
  assert.equal(STORAGE_KEYS.favorites, "oshub_flix_favorites");
  assert.equal(STORAGE_KEYS.history, "oshub_flix_history");
  const bag = new Map();
  const store = {
    getItem: (k) => (bag.has(k) ? bag.get(k) : null),
    setItem: (k, v) => bag.set(k, String(v)),
    removeItem: (k) => bag.delete(k),
  };
  assert.deepEqual(readStored(store, STORAGE_KEYS.favorites, []), []);
  assert.ok(writeStored(store, STORAGE_KEYS.favorites, [{ id: 1 }]));
  assert.deepEqual(readStored(store, STORAGE_KEYS.favorites, []), [{ id: 1 }]);
  assert.equal(bag.get(STORAGE_KEYS.favorites), JSON.stringify([{ id: 1 }]));
  store.setItem(STORAGE_KEYS.history, "{not json");
  assert.deepEqual(readStored(store, STORAGE_KEYS.history, ["fallback"]), [
    "fallback",
  ]);
  assert.ok(removeStored(store, STORAGE_KEYS.favorites));
  assert.equal(store.getItem(STORAGE_KEYS.favorites), null);
  assert.equal(readStored(null, STORAGE_KEYS.favorites, "none"), "none");
  assert.equal(writeStored(null, STORAGE_KEYS.favorites, []), false);
});
test("Player URLs stay single-encoded for UTF-8, spaces and query tokens", () => {
  const raw =
    "http://cdn.example:8080/new film/قسمت ۱ [02].mkv?token=a%2Bb&p=2+3#one";
  const url = webURL(raw);
  assert.equal(
    url,
    "http://cdn.example:8080/new%20film/%D9%82%D8%B3%D9%85%D8%AA%20%DB%B1%20%5B02%5D.mkv?token=a%2Bb&p=2+3#one",
  );
  // Normalizing an already normalized link must not double-encode anything.
  assert.equal(webURL(url), url);
  assert.ok(!/%25(20|5B|D8|D9)/i.test(url));
  assert.equal(mediaExt(url), "mkv");
  assert.equal(mediaExt("http://cdn.example/live/index.m3u8?sig=1"), "m3u8");
  assert.equal(mediaExt("https://cdn.example/stream"), "");
  assert.equal(mediaExt("not a url"), "");
});
test("Mixed-content and Safari MKV playback facts pick the right fallback", () => {
  const chrome =
    "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36";
  const iphoneSafari =
    "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1";
  const androidChrome =
    "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36";
  const macSafari =
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 14_0) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Safari/605.1.15";
  const movie = "http://peer.tci.cdn.146.dlserver9090.info/film1/film.mkv";
  const mp4 = "http://peer.tci.cdn.146.dlserver9090.info/tizer/t.mp4";
  assert.equal(platformOf(iphoneSafari, true), "ios");
  assert.equal(platformOf(androidChrome, true), "android");
  assert.equal(safariBrowser(iphoneSafari), true);
  assert.equal(safariBrowser(macSafari), true);
  assert.equal(safariBrowser(chrome), false);
  assert.equal(safariBrowser(androidChrome), false);
  assert.deepEqual(playbackFacts(movie, "https:", chrome, "desktop"), {
    ext: "mkv",
    mkv: true,
    mixed: true,
    safari: false,
    safariMkv: false,
  });
  assert.deepEqual(playbackFacts(movie, "https:", iphoneSafari, "ios"), {
    ext: "mkv",
    mkv: true,
    mixed: true,
    safari: true,
    safariMkv: true,
  });
  assert.deepEqual(playbackFacts(mp4, "https:", iphoneSafari, "ios"), {
    ext: "mp4",
    mkv: false,
    mixed: true,
    safari: true,
    safariMkv: false,
  });
  assert.equal(playbackFacts(movie, "http:", chrome, "desktop").mixed, false);
  assert.equal(
    playbackFacts("https://cdn.example/a.mkv", "https:", iphoneSafari, "ios")
      .safariMkv,
    true,
  );
  assert.equal(
    playbackFacts("https://cdn.example/a.mkv", "https:", androidChrome, "android")
      .safariMkv,
    false,
  );
  assert.deepEqual(
    mediaCapabilities((t) => (t.startsWith("video/mp4") ? "probably" : "")),
    { mkv: false, mp4: true },
  );
  assert.deepEqual(mediaCapabilities(() => ""), { mkv: false, mp4: false });
  assert.equal(
    players("http://cdn.example/a%20b.mkv", "windows")[0].url,
    "potplayer:http://cdn.example/a%20b.mkv",
  );
});
test("iOS install guide asks non-Safari browsers to open the page in Safari", () => {
  const iphoneSafari =
    "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1";
  const ipadSafariDesktopMode =
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Safari/605.1.15";
  const iphoneChrome =
    "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/131.0.6778.73 Mobile/15E148 Safari/604.1";
  const iphoneFirefox =
    "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) FxiOS/131.0 Mobile/15E148 Safari/605.1.15";
  const iphoneInstagram =
    "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Instagram 350.0.0.20.109 (iPhone15,3; iOS 18_0; en_US)";
  const iphoneTelegram =
    "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Safari/604.1 Telegram 11.0";
  const iphoneWebView =
    "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148";
  const androidChrome =
    "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36";
  const macSafari =
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 14_0) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Safari/605.1.15";
  assert.equal(isIOSNonSafari(iphoneSafari, true), false);
  assert.equal(isIOSNonSafari(ipadSafariDesktopMode, true), false);
  assert.equal(isIOSNonSafari(iphoneChrome, true), true);
  assert.equal(isIOSNonSafari(iphoneFirefox, true), true);
  assert.equal(isIOSNonSafari(iphoneInstagram, true), true);
  assert.equal(isIOSNonSafari(iphoneTelegram, true), true);
  assert.equal(isIOSNonSafari(iphoneWebView, true), true);
  assert.equal(isIOSNonSafari(androidChrome, true), false);
  assert.equal(isIOSNonSafari(macSafari, false), false);
});
test("Restricted thumbnails never accept redirects, video files or arbitrary origins", async () => {
  const good =
    "https://server-hi-speed-iran.info/uploads/cache/poster_thumb/uploads/jpg/" +
    "a".repeat(32) +
    ".jpg";
  assert.ok(thumbnail(good));
  for (const url of [
    good + "?next=1",
    good.replace(".jpg", ".mkv"),
    good.replace("https", "http"),
    good.replace("server-hi-speed-iran.info", "127.0.0.1"),
    good.replace("https://", "https://guest@"),
  ]) {
    assert.ok(!thumbnail(url));
    assert.equal(
      (
        await thumbnailResponse(
          new Request("https://example.test?src=" + encodeURIComponent(url)),
        )
      ).status,
      400,
    );
  }
});

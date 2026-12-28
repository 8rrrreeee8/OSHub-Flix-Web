"use client";
import { artPath } from "../lib/art";

import { useEffect, useRef, useState } from "react";
import {
  Check,
  ChevronLeft,
  ChevronDown,
  CircleAlert,
  Copy as CopyIcon,
  Download,
  ExternalLink,
  ListVideo,
  Play,
  RotateCw,
  TrafficCone,
  CircleHelp,
  X,
} from "lucide-react";
import {
  describe,
  direct,
  fa,
  field,
  isMovie,
  key,
  nameOf,
  preferred,
  sourceName,
  story,
  trailer,
  platformOf,
  mediaCapabilities,
  playbackFacts,
  vlcInstall,
  vlcURL,
  webURL,
  type Platform,
  type Source,
  type Film,
  type Action,
  players,
  playerInstalls,
  downloadManagers,
  downloadManagerInstalls,
} from "../lib/model";
import { useCatalog } from "../lib/client";
import {
  Artwork,
  Copy,
  Notice,
  Sheet,
  spotlight,
  useShell,
  type Selection,
  type Layer,
  PlayerInstallList,
} from "./shared";
import { Hero } from "./Home";

function useLinks(f: Film) {
  const missing = isMovie(f) && !f.sources.length;
  const query = f.title
    .split("(")[0]
    .replace(/[\\/]/g, " ")
    .trim()
    .slice(0, 140);
  const result = useCatalog(missing ? { view: "search", q: query } : null);
  const found = result.data?.films.find((item) => key(item) === key(f));
  return {
    film: found
      ? {
          ...found,
          title: f.title,
          description: spotlight(f) ? f.description : found.description,
        }
      : f,
    result,
  };
}
export function usePlatform() {
  const [platform, setPlatform] = useState<
    "ios" | "android" | "windows" | "desktop" | "tv"
  >("desktop");
  useEffect(() => {
    setPlatform(platformOf(navigator.userAgent, navigator.maxTouchPoints > 1));
  }, []);
  return platform;
}
function VLCHelp() {
  const platform = usePlatform();
  return (
    <details className="help playerHelp">
      <summary>
        <CircleHelp size={17} />
        اگر پلیر باز نشد
      </summary>
      <ol className="helpSteps">
        <li>یکی از پلیرهای زیر را روی دستگاهت نصب کن.</li>
        <li>کیفیت را انتخاب کن و دکمهٔ همان پلیر را بزن.</li>
        <li>
          اگر باز نشد، لینک را با دکمهٔ کپی بردار و داخل پلیر از بخش «باز کردن
          لینک / جریان شبکه» واردش کن؛ تو VLC بخش «شبکه»، تو MX Player و
          KMPlayer و BSPlayer از منوی ⋮، تو Infuse و nPlayer و Outplayer از
          «افزودن فایل / URL»، و تو پلیرهای دسکتاپ با Open URL.
        </li>
      </ol>
      {platform === "windows" && (
        <a className="helpInstall" href="/vlc-protocol.reg" download>
          <b>فعال‌سازی باز شدن مستقیم در VLC ویندوز</b>
          <small>یک بار اجرا کن</small>
        </a>
      )}
      <PlayerInstallList players={playerInstalls(platform)} />
      <h4 className="helpSubTitle">نصب دانلودمنیجر</h4>
      <PlayerInstallList players={downloadManagerInstalls(platform)} />
    </details>
  );
}
function Choices({
  sources,
  selection,
  label,
}: {
  sources: Source[];
  selection?: Selection;
  label?: string;
}) {
  const { prefs, record } = useShell();
  const platform = usePlatform();
  const normal = sources.filter((x) => !trailer(x));
  const teasers = sources.filter(trailer);
  const selected = preferred(normal, prefs.quality);
  const [picked, setPicked] = useState("");
  const [downloading, setDownloading] = useState<Source | null>(null);
  const [playing, setPlaying] = useState<Source | null>(null);
  const [need, setNeed] = useState<{
    name: string;
    url: string;
    action: Action;
    s: Source;
  } | null>(null);
  const tryApp = (
    name: string,
    url = "",
    action: Action = "stream",
    src?: Source,
  ) => {
    let left = false;
    const onHide = () => {
      if (document.hidden) left = true;
    };
    document.addEventListener("visibilitychange", onHide);
    setTimeout(() => {
      document.removeEventListener("visibilitychange", onHide);
      if (!left && !document.hidden && src)
        setNeed({ name, url, action, s: src });
    }, 1800);
  };
  // Playback history and downloads live on this device; trailers are never recorded.
  const save = (action: Action, s: Source) => {
    if (selection && !trailer(s)) record(action, selection, label || "", s);
  };
  const open = (
    e: React.MouseEvent,
    action: Action,
    s: Source,
    href: string,
    newTab = false,
    stay = false,
  ) => {
    e.preventDefault();
    save(action, s);
    if (stay) return true;
    if (newTab) window.open(href, "_blank", "noopener,noreferrer");
    else window.location.href = href;
    return true;
  };
  const launchExternal = (name: string, href: string, s: Source) => {
    setPlaying(null);
    if (platform === "android") {
      setNeed({ name, url: href, action: "stream", s });
      return;
    }
    tryApp(name, href, "stream", s);
    save("stream", s);
    window.location.href = href;
  };
  function row(s: Source, i: number) {
    const isPicked = picked === s.url + i;
    return (
      <div key={s.url + i} className={"srcPick" + (isPicked ? " picked" : "")}>
        <div className="srcRow">
          <a
            className="srcTitle"
            href="#"
            onClick={(e) => {
              e.preventDefault();
              setPicked(isPicked ? "" : s.url + i);
            }}
            aria-label={"انتخاب کیفیت، " + sourceName(s)}
          >
            <span className="playIcon">
              <Play size={16} fill="currentColor" />
            </span>
            <span>
              <b dir="auto">
                {s.quality || (label ? "کیفیت اصلی" : "پخش مستقیم")}
              </b>
              <small dir="ltr">
                {[s.type.toUpperCase(), "پلیر"].filter(Boolean).join("  ·  ")}
              </small>
            </span>
          </a>
          <Copy text={s.url} />
          {direct(s) && platform !== "tv" && (
            <button
              className="iconbutton quiet"
              aria-label="دانلود"
              title="دانلود"
              onClick={() => setDownloading(s)}
            >
              <Download size={20} />
            </button>
          )}
        </div>
        {isPicked && (
          <div className="playerChips">
            {(direct(s) || trailer(s) || platform === "tv") && (
              <button
                onClick={(e) => {
                  if (open(e, "stream", s, s.url, false, true)) setPlaying(s);
                }}
              >
                {platform === "tv"
                  ? "▶ پخش در مرورگر تلویزیون"
                  : "▶ پخش در مرورگر"}
              </button>
            )}
            <a
              className="tabChip"
              href={s.url}
              target="_blank"
              rel="noreferrer noopener"
              aria-label={"پخش مستقیم در تب جدید، " + sourceName(s)}
              onClick={() => save("stream", s)}
            >
              ↗ پخش مستقیم (تب جدید)
            </a>
            {platform !== "tv" && (
              <>
                <a
                  href={vlcURL(s.url, "stream", platform)}
                  onClick={(e) => {
                    if (platform === "android") {
                      e.preventDefault();
                      setNeed({
                        name: "VLC",
                        url: vlcURL(s.url, "stream", platform),
                        action: "stream",
                        s,
                      });
                    } else {
                      tryApp(
                        "VLC",
                        vlcURL(s.url, "stream", platform),
                        "stream",
                        s,
                      );
                      open(e, "stream", s, vlcURL(s.url, "stream", platform));
                    }
                  }}
                  aria-label="پخش در VLC"
                >
                  ▶ VLC
                </a>
                {players(s.url, platform).map((p) => (
                  <a
                    key={p.name}
                    href={p.url}
                    onClick={(e) => {
                      if (platform === "android") {
                        e.preventDefault();
                        setNeed({
                          name: p.name,
                          url: p.url,
                          action: "stream",
                          s,
                        });
                      } else {
                        tryApp(p.name, p.url, "stream", s);
                        open(e, "stream", s, p.url);
                      }
                    }}
                    aria-label={"پخش در " + p.name}
                  >
                    ▶ {p.name}
                  </a>
                ))}
              </>
            )}
          </div>
        )}
      </div>
    );
  }
  return (
    <div className="choices">
      {!!normal.length && (
        <div className="groupLabel">
          <TrafficCone size={18} />
          پخش در پلیر<span>{"کیفیت را انتخاب کن، بعد پلیر را"}</span>
        </div>
      )}
      {!!normal.length && (
        <p className="iranWarn">
          ⚠️ لینک‌های دانلود فقط با آی‌پی ایران در دسترسن
        </p>
      )}
      {normal.map(row)}
      {!!teasers.length && (
        <>
          <h3>تیزر</h3>
          <p className="iranWarn">⚠️ تیزر فقط با آی‌پی ایران در دسترسه</p>
          {teasers.map(row)}
        </>
      )}
      {!sources.length && (
        <p className="muted">هنوز لینکی برای این عنوان منتشر نشده است.</p>
      )}
      {playing && (
        <VideoPlayer
          key={playing.url}
          source={playing}
          title={label}
          platform={platform}
          onClose={() => setPlaying(null)}
          onLaunch={(s) => save("stream", s)}
          onExternal={launchExternal}
        />
      )}
      {downloading && (
        <div
          className="confirmBackdrop"
          role="presentation"
          onClick={() => setDownloading(null)}
        >
          <div
            className="confirmCard"
            role="dialog"
            aria-modal="true"
            aria-label="دانلود"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="confirmIcon" aria-hidden="true">
              ⬇️
            </div>
            <h3>از کجا دانلود می‌کنی؟</h3>
            <div className="playerInstallList">
              <a
                href={downloading.url}
                target="_blank"
                rel="noreferrer"
                onClick={(e) => {
                  setDownloading(null);
                  open(e, "download", downloading, downloading.url, true);
                }}
              >
                <b>دانلود در مرورگر</b>
              </a>
              {downloadManagers(downloading.url, platform).map((m) => (
                <a
                  key={m.name}
                  href={m.url}
                  onClick={(e) => {
                    setDownloading(null);
                    if (platform === "android") {
                      e.preventDefault();
                      setNeed({
                        name: m.name,
                        url: m.url,
                        action: "download",
                        s: downloading,
                      });
                    } else {
                      tryApp(m.name, m.url, "download", downloading);
                      open(e, "download", downloading, m.url);
                    }
                  }}
                >
                  <b>دانلود با {m.name}</b>
                </a>
              ))}
            </div>
            <div className="confirmActions">
              <button
                className="confirmStay"
                onClick={() => setDownloading(null)}
              >
                برگرد
              </button>
            </div>
          </div>
        </div>
      )}
      {need && (
        <div
          className="confirmBackdrop"
          role="presentation"
          onClick={() => setNeed(null)}
        >
          <div
            className="confirmCard"
            role="dialog"
            aria-modal="true"
            aria-label={"نصب " + need.name}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="confirmIcon" aria-hidden="true">
              📥
            </div>
            <h3>{need.name}</h3>
            <p>اگه نصبش داری بازش کن، وگرنه از یکی از این راه‌ها نصبش کن:</p>
            <div className="playerInstallList">
              <a
                href={need.url}
                onClick={(e) => {
                  const n = need;
                  setNeed(null);
                  open(e, n.action, n.s, n.url);
                }}
              >
                <b>▶ باز کردن در {need.name}</b>
              </a>
            </div>
            <PlayerInstallList
              players={[
                ...playerInstalls(platform),
                ...downloadManagerInstalls(platform),
              ].filter((x) => x.name === need.name)}
            />
            <div className="confirmActions">
              <button className="confirmStay" onClick={() => setNeed(null)}>
                برگرد
              </button>
            </div>
          </div>
        </div>
      )}
      <VLCHelp />
    </div>
  );
}
const noReferrer = {
  referrerpolicy: "no-referrer",
} as unknown as React.VideoHTMLAttributes<HTMLVideoElement>;
function VideoPlayer({
  source,
  title,
  platform,
  onClose,
  onLaunch,
  onExternal,
}: {
  source: Source;
  title?: string;
  platform: Platform;
  onClose: () => void;
  onLaunch: (s: Source) => void;
  onExternal: (name: string, href: string, s: Source) => void;
}) {
  const { copy, say } = useShell();
  const url = source.url;
  const [failed, setFailed] = useState(false);
  const [works, setWorks] = useState(false);
  const [copied, setCopied] = useState(false);
  const [caps] = useState(() => {
    if (typeof document === "undefined") return { mkv: false, mp4: false };
    const probe = document.createElement("video");
    return mediaCapabilities((type) => probe.canPlayType(type));
  });
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      e.preventDefault();
      e.stopPropagation();
      onClose();
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [onClose]);
  const pageProtocol =
    typeof window === "undefined" ? "https:" : window.location.protocol;
  const ua = typeof navigator === "undefined" ? "" : navigator.userAgent;
  const facts = playbackFacts(url, pageProtocol, ua, platform);
  const external =
    platform === "tv"
      ? []
      : [
          ...(vlcURL(url, "stream", platform)
            ? [{ name: "VLC", url: vlcURL(url, "stream", platform) }]
            : []),
          ...players(url, platform),
        ];
  const externalFirst = facts.safariMkv && external.length > 0;
  const newTabPrimary = !externalFirst && (facts.mixed || failed);
  const showNote = !failed && !works && (facts.mixed || facts.safariMkv);
  const heading = title || sourceName(source);
  const meta = [source.quality, source.type.toUpperCase()]
    .filter(Boolean)
    .join(" · ");
  const issueTitle =
    facts.mixed && facts.safariMkv
      ? "لینک http است و فایل MKV؛ نه داخل صفحه پخش می‌شود نه در سافاری"
      : facts.mixed
        ? "این لینک http است و سایت https — پخش داخل صفحه مسدود می‌شود"
        : facts.safariMkv
          ? "سافاری فایل MKV را پخش نمی‌کند"
          : "پخش داخل مرورگر ممکن نشد";
  const parts: string[] = [];
  if (facts.mixed)
    parts.push(
      "لینک‌های این سرورها http هستند ولی OSHub Flix روی https باز شده؛ مرورگرها برای امنیت، پخش ویدیوی http داخل صفحهٔ https را مسدود می‌کنند.",
      "دکمهٔ «باز کردن مستقیم در مرورگر (تب جدید)» لینک را در تب جدا باز می‌کند و این محدودیت را ندارد. اگر باز هم باز نشد، VPN را خاموش کن — سرورهای دانلود فقط با آی‌پی ایران در دسترس‌اند.",
    );
  if (facts.safariMkv)
    parts.push(
      "سافاری روی آیفون و آیپد فایل MKV را به‌صورت داخلی پخش نمی‌کند.",
      "دکمهٔ VLC یا Infuse یا Outplayer را بزن تا ویدیو در همان برنامه باز شود؛ یا لینک را کپی کن و داخل پلیر واردش کن.",
    );
  if (failed && !facts.mixed && !facts.safariMkv)
    parts.push(
      facts.mkv
        ? caps.mkv
          ? "این فایل MKV است؛ ممکن است کدک آن (مثلاً HEVC یا AC3) در این مرورگر پشتیبانی نشود."
          : "این فایل MKV است و این مرورگر پشتیبانی از MKV را اعلام نکرده؛ ممکن است کدک آن هم پشتیبانی نشود."
        : "پخش این فایل داخل مرورگر ممکن نشد؛ ممکن است کدک فایل پشتیبانی نشود یا سرور با آی‌پی فعلی در دسترس نباشد.",
      "«باز کردن مستقیم در مرورگر (تب جدید)» را امتحان کن؛ اگر باز نشد VPN را خاموش کن (سرورها فقط با آی‌پی ایران در دسترس‌اند) یا از VLC استفاده کن.",
    );
  const noteText =
    facts.mixed && facts.safariMkv
      ? "لینک http است و فایل MKV؛ از VLC یا Infuse استفاده کن."
      : facts.mixed
        ? "لینک http است و سایت https؛ مرورگرها پخش داخل صفحه را مسدود می‌کنند — «باز کردن مستقیم در تب جدید» را بزن."
        : "سافاری فایل MKV را پخش نمی‌کند؛ از VLC / Infuse / Outplayer استفاده کن.";
  const copyLink = async () => {
    try {
      await copy(url);
      say("لینک ویدیو کپی شد");
      setCopied(true);
      setTimeout(() => setCopied(false), 1650);
    } catch {}
  };
  return (
    <div className="videoBackdrop" role="presentation" onClick={onClose}>
      <div
        className="videoCard"
        role="dialog"
        aria-modal="true"
        aria-label={"پخش در مرورگر: " + heading}
        onClick={(e) => e.stopPropagation()}
      >
        <header className="videoHead">
          <div className="videoTitles">
            <span className="videoKicker">
              <Play size={13} fill="currentColor" /> پخش در مرورگر
            </span>
            <h3 dir="auto">{heading}</h3>
            {!!meta && <small dir="auto">{meta}</small>}
          </div>
          <button
            className="videoClose"
            onClick={onClose}
            aria-label="بستن پخش‌کننده"
          >
            <X size={22} />
          </button>
        </header>
        <div className="videoStage">
          {!failed && (
            <video
              key={url}
              className="videoEl"
              {...noReferrer}
              controls
              autoPlay
              playsInline
              preload="metadata"
              onError={() => setFailed(true)}
              onLoadedMetadata={() => setWorks(true)}
              onPlaying={() => {
                setWorks(true);
                setFailed(false);
              }}
            >
              <source src={url} onError={() => setFailed(true)} />
            </video>
          )}
          {failed && (
            <section className="videoDiag" role="alert">
              <span className="videoDiagIcon" aria-hidden="true">
                <CircleAlert size={22} />
              </span>
              <div>
                <h4>{issueTitle}</h4>
                {parts.map((p) => (
                  <p key={p}>{p}</p>
                ))}
              </div>
            </section>
          )}
        </div>
        {showNote && (
          <p className="videoNote">
            <CircleAlert size={16} />
            <span>{noteText}</span>
          </p>
        )}
        <div className="videoActions">
          <a
            className={"videoAction" + (newTabPrimary ? " primary" : "")}
            href={url}
            target="_blank"
            rel="noreferrer noopener"
            onClick={() => onLaunch(source)}
          >
            <ExternalLink size={18} />
            <span>باز کردن مستقیم در مرورگر (تب جدید)</span>
          </a>
          {external.map((p, i) => (
            <a
              key={p.name}
              className={
                "videoAction" + (externalFirst && i === 0 ? " primary" : "")
              }
              href={p.url}
              onClick={(e) => {
                e.preventDefault();
                onExternal(p.name, p.url, source);
              }}
              aria-label={"پخش در " + p.name}
            >
              <Play size={16} fill="currentColor" />
              <span>{p.name}</span>
            </a>
          ))}
          <button
            className="videoAction"
            onClick={copyLink}
            aria-label="کپی لینک ویدیو"
          >
            {copied ? <Check size={18} /> : <CopyIcon size={18} />}
            <span>{copied ? "کپی شد" : "کپی لینک"}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
function Sources({ item }: { item: Extract<Layer, { type: "sources" }> }) {
  const { film, result } = useLinks(item.film);
  const list = item.ep?.sources || film.sources;
  const selection = { film, season: item.season, episode: item.episode };
  return (
    <>
      {item.ep && <p className="sub">{item.ep.title}</p>}
      <Notice r={result}>
        <Choices
          selection={selection}
          sources={list}
          label={item.ep?.title || nameOf(film)}
        />
      </Notice>
    </>
  );
}
function Direct() {
  const [raw, setRaw] = useState("");
  const url = webURL(raw);
  return (
    <>
      <label className="inputLabel" htmlFor="address">
        لینک مستقیم ویدیو
      </label>
      <input
        type="url"
        className="field"
        placeholder="http://…"
        id="address"
        dir="ltr"
        spellCheck={false}
        autoCorrect="off"
        autoCapitalize="none"
        inputMode="url"
        value={raw}
        onChange={(e) => setRaw(e.target.value)}
      />
      {raw && !url && (
        <p role="alert" className="error">
          نشانی معتبر HTTP یا HTTPS وارد کن.
        </p>
      )}
      {url ? (
        <Choices sources={[{ id: 0, url, type: "", quality: "پخش در پلیر" }]} />
      ) : (
        <VLCHelp />
      )}
    </>
  );
}
function Install({ close }: { close: () => void }) {
  const platform = usePlatform();
  const steps =
    platform === "ios"
      ? [
          "این صفحه را در سافاری باز کن.",
          "در منوی اشتراک‌گذاری، «افزودن به صفحهٔ اصلی» (Add to Home Screen) را انتخاب کن.",
          "اگر گزینهٔ Open as Web App را دیدی، روشنش کن و «افزودن» را بزن.",
        ]
      : platform === "android"
        ? [
            "این صفحه را در کروم باز کن.",
            "منوی سه‌نقطه را بزن و «افزودن به صفحهٔ اصلی» یا «نصب برنامه» را انتخاب کن.",
            "«نصب» را بزن تا OSHub Flix مثل یک برنامه روی صفحهٔ اصلی بیاید.",
          ]
        : [
            "این صفحه را در کروم یا اج باز کن.",
            "در نوار آدرس روی آیکن نصب بزن، یا از منوی مرورگر «نصب OSHub Flix» را انتخاب کن.",
            "«نصب» را بزن تا OSHub Flix مثل یک برنامهٔ دسکتاپ باز شود.",
          ];
  const title =
    platform === "ios"
      ? "نصب روی آیفون و آیپد"
      : platform === "android"
        ? "نصب روی اندروید"
        : platform === "windows"
          ? "نصب روی ویندوز"
          : "نصب روی دسکتاپ";
  return (
    <Sheet title={title} close={close}>
      <ol className="steps">
        {steps.map((s) => (
          <li key={s}>{s}</li>
        ))}
      </ol>
      <h4 className="helpSubTitle">نصب پلیر</h4>
      <PlayerInstallList players={playerInstalls(platform)} />
      <h4 className="helpSubTitle">نصب دانلودمنیجر</h4>
      <PlayerInstallList players={downloadManagerInstalls(platform)} />
    </Sheet>
  );
}
export function Overlay({ layer, close }: { layer: Layer; close: () => void }) {
  if (layer.type === "direct")
    return (
      <Sheet title="پخش مستقیم در پلیر" close={close}>
        <Direct />
      </Sheet>
    );
  if (layer.type === "install") return <Install close={close} />;
  if (layer.type === "poster")
    return (
      <Sheet title={nameOf(layer.film)} close={close} viewer>
        <button aria-label="بستن تصویر" onClick={close}>
          <Artwork full film={layer.film} priority />
        </button>
      </Sheet>
    );
  if (layer.type === "description")
    return (
      <Sheet title={nameOf(layer.film)} close={close}>
        <Copy
          text={describe(layer.film)}
          label="کپی متن"
          word
          toast={
            "متن " +
            (layer.film.type === "movie" ? "فیلم" : "سریال") +
            " کپی شد"
          }
        />
        <p className="lines">{layer.film.description}</p>
      </Sheet>
    );
  if (layer.type === "sources")
    return (
      <Sheet title={nameOf(layer.film)} close={close}>
        <Sources item={layer} />
      </Sheet>
    );
  return null;
}
function Episodes({ sel }: { sel: Selection }) {
  const { open, revision } = useShell();
  const { film } = sel;
  const r = useCatalog({ view: "seasons", id: film.id }, revision);
  const series = r.data?.seasons || [];
  const [index, set] = useState(sel.season ?? 0);
  const season = series[index] || series[0];
  const active = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (active.current && sel.episode != null && sel.episode >= 0)
      active.current.scrollIntoView({ block: "center" });
  }, [r.data, sel.episode]);
  return (
    <section id="seasons" className="block">
      <div className="sectionHeading">
        <h2>فصل‌ها و قسمت‌ها</h2>
        <button
          className="iconbutton"
          onClick={r.retry}
          aria-label="بازخوانی فصل‌ها"
        >
          <RotateCw size={19} />
        </button>
      </div>
      <Notice r={r}>
        {season ? (
          <>
            <div className="seasonLine">
              <label className="dropdown">
                <select
                  value={index}
                  aria-label="فصل"
                  onChange={(e) => set(+e.target.value)}
                >
                  {series.map((s, i) => (
                    <option key={i} value={i}>
                      {s.title}
                    </option>
                  ))}
                </select>
                <ChevronDown size={17} />
              </label>
              <span className="muted">{fa(season.episodes.length)} قسمت</span>
            </div>
            {season.episodes.map((ep, episode) => {
              const thumb = ep.image || film.cover || film.image;
              const current = sel.season === index && sel.episode === episode;
              return (
                <button
                  key={index + "-" + episode}
                  ref={current ? active : undefined}
                  disabled={!ep.sources.length}
                  className={"episode" + (current ? " marked" : "")}
                  onClick={() =>
                    open({ type: "sources", film, ep, season: index, episode })
                  }
                >
                  <span className="epThumb">
                    {thumb.startsWith("https:") ? (
                      <img
                        src={artPath(thumb)}
                        onError={(e) => (e.currentTarget.hidden = true)}
                        alt=""
                        loading="lazy"
                        referrerPolicy="no-referrer"
                      />
                    ) : (
                      <ListVideo />
                    )}
                    <span>
                      <Play size={15} fill="white" />
                    </span>
                  </span>
                  <span>
                    <b dir="auto">{ep.title}</b>
                    <small>
                      {ep.sources.length
                        ? [ep.duration, fa(ep.sources.length) + " کیفیت"]
                            .filter(Boolean)
                            .join(" • ")
                        : "فعلاً در دسترس نیست"}
                    </small>
                  </span>
                  <ChevronLeft size={18} />
                </button>
              );
            })}
          </>
        ) : (
          <p className="muted">هنوز قسمتی برای این سریال ثبت نشده است.</p>
        )}
      </Notice>
    </section>
  );
}
export function Detail({ sel }: { sel: Selection }) {
  const { open } = useShell();
  const { film: f, result } = useLinks(sel.film);
  const text = story(f.description);
  const meta = [
    ["محصول", f.country.map((x) => x.title).join("، ")],
    ["کارگردان", field(f.description, "کارگردان", "سازنده")],
    ["بازیگران", field(f.description, "بازیگران", "ستارگان")],
    ["زبان", field(f.description, "زبان")],
  ];
  return (
    <main className="detail">
      <Hero items={[f]} detail />
      <div className="detailBody">
        {isMovie(f) ? (
          <section className="block">
            <h2>کیفیت و دانلود</h2>
            <Notice r={result}>
              <Choices
                sources={f.sources}
                selection={{ film: f }}
                label={nameOf(f)}
              />
            </Notice>
          </section>
        ) : (
          <Episodes sel={sel} />
        )}
        <section className="block info">
          {text && (
            <>
              <h2>داستان</h2>
              <p>{text}</p>
            </>
          )}
          {meta.map(
            ([label, val]) =>
              val && (
                <p key={label} className="credit">
                  <b>{label}</b>
                  <span dir="auto">{val}</span>
                </p>
              ),
          )}
          <div className="rowActions">
            {f.description && (
              <button
                className="btn quiet"
                onClick={() => open({ type: "description", film: f })}
              >
                توضیحات کامل
              </button>
            )}
            <Copy
              label="کپی متن"
              text={describe(f)}
              word
              toast={
                "متن " + (f.type === "movie" ? "فیلم" : "سریال") + " کپی شد"
              }
            />
          </div>
        </section>
      </div>
    </main>
  );
}

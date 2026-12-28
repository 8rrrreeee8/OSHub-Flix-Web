"use client";

import { useRef, useState } from "react";
import {
  ArrowDownToLine,
  ArrowUpFromLine,
  ChevronDown,
  ChevronLeft,
  CircleHelp,
  Download,
  Heart,
  History,
  Paintbrush,
  Settings2,
  Smartphone,
  TrafficCone,
  Trash2,
  X,
} from "lucide-react";
import {
  downloadManagerInstalls,
  fa,
  importFavorites,
  key,
  nameOf,
  playerInstalls,
  unique,
} from "../lib/model";
import { usePlatform } from "./Media";
import { type Prefs } from "../lib/client";
import { brand } from "../lib/brand";
import { STORAGE_KEYS } from "../lib/storage";
import {
  Artwork,
  Bolt,
  ConfirmDialog,
  Empty,
  Grid,
  PlayerInstallList,
  useShell,
} from "./shared";

export function Favorites() {
  const { data, setData, say } = useShell();
  const [askClear, setAskClear] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const [term, set] = useState("");
  const shown = data.saved.filter((f) =>
    [nameOf(f), f.title]
      .join(" ")
      .toLowerCase()
      .includes(term.toLowerCase().trim()),
  );
  async function read(file: File) {
    try {
      if (file.size > 16000000) throw Error("size");
      const incoming = importFavorites(
        JSON.parse((await file.text()).replace(/^\uFEFF/, "")),
      );
      const merged = unique([...data.saved, ...incoming], key);
      setData((old) => ({
        ...old,
        saved: unique([...old.saved, ...incoming], key),
      }));
      say(fa(merged.length - data.saved.length) + " عنوان اضافه شد");
    } catch {
      say("فایل JSON معتبر با حجم کمتر از ۱۶ مگابایت انتخاب کن.");
    }
  }
  function backup() {
    const blob = new Blob([JSON.stringify(data.saved)], {
      type: "application/json",
    });
    const file = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = file;
    a.download = "OSHub-Flix-favorites.json";
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(file), 60000);
  }
  return (
    <>
      <input
        ref={input}
        hidden
        type="file"
        accept=".json,application/json,text/plain"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) void read(f);
          e.target.value = "";
        }}
      />
      <div className="tools">
        <button className="btn quiet" onClick={() => input.current?.click()}>
          <ArrowDownToLine size={17} />
          ورود فایل
        </button>
        <button
          className="btn quiet"
          disabled={!data.saved.length}
          onClick={backup}
        >
          <ArrowUpFromLine size={17} />
          خروجی
        </button>
        <button
          className="iconbutton quiet danger"
          aria-label="حذف کل فهرست"
          disabled={!data.saved.length}
          onClick={() => setAskClear(true)}
        >
          <Trash2 size={18} />
        </button>
      </div>
      {askClear && (
        <ConfirmDialog
          icon="🗑️"
          title="همهٔ علاقه‌مندی‌ها حذف شوند؟"
          text="این کار روی همین دستگاه اعمال می‌شود و برگشت‌پذیر نیست."
          okLabel="آره، حذف کن"
          onCancel={() => setAskClear(false)}
          onOk={() => {
            setAskClear(false);
            setData((old) => ({ ...old, saved: [] }));
          }}
        />
      )}
      {data.saved.length > 8 && (
        <input
          className="field spaced"
          placeholder="جست‌وجو در فهرست من"
          value={term}
          onChange={(e) => set(e.target.value)}
        />
      )}
      {shown.length ? (
        <Grid items={shown} />
      ) : (
        <Empty icon={<Heart />}>
          {data.saved.length
            ? "عنوانی پیدا نشد."
            : "با لمس قلب روی هر پوستر، آن را اینجا ذخیره کن."}
        </Empty>
      )}
    </>
  );
}
export function Records({ downloads = false }: { downloads?: boolean }) {
  const { data, setData, select } = useShell();
  const category = downloads ? "downloads" : "recent";
  const [askClear, setAskClear] = useState(false);
  const items = data[category];
  const [term, set] = useState("");
  const list = items.filter((v) =>
    (nameOf(v.film) + " " + v.label + " " + v.film.title)
      .toLowerCase()
      .includes(term.toLowerCase().trim()),
  );
  return (
    <>
      <p className="muted note">
        {downloads
          ? "درخواست‌های دانلود در VLC اینجا ثبت می‌شوند. وضعیت و فایل‌ها را در خود VLC ببین."
          : "سوابق پخش روی همین دستگاه ذخیره می‌شود؛ هرچه در این مرورگر ببینی اینجا هم هست."}
      </p>
      {!!items.length && (
        <div className="tools">
          <input
            className="field"
            placeholder="جست‌وجو"
            value={term}
            onChange={(e) => set(e.target.value)}
          />
          <button
            className="iconbutton quiet danger"
            aria-label="پاک کردن سوابق"
            onClick={() => setAskClear(true)}
          >
            <Trash2 size={18} />
          </button>
        </div>
      )}
      {askClear && (
        <ConfirmDialog
          icon="🗑️"
          title="همهٔ موارد این بخش پاک شوند؟"
          text="این کار روی همین دستگاه اعمال می‌شود و برگشت‌پذیر نیست."
          okLabel="آره، پاک کن"
          onCancel={() => setAskClear(false)}
          onOk={() => {
            setAskClear(false);
            setData((old) => ({ ...old, [category]: [] }));
          }}
        />
      )}
      {list.length ? (
        <div className="visits">
          {list.map((x) => (
            <div key={x.id} className="visit">
              <button
                onClick={() =>
                  select({ film: x.film, season: x.season, episode: x.episode })
                }
              >
                <Artwork film={x.film} />
                <span>
                  <b dir="auto">{nameOf(x.film)}</b>
                  <small>{x.label}</small>
                  <small>{new Date(x.at).toLocaleDateString("fa-IR")}</small>
                </span>
              </button>
              <button
                className="iconbutton"
                aria-label="حذف از سوابق"
                onClick={() => {
                  setData((old) => ({
                    ...old,
                    [category]: old[category].filter(
                      (item) =>
                        item.film.type + ":" + item.film.id !==
                        x.film.type + ":" + x.film.id,
                    ),
                  }));
                }}
              >
                <X size={18} />
              </button>
            </div>
          ))}
        </div>
      ) : (
        <Empty icon={downloads ? <Download /> : <History />}>
          هنوز موردی برای نمایش نیست.
        </Empty>
      )}
    </>
  );
}
export function Settings() {
  const { prefs, setPrefs, open, go, openInstall } = useShell();
  const [askCache, setAskCache] = useState(false);
  const [askPlayers, setAskPlayers] = useState(false);
  const [askManagers, setAskManagers] = useState(false);
  const platform = usePlatform();
  const device =
    platform === "ios"
      ? "آیفون و آیپد"
      : platform === "android"
        ? "اندروید"
        : platform === "windows"
          ? "ویندوز"
          : platform === "tv"
            ? "تلویزیون"
            : "دسکتاپ";
  const change = (x: Partial<Prefs>) => setPrefs((old) => ({ ...old, ...x }));
  return (
    <div className="settings">
      <h2>نمایش و پخش</h2>
      <div className="group">
        <label>
          <Paintbrush />
          ظاهر برنامه
          <select
            aria-label="ظاهر برنامه"
            value={prefs.theme}
            onChange={(e) =>
              change({ theme: e.target.value as Prefs["theme"] })
            }
          >
            <option value="system">دستگاه</option>
            <option value="dark">تیره</option>
            <option value="light">روشن</option>
          </select>
          <ChevronDown />
        </label>
        <button onClick={() => go("history")}>
          <History />
          تاریخچهٔ پخش
          <ChevronLeft />
        </button>
      </div>
      <h2>{device}</h2>
      <div className="group">
        <button onClick={() => openInstall()}>
          <Smartphone />
          نصب OSHub Flix روی صفحهٔ اصلی (آموزش)
          <ChevronLeft />
        </button>
        <button onClick={() => setAskPlayers(true)}>
          <TrafficCone />
          نصب پلیر
          <ChevronLeft />
        </button>
        <button onClick={() => setAskManagers(true)}>
          <Download />
          نصب دانلودمنیجر
          <ChevronLeft />
        </button>
        {platform === "windows" && (
          <a href="/vlc-protocol.reg" download>
            <TrafficCone />
            فعال‌سازی باز شدن مستقیم در VLC
            <ChevronLeft />
          </a>
        )}
        <button onClick={() => open({ type: "direct" })}>
          <CircleHelp />
          پخش لینک مستقیم
          <ChevronLeft />
        </button>
        <button onClick={() => setAskCache(true)}>
          <Trash2 />
          پاک کردن کش مرورگر
          <ChevronLeft />
        </button>
      </div>
      {askPlayers && (
        <div
          className="confirmBackdrop"
          role="presentation"
          onClick={() => setAskPlayers(false)}
        >
          <div
            className="confirmCard playerList"
            role="dialog"
            aria-modal="true"
            aria-label="نصب پلیر"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="confirmIcon" aria-hidden="true">
              ▶️
            </div>
            <h3>نصب پلیر</h3>
            <p>
              یکی از پلیرهای زیر را نصب کن تا فیلم و سریال مستقیم داخلش پخش شود.
            </p>
            <PlayerInstallList players={playerInstalls(platform)} />
            <div className="confirmActions">
              <button
                className="confirmStay"
                onClick={() => setAskPlayers(false)}
              >
                بستن
              </button>
            </div>
          </div>
        </div>
      )}
      {askManagers && (
        <div
          className="confirmBackdrop"
          role="presentation"
          onClick={() => setAskManagers(false)}
        >
          <div
            className="confirmCard playerList"
            role="dialog"
            aria-modal="true"
            aria-label="نصب دانلودمنیجر"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="confirmIcon" aria-hidden="true">
              ⬇️
            </div>
            <h3>نصب دانلودمنیجر</h3>
            <p>
              یکی از دانلودمنیجرهای زیر را نصب کن تا دانلودها سریع‌تر و قابل
              ادامه باشند.
            </p>
            <PlayerInstallList players={downloadManagerInstalls(platform)} />
            <div className="confirmActions">
              <button
                className="confirmStay"
                onClick={() => setAskManagers(false)}
              >
                بستن
              </button>
            </div>
          </div>
        </div>
      )}
      {askCache && (
        <ConfirmDialog
          icon="🧹"
          title="کش مرورگر پاک شود؟"
          text="همهٔ کش OSHub Flix در مرورگر پاک و صفحه تازه بارگذاری می‌شود؛ فهرست من و تاریخچه‌ات سر جایشان می‌مانند."
          okLabel="آره، پاک کن"
          onCancel={() => setAskCache(false)}
          onOk={async () => {
            try {
              if ("caches" in window)
                for (const name of await caches.keys())
                  await caches.delete(name);
              if ("serviceWorker" in navigator)
                for (const reg of await navigator.serviceWorker.getRegistrations())
                  await reg.unregister();
              localStorage.removeItem(STORAGE_KEYS.prefs);
              sessionStorage.clear();
            } catch {}
            location.reload();
          }}
        />
      )}
      <h2>ارتباط با {brand.name}</h2>
      <div className="group">
        {brand.links.length ? (
          brand.links.map((link) => (
            <a key={link.url} target="_blank" rel="noreferrer" href={link.url}>
              <ChevronLeft />
              {link.label}
            </a>
          ))
        ) : (
          <p className="muted note">
            راه‌های ارتباطی {brand.name} به‌زودی همین‌جا اضافه می‌شود.
          </p>
        )}
      </div>
      <div className="about" dir="ltr">
        <Bolt /> {brand.name} · Web {brand.version}
      </div>
    </div>
  );
}

"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  CheckCircle2,
  CircleAlert,
  Download,
  MoreVertical,
  PlusSquare,
  Share,
  Smartphone,
  Tv,
  X,
} from "lucide-react";
import { isIOSNonSafari, platformOf, type Platform } from "../lib/model";
import { STORAGE_KEYS } from "../lib/storage";

type InstallEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

type GuideKind = "ios-safari" | "ios-other" | "native" | "fallback" | "tv";

function readFlag(key: string) {
  try {
    return window.localStorage.getItem(key) === "1";
  } catch {
    return false;
  }
}

function saveFlag(key: string) {
  try {
    window.localStorage.setItem(key, "1");
  } catch {}
}

function runningStandalone() {
  try {
    return (
      window.matchMedia("(display-mode: standalone)").matches ||
      (navigator as Navigator & { standalone?: boolean }).standalone === true
    );
  } catch {
    return false;
  }
}

const iosSteps = [
  { icon: Share, text: "دکمهٔ Share را در نوار پایین Safari بزن" },
  {
    icon: PlusSquare,
    text: "گزینهٔ «Add to Home Screen» (افزودن به صفحه اصلی) را بزن",
  },
  { icon: CheckCircle2, text: "بالا سمت راست «Add» (افزودن) را بزن" },
];
const fallbackSteps = [
  { icon: MoreVertical, text: "منوی ⋮ مرورگر را باز کن" },
  {
    icon: Smartphone,
    text: "«نصب اپلیکیشن» یا «Add to Home Screen» را بزن",
  },
];
const persianNumbers = ["۱", "۲", "۳"];

export function InstallPrompt({
  auto,
  manual,
  onManualClose,
}: {
  /** True while the homepage is the visible screen. */
  auto: boolean;
  /** True when reopened from Settings. */
  manual: boolean;
  onManualClose: () => void;
}) {
  const [ready, setReady] = useState(false);
  const [platform, setPlatform] = useState<Platform>("desktop");
  const [iosNeedsSafari, setIosNeedsSafari] = useState(false);
  const [standalone, setStandalone] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const [installed, setInstalled] = useState(false);
  const [deferred, setDeferred] = useState<InstallEvent | null>(null);
  const [installing, setInstalling] = useState(false);
  const card = useRef<HTMLElement>(null);

  useEffect(() => {
    const ua = navigator.userAgent;
    const touch = navigator.maxTouchPoints > 1;
    setPlatform(platformOf(ua, touch));
    setIosNeedsSafari(isIOSNonSafari(ua, touch));
    setStandalone(runningStandalone());
    setDismissed(readFlag(STORAGE_KEYS.installDismissed));
    setInstalled(readFlag(STORAGE_KEYS.installInstalled));
    setReady(true);
  }, []);

  useEffect(() => {
    const prompt = (e: Event) => {
      e.preventDefault();
      setDeferred(e as InstallEvent);
    };
    const done = () => {
      saveFlag(STORAGE_KEYS.installInstalled);
      setInstalled(true);
      setDeferred(null);
    };
    window.addEventListener("beforeinstallprompt", prompt);
    window.addEventListener("appinstalled", done);
    return () => {
      window.removeEventListener("beforeinstallprompt", prompt);
      window.removeEventListener("appinstalled", done);
    };
  }, []);

  const dismiss = useCallback(() => {
    saveFlag(STORAGE_KEYS.installDismissed);
    setDismissed(true);
    if (manual) onManualClose();
  }, [manual, onManualClose]);

  const visible =
    ready && (manual || (auto && !standalone && !dismissed && !installed));

  useEffect(() => {
    if (!visible) return;
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopImmediatePropagation();
        dismiss();
      }
    };
    window.addEventListener("keydown", key, true);
    return () => window.removeEventListener("keydown", key, true);
  }, [visible, dismiss]);

  useEffect(() => {
    if (!manual || !visible) return;
    const primary = card.current?.querySelector<HTMLButtonElement>(
      ".installPrimary",
    );
    primary?.focus({ preventScroll: true });
  }, [manual, visible]);

  if (!visible) return null;

  const kind: GuideKind =
    platform === "tv"
      ? "tv"
      : platform === "ios"
        ? iosNeedsSafari
          ? "ios-other"
          : "ios-safari"
        : deferred
          ? "native"
          : "fallback";

  async function install() {
    if (!deferred || installing) return;
    setInstalling(true);
    try {
      await deferred.prompt();
      const choice = await deferred.userChoice;
      if (choice.outcome === "accepted") {
        saveFlag(STORAGE_KEYS.installInstalled);
        setInstalled(true);
      }
    } catch {}
    setDeferred(null);
    setInstalling(false);
    if (manual) onManualClose();
  }

  const steps =
    kind === "ios-safari" || kind === "ios-other" ? iosSteps : fallbackSteps;

  return (
    <>
      {manual && (
        <div
          className="installBackdrop"
          role="presentation"
          onClick={dismiss}
        />
      )}
      <section
        className={"installPrompt" + (manual ? " manual" : "")}
        role="dialog"
        aria-modal={manual || undefined}
        aria-label="نصب OSHub Flix روی صفحه اصلی"
        ref={card}
      >
        <div className="installHead">
          <span className="installIcon">
            <img src="/icon-192.png" alt="" width={42} height={42} />
          </span>
          <div className="installHeading">
            <h3>
              <span>OSHub Flix</span> را نصب کن
            </h3>
            <p>مثل اپلیکیشن واقعی، تمام‌صفحه و سریع روی صفحه اصلی گوشی</p>
          </div>
          <button className="installX" aria-label="بستن" onClick={dismiss}>
            <X size={17} />
          </button>
        </div>

        {kind === "ios-other" && (
          <div className="installTip" role="note">
            <CircleAlert size={18} />
            <span>اول این صفحه را در Safari باز کن</span>
          </div>
        )}

        {kind === "tv" ? (
          <div className="installTip" role="note">
            <Tv size={18} />
            <span>
              برای دسترسی سریع، این صفحه را در مرورگر تلویزیون Bookmark کن
            </span>
          </div>
        ) : kind === "native" ? (
          <p className="installLead">
            با یک لمس نصب کن؛ OSHub Flix مثل یک اپلیکیشن واقعی روی صفحه اصلی
            دستگاهت می‌نشیند.
          </p>
        ) : (
          <ol className="installSteps">
            {steps.map((step, i) => (
              <li key={step.text}>
                <span className="installStepNum" aria-hidden="true">
                  {persianNumbers[i]}
                </span>
                <span className="installStepIcon" aria-hidden="true">
                  <step.icon size={17} />
                </span>
                <span>{step.text}</span>
              </li>
            ))}
          </ol>
        )}

        <div className="installActions">
          {kind === "native" ? (
            <>
              <button className="installLater" onClick={dismiss}>
                فعلاً نه
              </button>
              <button
                className="installPrimary"
                onClick={() => void install()}
                disabled={installing}
              >
                <Download size={17} />
                {installing ? "در حال نصب…" : "نصب اپلیکیشن"}
              </button>
            </>
          ) : (
            <>
              <button className="installLater" onClick={dismiss}>
                فعلاً نه
              </button>
              <button className="installPrimary" onClick={dismiss}>
                متوجه شدم
              </button>
            </>
          )}
        </div>

      </section>
    </>
  );
}

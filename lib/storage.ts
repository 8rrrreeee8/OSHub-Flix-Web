// Client-side persistence for OSHub Flix. Everything lives on the user's own
// device in localStorage — no account, database, or Telegram bot required.
export type StorageLike = Pick<Storage, "getItem" | "setItem" | "removeItem">;

export const STORAGE_KEYS = {
  favorites: "oshub_flix_favorites",
  history: "oshub_flix_history",
  downloads: "oshub_flix_downloads",
  prefs: "oshub_flix_prefs",
  installDismissed: "oshub_install_dismissed_v1",
  installInstalled: "oshub_install_installed_v1",
} as const;

export function storageOrNull(): StorageLike | null {
  try {
    if (typeof window === "undefined") return null;
    const store = window.localStorage;
    if (!store) return null;
    // Some TV browsers throw only when the storage is actually touched.
    const probe = "__oshub_probe__";
    store.setItem(probe, "1");
    store.removeItem(probe);
    return store;
  } catch {
    return null;
  }
}

export function readStored<T>(
  store: StorageLike | null | undefined,
  key: string,
  fallback: T,
): T {
  if (!store) return fallback;
  try {
    const raw = store.getItem(key);
    if (!raw) return fallback;
    const value = JSON.parse(raw) as T | null;
    return value === null || value === undefined ? fallback : value;
  } catch {
    return fallback;
  }
}

export function writeStored(
  store: StorageLike | null | undefined,
  key: string,
  value: unknown,
): boolean {
  if (!store) return false;
  try {
    store.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function removeStored(
  store: StorageLike | null | undefined,
  key: string,
): boolean {
  if (!store) return false;
  try {
    store.removeItem(key);
    return true;
  } catch {
    return false;
  }
}

import { useCallback, useEffect, useState } from "react";

// Yalda Night: Monday 30 Azar 1405 (2026-12-21 18:00 to 2026-12-22 06:00 Asia/Tehran)
export const YALDA_TARGET_ISO = "2026-12-21T18:00:00+03:30";
export const YALDA_END_ISO = "2026-12-22T06:00:00+03:30";

export const YALDA_THEME_STORAGE_KEY = "yadvare-yalda-theme";
const YALDA_THEME_EVENT = "yadvare:yalda-theme-change";

const YALDA_TARGET_MS = Date.parse(YALDA_TARGET_ISO);
const YALDA_END_MS = Date.parse(YALDA_END_ISO);

const MS_PER_SECOND = 1000;
const MS_PER_MINUTE = 60 * MS_PER_SECOND;
const MS_PER_HOUR = 60 * MS_PER_MINUTE;
const MS_PER_DAY = 24 * MS_PER_HOUR;

export type YaldaPhase = "before" | "night" | "after";

export interface YaldaRemaining {
  totalMs: number;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

function toTimestamp(now: Date | number = Date.now()): number {
  return now instanceof Date ? now.getTime() : now;
}

/**
 * Returns the current Yalda phase relative to Asia/Tehran Yalda evening/night.
 * - "before": prior to 2026-12-21T18:00:00+03:30
 * - "night":  from 2026-12-21T18:00:00+03:30 until 2026-12-22T06:00:00+03:30
 * - "after":  from 2026-12-22T06:00:00+03:30 onward
 */
export function getYaldaPhase(now: Date | number = Date.now()): YaldaPhase {
  const ts = toTimestamp(now);
  if (ts < YALDA_TARGET_MS) return "before";
  if (ts < YALDA_END_MS) return "night";
  return "after";
}

/**
 * Returns days / hours / minutes / seconds remaining until Yalda evening.
 * Clamps cleanly to zeros once the target time has passed.
 */
export function getYaldaRemaining(now: Date | number = Date.now()): YaldaRemaining {
  const diff = Math.max(0, YALDA_TARGET_MS - toTimestamp(now));
  const days = Math.floor(diff / MS_PER_DAY);
  const hours = Math.floor((diff % MS_PER_DAY) / MS_PER_HOUR);
  const minutes = Math.floor((diff % MS_PER_HOUR) / MS_PER_MINUTE);
  const seconds = Math.floor((diff % MS_PER_MINUTE) / MS_PER_SECOND);

  return {
    totalMs: diff,
    days,
    hours,
    minutes,
    seconds,
  };
}

/** True from now until the end of Yalda night (default-ON season). */
export function isYaldaSeason(now: Date | number = Date.now()): boolean {
  return getYaldaPhase(now) !== "after";
}

/** Reads explicit user preference from localStorage ("on" | "off"), or null if unset. */
export function getYaldaThemeOverride(): boolean | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(YALDA_THEME_STORAGE_KEY);
    if (raw === "on" || raw === "1" || raw === "true") return true;
    if (raw === "off" || raw === "0" || raw === "false") return false;
    return null;
  } catch {
    return null;
  }
}

/** Persists user preference in localStorage and broadcasts to listeners. */
export function setYaldaThemeOverride(value: boolean | null): void {
  if (typeof window === "undefined") return;
  try {
    if (value === null) {
      window.localStorage.removeItem(YALDA_THEME_STORAGE_KEY);
    } else {
      window.localStorage.setItem(YALDA_THEME_STORAGE_KEY, value ? "on" : "off");
    }
  } catch {
    // Storage unavailable (private browsing / restricted WebView)
  }
  window.dispatchEvent(new CustomEvent(YALDA_THEME_EVENT));
}

export interface YaldaThemeState {
  enabled: boolean;
  inSeason: boolean;
  mounted: boolean;
  setEnabled: (next: boolean) => void;
  toggle: () => void;
}

/**
 * Manages Yalda theme on/off state persisted in localStorage under
 * `yadvare-yalda-theme`. Default ON during Yalda season, OFF afterwards.
 * Starts disabled before mount to prevent SSR hydration mismatch.
 */
export function useYaldaTheme(): YaldaThemeState {
  const [mounted, setMounted] = useState(false);
  const [inSeason, setInSeason] = useState(false);
  const [enabled, setEnabledState] = useState(false);

  useEffect(() => {
    const sync = () => {
      const season = isYaldaSeason();
      const override = getYaldaThemeOverride();
      setInSeason(season);
      setEnabledState(override ?? season);
    };

    sync();
    setMounted(true);

    const onStorage = (e: StorageEvent) => {
      if (e.key === null || e.key === YALDA_THEME_STORAGE_KEY) {
        sync();
      }
    };

    window.addEventListener(YALDA_THEME_EVENT, sync);
    window.addEventListener("storage", onStorage);
    return () => {
      window.removeEventListener(YALDA_THEME_EVENT, sync);
      window.removeEventListener("storage", onStorage);
    };
  }, []);

  const setEnabled = useCallback((next: boolean) => {
    setYaldaThemeOverride(next);
    setEnabledState(next);
  }, []);

  const toggle = useCallback(() => {
    const current = getYaldaThemeOverride() ?? isYaldaSeason();
    const next = !current;
    setYaldaThemeOverride(next);
    setEnabledState(next);
  }, []);

  return {
    enabled,
    inSeason,
    mounted,
    setEnabled,
    toggle,
  };
}
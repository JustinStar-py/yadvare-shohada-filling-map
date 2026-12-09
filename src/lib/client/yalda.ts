"use client";

import { useCallback, useEffect, useState } from "react";

const TEHRAN_TZ = "Asia/Tehran";
// Iran discontinued DST in 1401 SH; Asia/Tehran is permanently UTC+03:30.
const TEHRAN_OFFSET = "+03:30";

const MS_PER_SECOND = 1000;
const MS_PER_MINUTE = 60 * MS_PER_SECOND;
const MS_PER_HOUR = 60 * MS_PER_MINUTE;
const MS_PER_DAY = 24 * MS_PER_HOUR;

// Yalda night lasts 12 hours: 18:00 on 30 Azar until 06:00 on 1 Dey (Tehran time).
const YALDA_NIGHT_DURATION_MS = 12 * MS_PER_HOUR;
// Seasonal default-ON window: 14 days before Yalda evening until 24 hours after it ends.
const SEASON_LEAD_MS = 14 * MS_PER_DAY;
const AFTER_WINDOW_MS = 24 * MS_PER_HOUR;

export const LEGACY_YALDA_THEME_STORAGE_KEY = "yadvare-yalda-theme";
const YALDA_THEME_EVENT = "yadvare:yalda-theme-change";

/** Centralized, memorial-toned copy for Yalda theme (overridable by admin greeting). */
export const YALDA_COPY = {
  nightGreetingDefault: "شب یلدا را با یاد شهدا به صبح می‌رسانیم",
  afterMessage: "یلدا گذشت؛ روزها بلندتر و نزدیک‌تر به یادواره",
  beforeWithDays: (daysFa: string, hoursFa: string) =>
    `${daysFa} روز و ${hoursFa} ساعت تا بلندترین شب سال`,
  beforeDaysOnly: (daysFa: string) =>
    `${daysFa} روز تا بلندترین شب سال`,
  beforeWithHours: (hoursFa: string, minutesFa: string) =>
    `${hoursFa} ساعت و ${minutesFa} دقیقه تا بلندترین شب سال`,
  toggleLabel: "تم یلدا",
  toggleOnTitle: "خاموش کردن تم یلدا",
  toggleOffTitle: "روشن کردن تم یلدا",
  pomegranateCounter: (countFa: string) => `${countFa} دانه انار به یاد شهدا`,
} as const;

export function resolveYaldaGreeting(adminGreeting?: string | null): string {
  const trimmed = adminGreeting?.trim();
  return trimmed && trimmed.length > 0 ? trimmed : YALDA_COPY.nightGreetingDefault;
}

/** Deterministic FNV-1a hash mapping a string seed into [0, length). */
export function hashStringToIndex(seed: string, length: number): number {
  if (length <= 0) return 0;
  let hash = 0x811c9dc5;
  for (let i = 0; i < seed.length; i++) {
    hash ^= seed.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0) % length;
}

/** Picks a stable Hafez verse index per user device and night (`dateKey + deviceId`). */
export function pickDailyHafezIndex(dateKey: string, deviceId: string, length: number): number {
  return hashStringToIndex(`${dateKey}::${deviceId}`, length);
}

/** Formats a Hafez verse for sharing via ShareCardModal. */
export function formatHafezShareText(verse: readonly [string, string]): string {
  return `فال یلدای من در یادواره شهدا: «${verse[0]} / ${verse[1]}» — yar76.ir`;
}

export type SeasonalThemeMode = "auto" | "on" | "off";
export type YaldaPhase = "before" | "night" | "after";

export interface YaldaWindow {
  jalaliYear: number;
  gregorianDate: string; // YYYY-MM-DD (30 Azar in Gregorian)
  startMs: number; // 30 Azar 18:00 Asia/Tehran
  endMs: number; // 1 Dey 06:00 Asia/Tehran
}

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

/** Returns numeric Jalali year, month (1-12), and day (1-31) in Asia/Tehran. */
export function getJalaliParts(date: Date): { jy: number; jm: number; jd: number } {
  const parts = new Intl.DateTimeFormat("en-US-u-ca-persian", {
    timeZone: TEHRAN_TZ,
    year: "numeric",
    month: "numeric",
    day: "numeric",
  }).formatToParts(date);
  const get = (type: Intl.DateTimeFormatPartTypes) =>
    Number(parts.find((p) => p.type === type)?.value);
  return { jy: get("year"), jm: get("month"), jd: get("day") };
}

/**
 * Finds the Gregorian date (YYYY-MM-DD) corresponding to 30 Azar of Jalali year `jy`.
 * 30 Azar always falls between Dec 20 and Dec 22 of Gregorian year `jy + 621`.
 */
export function findAzar30Gregorian(jy: number): string {
  const gy = jy + 621;
  for (const day of [20, 21, 22]) {
    const iso = `${gy}-12-${String(day).padStart(2, "0")}`;
    const { jy: y, jm, jd } = getJalaliParts(new Date(`${iso}T12:00:00${TEHRAN_OFFSET}`));
    if (y === jy && jm === 9 && jd === 30) {
      return iso;
    }
  }
  throw new Error(`Azar 30 not found for Jalali year ${jy}`);
}

/**
 * Returns the active Yalda window for `now`.
 * Keeps the current year's window for 24 hours after Yalda night ends so the
 * "after" phase can be displayed, then rolls forward to next year's 30 Azar.
 */
export function getYaldaWindow(now: Date | number = Date.now()): YaldaWindow {
  const ts = toTimestamp(now);
  const { jy } = getJalaliParts(new Date(ts));
  for (const year of [jy, jy + 1]) {
    const gregorianDate = findAzar30Gregorian(year);
    const startMs = Date.parse(`${gregorianDate}T18:00:00${TEHRAN_OFFSET}`);
    const endMs = startMs + YALDA_NIGHT_DURATION_MS;
    if (ts < endMs + AFTER_WINDOW_MS) {
      return { jalaliYear: year, gregorianDate, startMs, endMs };
    }
  }
  // Fallback (unreachable in normal Gregorian ranges)
  const fallbackYear = jy + 1;
  const gregorianDate = findAzar30Gregorian(fallbackYear);
  const startMs = Date.parse(`${gregorianDate}T18:00:00${TEHRAN_OFFSET}`);
  return { jalaliYear: fallbackYear, gregorianDate, startMs, endMs: startMs + YALDA_NIGHT_DURATION_MS };
}

/**
 * Returns the current Yalda phase relative to Asia/Tehran Yalda evening/night:
 * - "before": prior to 30 Azar 18:00
 * - "night":  30 Azar 18:00 until 1 Dey 06:00
 * - "after":  from 1 Dey 06:00 onward (for 24h before rolling to next year)
 */
export function getYaldaPhase(now: Date | number = Date.now()): YaldaPhase {
  const ts = toTimestamp(now);
  const w = getYaldaWindow(ts);
  if (ts < w.startMs) return "before";
  if (ts < w.endMs) return "night";
  return "after";
}

/**
 * Returns days / hours / minutes / seconds remaining until Yalda evening.
 * Clamps cleanly to zeros once Yalda night has started.
 */
export function getYaldaRemaining(now: Date | number = Date.now()): YaldaRemaining {
  const ts = toTimestamp(now);
  const w = getYaldaWindow(ts);
  const diff = Math.max(0, w.startMs - ts);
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

/** True during the seasonal window: 14 days before Yalda evening until 24h after it ends. */
export function isYaldaSeason(now: Date | number = Date.now()): boolean {
  const ts = toTimestamp(now);
  const w = getYaldaWindow(ts);
  return ts >= w.startMs - SEASON_LEAD_MS && ts < w.endMs + AFTER_WINDOW_MS;
}

/** Formats the upcoming Yalda date in Persian (weekday + 30 Azar + Jalali year). */
export function formatYaldaDateLabel(now: Date | number = Date.now()): string {
  const w = getYaldaWindow(now);
  try {
    const weekday = new Intl.DateTimeFormat("fa-IR", {
      timeZone: TEHRAN_TZ,
      weekday: "long",
    }).format(new Date(w.startMs));
    const persianYear = new Intl.NumberFormat("fa-IR", { useGrouping: false }).format(w.jalaliYear);
    return `${weekday} ۳۰ آذر ${persianYear}، ساعت ۱۸:۰۰`;
  } catch {
    return `۳۰ آذر ${w.jalaliYear}، ساعت ۱۸:۰۰`;
  }
}

/**
 * Optional QA preview timestamp via `?yaldaPreview=before|night|after`.
 * Active in non-production environments or when explicitly allowed for admins.
 */
export function getPreviewNow(allowInProd = false): number | null {
  if (typeof window === "undefined") return null;
  if (process.env.NODE_ENV === "production" && !allowInProd) return null;
  try {
    const p = new URLSearchParams(window.location.search).get("yaldaPreview");
    if (!p) return null;
    const w = getYaldaWindow(Date.now());
    if (p === "night") return w.startMs + MS_PER_HOUR;
    if (p === "before") return w.startMs - 3 * MS_PER_DAY;
    if (p === "after") return w.endMs + MS_PER_HOUR;
    return null;
  } catch {
    return null;
  }
}

export function getEffectiveYaldaNow(allowInProd = false): number {
  return getPreviewNow(allowInProd) ?? Date.now();
}

/** Year-scoped localStorage key so opting out one year does not suppress next year's Yalda. */
export function getYaldaStorageKey(now: Date | number = Date.now()): string {
  return `${LEGACY_YALDA_THEME_STORAGE_KEY}-${getYaldaWindow(now).jalaliYear}`;
}

/** Reads explicit user preference from localStorage ("on" | "off"), or null if unset. */
export function getYaldaThemeOverride(now: Date | number = Date.now()): boolean | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(getYaldaStorageKey(now));
    if (raw === "on" || raw === "1" || raw === "true") return true;
    if (raw === "off" || raw === "0" || raw === "false") return false;
    return null;
  } catch {
    return null;
  }
}

/** Persists user preference in year-scoped localStorage and broadcasts to listeners. */
export function setYaldaThemeOverride(value: boolean | null, now: Date | number = Date.now()): void {
  if (typeof window === "undefined") return;
  const key = getYaldaStorageKey(now);
  try {
    if (value === null) {
      window.localStorage.removeItem(key);
    } else {
      window.localStorage.setItem(key, value ? "on" : "off");
    }
  } catch {
    // Storage unavailable (private browsing / restricted WebView)
  }
  window.dispatchEvent(new CustomEvent(YALDA_THEME_EVENT));
}

/**
 * Pure resolution rule for whether Yalda theme should be active:
 * 1. Admin "off" always wins.
 * 2. If user toggling is allowed and user set an explicit override, respect it.
 * 3. Admin "on" forces it on.
 * 4. Otherwise ("auto"), follow the 14-day seasonal calendar window.
 */
export function resolveYaldaEnabled(opts: {
  adminMode: SeasonalThemeMode;
  allowUserToggle: boolean;
  userOverride: boolean | null;
  inSeason: boolean;
}): boolean {
  if (opts.adminMode === "off") return false;
  if (opts.allowUserToggle && opts.userOverride !== null) return opts.userOverride;
  if (opts.adminMode === "on") return true;
  return opts.inSeason;
}

export interface UseYaldaThemeOptions {
  adminMode?: SeasonalThemeMode;
  allowUserToggle?: boolean;
}

export interface YaldaThemeState {
  enabled: boolean;
  inSeason: boolean;
  canToggle: boolean;
  phase: YaldaPhase;
  mounted: boolean;
  setEnabled: (next: boolean) => void;
  toggle: () => void;
}

/**
 * Manages Yalda theme on/off state with admin controls + year-scoped localStorage override.
 * Starts disabled before mount to prevent SSR hydration mismatch.
 */
export function useYaldaTheme(options?: UseYaldaThemeOptions): YaldaThemeState {
  const adminMode: SeasonalThemeMode = options?.adminMode ?? "auto";
  const allowUserToggle = options?.allowUserToggle ?? true;

  const [mounted, setMounted] = useState(false);
  const [inSeason, setInSeason] = useState(false);
  const [phase, setPhase] = useState<YaldaPhase>("before");
  const [enabled, setEnabledState] = useState(false);

  useEffect(() => {
    // One-time cleanup of pre-year-scoped key so stale opt-outs don't linger.
    try {
      window.localStorage.removeItem(LEGACY_YALDA_THEME_STORAGE_KEY);
    } catch {
      // Ignore storage access errors
    }

    const sync = () => {
      const effectiveNow = getEffectiveYaldaNow();
      const season = isYaldaSeason(effectiveNow);
      const currentPhase = getYaldaPhase(effectiveNow);
      const override = getYaldaThemeOverride(effectiveNow);
      setInSeason(season);
      setPhase(currentPhase);
      setEnabledState(
        resolveYaldaEnabled({
          adminMode,
          allowUserToggle,
          userOverride: override,
          inSeason: season,
        })
      );
    };

    sync();
    setMounted(true);

    const onStorage = (e: StorageEvent) => {
      const activeKey = getYaldaStorageKey(getEffectiveYaldaNow());
      if (e.key === null || e.key === activeKey) {
        sync();
      }
    };

    window.addEventListener(YALDA_THEME_EVENT, sync);
    window.addEventListener("storage", onStorage);
    return () => {
      window.removeEventListener(YALDA_THEME_EVENT, sync);
      window.removeEventListener("storage", onStorage);
    };
  }, [adminMode, allowUserToggle]);

  const setEnabled = useCallback(
    (next: boolean) => {
      if (adminMode === "off" || !allowUserToggle) return;
      const effectiveNow = getEffectiveYaldaNow();
      setYaldaThemeOverride(next, effectiveNow);
      setEnabledState(next);
    },
    [adminMode, allowUserToggle]
  );

  const toggle = useCallback(() => {
    if (adminMode === "off" || !allowUserToggle) return;
    const effectiveNow = getEffectiveYaldaNow();
    const current = resolveYaldaEnabled({
      adminMode,
      allowUserToggle,
      userOverride: getYaldaThemeOverride(effectiveNow),
      inSeason: isYaldaSeason(effectiveNow),
    });
    const next = !current;
    setYaldaThemeOverride(next, effectiveNow);
    setEnabledState(next);
  }, [adminMode, allowUserToggle]);

  const canToggle = mounted && adminMode !== "off" && allowUserToggle && (adminMode === "on" || inSeason || enabled);

  return {
    enabled,
    inSeason,
    canToggle,
    phase,
    mounted,
    setEnabled,
    toggle,
  };
}

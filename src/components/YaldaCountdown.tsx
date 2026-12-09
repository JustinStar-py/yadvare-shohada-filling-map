"use client";

import { useEffect, useState } from "react";
import { toPersianDigits } from "@/lib/utils";
import {
  getEffectiveYaldaNow,
  getYaldaPhase,
  getYaldaRemaining,
  resolveYaldaGreeting,
  YALDA_COPY,
  YaldaPhase,
  YaldaRemaining,
} from "@/lib/client/yalda";

interface YaldaCountdownProps {
  className?: string;
  greeting?: string;
  phaseOverride?: YaldaPhase;
  mountedOverride?: boolean;
}

interface YaldaSnapshot {
  phase: YaldaPhase;
  remaining: YaldaRemaining;
}

const INITIAL_SNAPSHOT: YaldaSnapshot = {
  phase: "before",
  remaining: {
    totalMs: 0,
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
  },
};

function readSnapshot(): YaldaSnapshot {
  const now = getEffectiveYaldaNow();
  return {
    phase: getYaldaPhase(now),
    remaining: getYaldaRemaining(now),
  };
}

function PomegranateIcon({ className = "w-3.5 h-3.5" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M9.2 5.4L8.5 3.1L10.6 4.2L12 2.4L13.4 4.2L15.5 3.1L14.8 5.4"
        stroke="#fbbf24"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="12" cy="13.5" r="7.5" fill="#dc2626" stroke="#fbbf24" strokeWidth="1.2" />
      <path
        d="M8.8 10.6C8.1 11.7 8 13.2 8.6 14.5"
        stroke="#fecaca"
        strokeWidth="1.3"
        strokeLinecap="round"
        opacity="0.7"
      />
    </svg>
  );
}

export default function YaldaCountdown({
  className = "",
  greeting,
  phaseOverride,
  mountedOverride,
}: YaldaCountdownProps) {
  const [mounted, setMounted] = useState(false);
  const [snapshot, setSnapshot] = useState<YaldaSnapshot>(INITIAL_SNAPSHOT);

  useEffect(() => {
    const initial = readSnapshot();
    setSnapshot(initial);
    setMounted(true);

    // Only tick while counting down before Yalda evening (every 30s — no distracting seconds).
    if (initial.phase !== "before") {
      return;
    }

    const interval = setInterval(() => {
      const next = readSnapshot();
      setSnapshot(next);
      if (next.phase !== "before") {
        clearInterval(interval);
      }
    }, 30_000);

    return () => clearInterval(interval);
  }, []);

  const isMounted = mountedOverride ?? mounted;
  const activePhase = phaseOverride ?? snapshot.phase;

  if (!isMounted) {
    return null;
  }

  if (activePhase === "after") {
    return (
      <span
        dir="rtl"
        className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1 rounded-full text-[10px] sm:text-[11px] font-bold bg-[#2a0e14]/80 border border-amber-400/25 text-amber-200/90 max-w-[calc(100vw-2rem)] text-center ${className}`}
      >
        <PomegranateIcon className="w-3.5 h-3.5 shrink-0" />
        <span>{YALDA_COPY.afterMessage}</span>
      </span>
    );
  }

  if (activePhase === "night") {
    const nightMessage = resolveYaldaGreeting(greeting);
    return (
      <div
        dir="rtl"
        className={`inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-1 rounded-full bg-[#2a0e14]/88 border border-amber-400/45 shadow-[0_6px_20px_rgba(127,29,29,0.45)] max-w-[calc(100vw-2rem)] text-center ${className}`}
      >
        <PomegranateIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
        <span className="text-[10.5px] sm:text-xs font-black text-amber-200 tracking-wide leading-snug">
          {nightMessage}
        </span>
      </div>
    );
  }

  const { days, hours, minutes } = snapshot.remaining;
  const label =
    days > 0
      ? hours > 0
        ? YALDA_COPY.beforeWithDays(toPersianDigits(days), toPersianDigits(hours))
        : YALDA_COPY.beforeDaysOnly(toPersianDigits(days))
      : YALDA_COPY.beforeWithHours(toPersianDigits(hours), toPersianDigits(minutes));

  return (
    <span
      dir="rtl"
      className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1 rounded-full text-[10px] sm:text-[11px] font-bold bg-[#2a0e14]/80 border border-amber-400/25 text-amber-200/90 shadow-[0_4px_14px_rgba(42,14,20,0.55)] tabular-nums max-w-[calc(100vw-2rem)] ${className}`}
    >
      <PomegranateIcon className="w-3.5 h-3.5 shrink-0" />
      <span>{label}</span>
    </span>
  );
}

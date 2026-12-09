"use client";

import React, { useEffect, useState } from "react";
import { toPersianDigits } from "@/lib/utils";
import {
  getYaldaPhase,
  getYaldaRemaining,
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
  const now = Date.now();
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
  void greeting;
  void phaseOverride;
  void mountedOverride;
  const [mounted, setMounted] = useState(false);
  const [snapshot, setSnapshot] = useState<YaldaSnapshot>(INITIAL_SNAPSHOT);

  useEffect(() => {
    const initial = readSnapshot();
    setSnapshot(initial);
    setMounted(true);

    if (initial.phase === "after") {
      return;
    }

    const interval = setInterval(() => {
      const next = readSnapshot();
      setSnapshot(next);
      if (next.phase === "after") {
        clearInterval(interval);
      }
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  if (mounted && snapshot.phase === "after") {
    return null;
  }

  if (mounted && snapshot.phase === "night") {
    return (
      <div
        dir="rtl"
        className={`inline-flex items-center gap-2 px-3.5 sm:px-4 py-1.5 rounded-full bg-[#2a0e14]/88 border border-amber-400/45 shadow-[0_6px_22px_rgba(127,29,29,0.45)] ${className}`}
      >
        <PomegranateIcon className="w-4 h-4 shrink-0" />
        <span className="text-xs sm:text-sm font-black text-amber-200 tracking-wide">
          یلدا مبارک — امشب شب یلداست
        </span>
      </div>
    );
  }

  const tiles = [
    {
      label: "روز",
      value: mounted ? toPersianDigits(snapshot.remaining.days) : "۰۰",
      accent: false,
    },
    {
      label: "ساعت",
      value: mounted
        ? toPersianDigits(String(snapshot.remaining.hours).padStart(2, "0"))
        : "۰۰",
      accent: false,
    },
    {
      label: "دقیقه",
      value: mounted
        ? toPersianDigits(String(snapshot.remaining.minutes).padStart(2, "0"))
        : "۰۰",
      accent: false,
    },
    {
      label: "ثانیه",
      value: mounted
        ? toPersianDigits(String(snapshot.remaining.seconds).padStart(2, "0"))
        : "۰۰",
      accent: true,
    },
  ];

  return (
    <div
      dir="rtl"
      className={`inline-flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 px-3 sm:px-4 py-1.5 rounded-2xl sm:rounded-full bg-[#2a0e14]/85 border border-red-900/75 shadow-[0_6px_20px_rgba(42,14,20,0.65)] ${className}`}
    >
      <div className="inline-flex items-center gap-1.5 text-[11px] sm:text-xs font-bold text-amber-200/95">
        <PomegranateIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
        <span>شمارش معکوس تا شب یلدا</span>
      </div>

      <div className="inline-flex items-center gap-1 sm:gap-1.5">
        {tiles.map((tile) => (
          <div
            key={tile.label}
            className={`inline-flex items-baseline gap-1 px-1.5 sm:px-2 py-0.5 rounded-lg border ${
              tile.accent
                ? "bg-red-950/85 border-red-500/45"
                : "bg-[#1a080c]/85 border-amber-400/25"
            }`}
          >
            <span
              className={`text-xs sm:text-sm font-black tabular-nums leading-none ${
                tile.accent ? "text-red-300" : "text-amber-300"
              }`}
            >
              {tile.value}
            </span>
            <span className="text-[9px] sm:text-[10px] font-semibold text-amber-100/75 leading-none">
              {tile.label}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
"use client";

import React, { useEffect, useId, useRef, useState } from "react";
import { attachVisibilityPause, useLiteMode } from "@/lib/client/quality";
import Candle from "./yalda/Candle";
import Pomegranates from "./yalda/Pomegranates";
import Watermelon from "./yalda/Watermelon";
import HafezBook from "./yalda/HafezBook";
import NutBowl from "./yalda/NutBowl";

interface YaldaSceneProps {
  isCinematicActive?: boolean;
}

export default function YaldaScene({ isCinematicActive = false }: YaldaSceneProps) {
  const lite = useLiteMode();
  const rootRef = useRef<HTMLDivElement | null>(null);
  const [isVisible, setIsVisible] = useState(true);
  const [entered, setEntered] = useState(false);
  const [renderContent, setRenderContent] = useState(!isCinematicActive);

  const uid = useId().replace(/:/g, "");
  const id = (name: string) => `${name}-${uid}`;
  const url = (name: string) => `url(#${id(name)})`;

  // Smooth initial fade-in so post-mount activation never flashes abruptly.
  useEffect(() => {
    const raf = requestAnimationFrame(() => setEntered(true));
    return () => cancelAnimationFrame(raf);
  }, []);

  // Pause CSS animations whenever the scene is offscreen or the tab is backgrounded.
  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    return attachVisibilityPause(el, (visible) => {
      setIsVisible(visible);
    });
  }, []);

  // Unmount the SVG 700ms after entering cinematic launch so hidden nodes consume zero paint work.
  useEffect(() => {
    if (!isCinematicActive) {
      setRenderContent(true);
      return;
    }
    const timer = setTimeout(() => {
      setRenderContent(false);
    }, 700);
    return () => clearTimeout(timer);
  }, [isCinematicActive]);

  const isPaused = isCinematicActive || !isVisible;
  const shown = entered && !isCinematicActive;

  return (
    <div
      ref={rootRef}
      aria-hidden="true"
      data-yalda-paused={isPaused ? "true" : undefined}
      className={`absolute inset-0 w-full h-full overflow-hidden pointer-events-none select-none z-0 transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${
        shown ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"
      }`}
    >
      {renderContent && (
        <>
          {/* Subtle warm Yalda night-sky tint (radial gradients only, zero backdrop-filter) */}
          <div
            className="absolute inset-0"
            style={{
              background:
                "radial-gradient(ellipse 78% 46% at 50% 82%, rgba(127, 29, 29, 0.28) 0%, rgba(42, 14, 20, 0.24) 48%, transparent 82%)",
            }}
          />

          {/* Warm amber-crimson hearth glow behind the rocket base (omitted in lite mode) */}
          {!lite && (
            <div
              className="absolute left-1/2 bottom-[14%] -translate-x-1/2 w-[340px] sm:w-[520px] md:w-[680px] h-[190px] sm:h-[240px] md:h-[280px] rounded-full yalda-glow-pulse"
              style={{
                background:
                  "radial-gradient(ellipse at center, rgba(245, 158, 11, 0.24) 0%, rgba(220, 38, 38, 0.16) 42%, rgba(42, 14, 20, 0) 74%)",
              }}
            />
          )}

          {/* Lower sofreh cloth extension down to viewport bottom (respects safe-area-inset-bottom) */}
          <div
            className="yalda-sofreh-base absolute inset-x-0 bottom-0"
            style={{
              background:
                "linear-gradient(180deg, rgba(42, 14, 20, 0.52) 0%, rgba(42, 14, 20, 0.84) 55%, rgba(15, 7, 12, 0.94) 100%)",
            }}
          />

          {/* Bottom-anchored inline SVG Yalda table (سفره یلدا) framing the rocket pad */}
          <div className="yalda-sofreh-stage absolute inset-x-0 flex justify-center items-end">
            <svg
              viewBox="0 0 800 300"
              preserveAspectRatio="xMidYMax meet"
              className="yalda-sofreh-svg w-full max-w-5xl"
              fill="none"
            >
              <defs>
                {/* Sofreh cloth gradient */}
                <linearGradient id={id("sofreh-fill")} x1="400" y1="150" x2="400" y2="300" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#7f1d1d" stopOpacity="0.62" />
                  <stop offset="45%" stopColor="#450a14" stopOpacity="0.82" />
                  <stop offset="100%" stopColor="#2a0e14" stopOpacity="0.96" />
                </linearGradient>

                {/* Golden termeh border gradient */}
                <linearGradient id={id("gold-trim")} x1="60" y1="200" x2="740" y2="200" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#f59e0b" stopOpacity="0.15" />
                  <stop offset="22%" stopColor="#fbbf24" stopOpacity="0.72" />
                  <stop offset="50%" stopColor="#fde68a" stopOpacity="0.88" />
                  <stop offset="78%" stopColor="#fbbf24" stopOpacity="0.72" />
                  <stop offset="100%" stopColor="#f59e0b" stopOpacity="0.15" />
                </linearGradient>

                {/* Center pad warm amber-red radiance */}
                <radialGradient id={id("pad-glow")} cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#fbbf24" stopOpacity="0.48" />
                  <stop offset="52%" stopColor="#dc2626" stopOpacity="0.22" />
                  <stop offset="100%" stopColor="#2a0e14" stopOpacity="0" />
                </radialGradient>

                {/* Pomegranate gradient */}
                <radialGradient id={id("pomegranate")} cx="35%" cy="30%" r="68%">
                  <stop offset="0%" stopColor="#ef4444" />
                  <stop offset="55%" stopColor="#dc2626" />
                  <stop offset="100%" stopColor="#7f1d1d" />
                </radialGradient>

                {/* Watermelon flesh gradient */}
                <linearGradient id={id("melon-flesh")} x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#ef4444" />
                  <stop offset="75%" stopColor="#dc2626" />
                  <stop offset="100%" stopColor="#991b1b" />
                </linearGradient>

                {/* Brass nuts bowl gradient */}
                <linearGradient id={id("brass-bowl")} x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#fbbf24" />
                  <stop offset="50%" stopColor="#d97706" />
                  <stop offset="100%" stopColor="#78350f" />
                </linearGradient>

                {/* Hafez book leather cover */}
                <linearGradient id={id("hafez-cover")} x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#7f1d1d" />
                  <stop offset="60%" stopColor="#4c0d19" />
                  <stop offset="100%" stopColor="#2a0e14" />
                </linearGradient>

                {/* Candle / lantern radial halo */}
                <radialGradient id={id("candle-glow")} cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#fef3c7" stopOpacity="0.82" />
                  <stop offset="32%" stopColor="#fbbf24" stopOpacity="0.42" />
                  <stop offset="70%" stopColor="#f59e0b" stopOpacity="0.14" />
                  <stop offset="100%" stopColor="#f59e0b" stopOpacity="0" />
                </radialGradient>

                {/* Flame gradient */}
                <linearGradient id={id("flame")} x1="0%" y1="100%" x2="0%" y2="0%">
                  <stop offset="0%" stopColor="#f59e0b" />
                  <stop offset="55%" stopColor="#fbbf24" />
                  <stop offset="100%" stopColor="#fffbeb" />
                </linearGradient>
              </defs>

              {/* ── Curved Sofreh Cloth Base ── */}
              <path
                d="M 16 298 Q 400 132 784 298 L 800 300 L 0 300 Z"
                fill={url("sofreh-fill")}
              />

              {/* Outer & inner golden Termeh rim lines */}
              <path
                d="M 28 294 Q 400 138 772 294"
                stroke={url("gold-trim")}
                strokeWidth="2.4"
                fill="none"
              />
              <path
                d="M 52 296 Q 400 152 748 296"
                stroke={url("gold-trim")}
                strokeWidth="1.2"
                strokeDasharray="6 6"
                fill="none"
                opacity="0.72"
              />

              {/* Subtle center sanctuary rug oval directly beneath the 3D rocket pad */}
              <ellipse cx="400" cy="240" rx="116" ry="26" fill={url("pad-glow")} />
              <ellipse
                cx="400"
                cy="240"
                rx="84"
                ry="18"
                stroke="#fbbf24"
                strokeOpacity="0.45"
                strokeWidth="1.2"
                strokeDasharray="4 4"
                fill="rgba(42, 14, 20, 0.45)"
              />

              {/* ── LEFT WING: Lantern + Pomegranates + Watermelon Slice ── */}
              <Candle
                variant="lantern"
                x={238}
                y={146}
                lite={lite}
                candleGlowUrl={url("candle-glow")}
                flameUrl={url("flame")}
              />
              <Pomegranates lite={lite} pomegranateUrl={url("pomegranate")} />
              <Watermelon melonFleshUrl={url("melon-flesh")} />

              {/* ── RIGHT WING: Brass Candlestick + Divan-e Hafez + Nut Bowl ── */}
              <Candle
                variant="stick"
                x={562}
                y={152}
                lite={lite}
                candleGlowUrl={url("candle-glow")}
                flameUrl={url("flame")}
              />
              <HafezBook hafezCoverUrl={url("hafez-cover")} />
              <NutBowl brassBowlUrl={url("brass-bowl")} />

              {/* Scattered decorative ruby pomegranate seeds along the sofreh trim */}
              <g fill="#dc2626" opacity="0.82">
                <circle cx="294" cy="212" r="2.4" />
                <circle cx="305" cy="217" r="2" />
                <circle cx="496" cy="215" r="2.4" />
                <circle cx="508" cy="210" r="2" />
                <circle cx="206" cy="236" r="2.2" />
                <circle cx="598" cy="234" r="2.2" />
              </g>
            </svg>
          </div>
        </>
      )}
    </div>
  );
}

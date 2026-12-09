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
              className="absolute left-1/2 bottom-[24%] -translate-x-1/2 w-[360px] sm:w-[560px] md:w-[740px] h-[200px] sm:h-[250px] md:h-[290px] rounded-full yalda-glow-pulse"
              style={{
                background:
                  "radial-gradient(ellipse at center, rgba(245, 158, 11, 0.28) 0%, rgba(220, 38, 38, 0.2) 45%, rgba(42, 14, 20, 0) 76%)",
              }}
            />
          )}

          {/* Lower sofreh cloth extension down to viewport bottom (seamless continuation beneath CTA) */}
          <div
            className="yalda-sofreh-base absolute inset-x-0 bottom-0"
            style={{
              background:
                "linear-gradient(180deg, rgba(42, 14, 20, 0.94) 0%, rgba(30, 10, 16, 0.97) 50%, rgba(12, 6, 10, 0.99) 100%)",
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
                <linearGradient id={id("sofreh-fill")} x1="400" y1="130" x2="400" y2="300" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#991b1b" stopOpacity="0.82" />
                  <stop offset="45%" stopColor="#58101c" stopOpacity="0.92" />
                  <stop offset="100%" stopColor="#2a0e14" stopOpacity="0.98" />
                </linearGradient>

                {/* Golden termeh border gradient */}
                <linearGradient id={id("gold-trim")} x1="40" y1="200" x2="760" y2="200" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#f59e0b" stopOpacity="0.35" />
                  <stop offset="18%" stopColor="#fbbf24" stopOpacity="0.9" />
                  <stop offset="50%" stopColor="#fef08a" stopOpacity="1" />
                  <stop offset="82%" stopColor="#fbbf24" stopOpacity="0.9" />
                  <stop offset="100%" stopColor="#f59e0b" stopOpacity="0.35" />
                </linearGradient>

                {/* Center pad warm amber-red radiance */}
                <radialGradient id={id("pad-glow")} cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#fbbf24" stopOpacity="0.55" />
                  <stop offset="52%" stopColor="#dc2626" stopOpacity="0.28" />
                  <stop offset="100%" stopColor="#2a0e14" stopOpacity="0" />
                </radialGradient>

                {/* Wing spotlight behind sofreh items for crisp separation against dark sky */}
                <radialGradient id={id("wing-glow")} cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#fbbf24" stopOpacity="0.26" />
                  <stop offset="55%" stopColor="#dc2626" stopOpacity="0.14" />
                  <stop offset="100%" stopColor="#2a0e14" stopOpacity="0" />
                </radialGradient>

                {/* Pomegranate gradient */}
                <radialGradient id={id("pomegranate")} cx="32%" cy="28%" r="68%">
                  <stop offset="0%" stopColor="#f87171" />
                  <stop offset="45%" stopColor="#ef4444" />
                  <stop offset="100%" stopColor="#991b1b" />
                </radialGradient>

                {/* Watermelon flesh gradient */}
                <linearGradient id={id("melon-flesh")} x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#fb7185" />
                  <stop offset="40%" stopColor="#ef4444" />
                  <stop offset="100%" stopColor="#b91c1c" />
                </linearGradient>

                {/* Brass nuts bowl gradient */}
                <linearGradient id={id("brass-bowl")} x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#fde68a" />
                  <stop offset="45%" stopColor="#f59e0b" />
                  <stop offset="100%" stopColor="#92400e" />
                </linearGradient>

                {/* Hafez book leather cover */}
                <linearGradient id={id("hafez-cover")} x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#991b1b" />
                  <stop offset="58%" stopColor="#5c111f" />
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
                d="M 0 288 Q 400 120 800 288 L 800 300 L 0 300 Z"
                fill={url("sofreh-fill")}
              />

              {/* Subtle warm spotlights behind left & right sofreh wings */}
              <ellipse cx="165" cy="186" rx="145" ry="72" fill={url("wing-glow")} />
              <ellipse cx="635" cy="186" rx="145" ry="72" fill={url("wing-glow")} />

              {/* Outer & inner golden Termeh rim lines */}
              <path
                d="M 10 286 Q 400 126 790 286"
                stroke={url("gold-trim")}
                strokeWidth="3"
                fill="none"
              />
              <path
                d="M 38 290 Q 400 142 762 290"
                stroke={url("gold-trim")}
                strokeWidth="1.4"
                strokeDasharray="6 6"
                fill="none"
                opacity="0.82"
              />

              {/* Subtle center sanctuary rug oval directly beneath the 3D rocket pad */}
              <ellipse cx="400" cy="242" rx="116" ry="26" fill={url("pad-glow")} />
              <ellipse
                cx="400"
                cy="242"
                rx="84"
                ry="18"
                stroke="#fbbf24"
                strokeOpacity="0.58"
                strokeWidth="1.4"
                strokeDasharray="4 4"
                fill="rgba(42, 14, 20, 0.5)"
              />

              {/* ── LEFT WING: Lantern + Pomegranates + Watermelon Slice ── */}
              <Candle
                variant="lantern"
                x={262}
                y={104}
                scale={1.16}
                lite={lite}
                candleGlowUrl={url("candle-glow")}
                flameUrl={url("flame")}
              />
              <Pomegranates lite={lite} pomegranateUrl={url("pomegranate")} />
              <Watermelon melonFleshUrl={url("melon-flesh")} />

              {/* ── RIGHT WING: Brass Candlestick + Divan-e Hafez + Nut Bowl ── */}
              <Candle
                variant="stick"
                x={538}
                y={110}
                scale={1.16}
                lite={lite}
                candleGlowUrl={url("candle-glow")}
                flameUrl={url("flame")}
              />
              <HafezBook hafezCoverUrl={url("hafez-cover")} />
              <NutBowl brassBowlUrl={url("brass-bowl")} />

              {/* Scattered decorative ruby pomegranate seeds along the sofreh trim */}
              <g fill="#ef4444" opacity="0.92">
                <circle cx="294" cy="212" r="2.8" />
                <circle cx="305" cy="217" r="2.3" />
                <circle cx="496" cy="215" r="2.8" />
                <circle cx="508" cy="210" r="2.3" />
                <circle cx="210" cy="236" r="2.5" />
                <circle cx="594" cy="234" r="2.5" />
              </g>
            </svg>
          </div>
        </>
      )}
    </div>
  );
}

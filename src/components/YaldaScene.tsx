"use client";

import React from "react";
import { useLiteMode } from "@/lib/client/quality";

interface YaldaSceneProps {
  isCinematicActive?: boolean;
}

export default function YaldaScene({ isCinematicActive = false }: YaldaSceneProps) {
  const lite = useLiteMode();

  return (
    <div
      aria-hidden="true"
      className={`absolute inset-0 w-full h-full overflow-hidden pointer-events-none select-none z-0 transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${
        isCinematicActive
          ? "opacity-0 translate-y-10"
          : "opacity-100 translate-y-0"
      }`}
    >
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

      {/* Lower sofreh cloth extension down to viewport bottom so CTA rests on a calm plum base */}
      <div
        className="absolute inset-x-0 bottom-0 h-[138px] sm:h-[132px] md:h-[98px]"
        style={{
          background:
            "linear-gradient(180deg, rgba(42, 14, 20, 0.52) 0%, rgba(42, 14, 20, 0.84) 55%, rgba(15, 7, 12, 0.94) 100%)",
        }}
      />

      {/* Bottom-anchored inline SVG Yalda table (سفره یلدا) framing the rocket pad */}
      <div className="absolute inset-x-0 bottom-[82px] sm:bottom-[76px] md:bottom-[36px] flex justify-center items-end">
        <svg
          viewBox="0 0 800 300"
          preserveAspectRatio="xMidYMax meet"
          className="w-full max-w-5xl h-[27vh] min-h-[168px] max-h-[320px]"
          fill="none"
        >
          <defs>
            {/* Sofreh cloth gradient */}
            <linearGradient id="yalda-sofreh-fill" x1="400" y1="150" x2="400" y2="300" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#7f1d1d" stopOpacity="0.62" />
              <stop offset="45%" stopColor="#450a14" stopOpacity="0.82" />
              <stop offset="100%" stopColor="#2a0e14" stopOpacity="0.96" />
            </linearGradient>

            {/* Golden termeh border gradient */}
            <linearGradient id="yalda-gold-trim" x1="60" y1="200" x2="740" y2="200" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#f59e0b" stopOpacity="0.15" />
              <stop offset="22%" stopColor="#fbbf24" stopOpacity="0.72" />
              <stop offset="50%" stopColor="#fde68a" stopOpacity="0.88" />
              <stop offset="78%" stopColor="#fbbf24" stopOpacity="0.72" />
              <stop offset="100%" stopColor="#f59e0b" stopOpacity="0.15" />
            </linearGradient>

            {/* Center pad warm amber-red radiance */}
            <radialGradient id="yalda-pad-glow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#fbbf24" stopOpacity="0.48" />
              <stop offset="52%" stopColor="#dc2626" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#2a0e14" stopOpacity="0" />
            </radialGradient>

            {/* Pomegranate gradient */}
            <radialGradient id="yalda-pomegranate" cx="35%" cy="30%" r="68%">
              <stop offset="0%" stopColor="#ef4444" />
              <stop offset="55%" stopColor="#dc2626" />
              <stop offset="100%" stopColor="#7f1d1d" />
            </radialGradient>

            {/* Watermelon flesh gradient */}
            <linearGradient id="yalda-melon-flesh" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#ef4444" />
              <stop offset="75%" stopColor="#dc2626" />
              <stop offset="100%" stopColor="#991b1b" />
            </linearGradient>

            {/* Brass nuts bowl gradient */}
            <linearGradient id="yalda-brass-bowl" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#fbbf24" />
              <stop offset="50%" stopColor="#d97706" />
              <stop offset="100%" stopColor="#78350f" />
            </linearGradient>

            {/* Hafez book leather cover */}
            <linearGradient id="yalda-hafez-cover" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#7f1d1d" />
              <stop offset="60%" stopColor="#4c0d19" />
              <stop offset="100%" stopColor="#2a0e14" />
            </linearGradient>

            {/* Candle / lantern radial halo */}
            <radialGradient id="yalda-candle-glow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#fef3c7" stopOpacity="0.82" />
              <stop offset="32%" stopColor="#fbbf24" stopOpacity="0.42" />
              <stop offset="70%" stopColor="#f59e0b" stopOpacity="0.14" />
              <stop offset="100%" stopColor="#f59e0b" stopOpacity="0" />
            </radialGradient>

            {/* Flame gradient */}
            <linearGradient id="yalda-flame" x1="0%" y1="100%" x2="0%" y2="0%">
              <stop offset="0%" stopColor="#f59e0b" />
              <stop offset="55%" stopColor="#fbbf24" />
              <stop offset="100%" stopColor="#fffbeb" />
            </linearGradient>
          </defs>

          {/* ── Curved Sofreh Cloth Base ── */}
          <path
            d="M 16 298 Q 400 132 784 298 L 800 300 L 0 300 Z"
            fill="url(#yalda-sofreh-fill)"
          />

          {/* Outer & inner golden Termeh rim lines */}
          <path
            d="M 28 294 Q 400 138 772 294"
            stroke="url(#yalda-gold-trim)"
            strokeWidth="2.4"
            fill="none"
          />
          <path
            d="M 52 296 Q 400 152 748 296"
            stroke="url(#yalda-gold-trim)"
            strokeWidth="1.2"
            strokeDasharray="6 6"
            fill="none"
            opacity="0.72"
          />

          {/* Subtle center sanctuary rug oval directly beneath the 3D rocket pad */}
          <ellipse cx="400" cy="240" rx="116" ry="26" fill="url(#yalda-pad-glow)" />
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

          {/* ── LEFT WING: Lantern / Candle + Pomegranates + Watermelon Slice ── */}

          {/* Traditional Persian Lantern & Candle (left-inner, warms rocket left side) */}
          <g transform="translate(238, 146)">
            {!lite && (
              <circle
                cx="0"
                cy="20"
                r="44"
                fill="url(#yalda-candle-glow)"
                className="yalda-candle-halo"
              />
            )}
            {/* Brass candle saucer */}
            <ellipse cx="0" cy="64" rx="22" ry="6" fill="#78350f" stroke="#fbbf24" strokeWidth="1.1" />
            {/* Lantern brass frame */}
            <path
              d="M -13 58 L -15 16 Q -15 4 0 0 Q 15 4 15 16 L 13 58 Z"
              fill="rgba(251, 191, 36, 0.14)"
              stroke="#fbbf24"
              strokeWidth="1.4"
            />
            {/* Lantern dome cap & finial */}
            <path d="M -12 10 Q 0 -6 12 10 Z" fill="#b45309" stroke="#fbbf24" strokeWidth="1.1" />
            <circle cx="0" cy="-3" r="3" fill="#fbbf24" />
            {/* Wax pillar inside */}
            <rect x="-5.5" y="28" width="11" height="30" rx="2.5" fill="#fef3c7" opacity="0.92" />
            {/* Flickering candle flame */}
            <g className={lite ? undefined : "yalda-candle-flicker"} style={{ transformOrigin: "0px 27px" }}>
              <path
                d="M 0 11 C 5.5 18 5.5 26 0 28 C -5.5 26 -5.5 18 0 11 Z"
                fill="url(#yalda-flame)"
              />
              <ellipse cx="0" cy="23" rx="2" ry="3.5" fill="#fffbeb" />
            </g>
          </g>

          {/* Pomegranate Pair (انار با تاج + نیمه انار) */}
          <g
            transform="translate(154, 186)"
            className={lite ? undefined : "yalda-pomegranate-sway"}
            style={{ transformOrigin: "154px 236px" }}
          >
            {/* Soft contact shadow */}
            <ellipse cx="4" cy="48" rx="44" ry="8" fill="#120508" opacity="0.65" />

            {/* Whole Pomegranate */}
            <g transform="translate(-14, 0)">
              {/* Crown (تاج انار) */}
              <path
                d="M -10 -2 L -13 -14 L -4 -8 L 0 -17 L 4 -8 L 13 -14 L 10 -2 Z"
                fill="#b91c1c"
                stroke="#fbbf24"
                strokeWidth="1.2"
                strokeLinejoin="round"
              />
              {/* Round ruby body */}
              <circle cx="0" cy="22" r="26" fill="url(#yalda-pomegranate)" stroke="#fbbf24" strokeWidth="1.1" strokeOpacity="0.6" />
              {/* Gloss highlight */}
              <path
                d="M -13 11 C -17 18 -16 27 -11 33"
                stroke="#fecaca"
                strokeWidth="2.4"
                strokeLinecap="round"
                opacity="0.55"
              />
            </g>

            {/* Open Half-Pomegranate showing ruby arils */}
            <g transform="translate(22, 24) rotate(16)">
              <path
                d="M -19 0 A 19 19 0 0 0 19 0 Z"
                fill="#991b1b"
                stroke="#fbbf24"
                strokeWidth="1"
                strokeOpacity="0.7"
              />
              <ellipse cx="0" cy="0" rx="19" ry="7.5" fill="#fde68a" opacity="0.9" />
              <ellipse cx="0" cy="0.5" rx="15" ry="5.5" fill="#7f1d1d" />
              {/* Aril clusters */}
              <circle cx="-8" cy="0" r="2.3" fill="#ef4444" />
              <circle cx="-3" cy="-1.5" r="2.4" fill="#dc2626" />
              <circle cx="2" cy="1" r="2.3" fill="#ef4444" />
              <circle cx="7.5" cy="-0.5" r="2.2" fill="#dc2626" />
              <circle cx="-1" cy="2.2" r="2" fill="#f87171" />
              <circle cx="4.5" cy="-2" r="1.9" fill="#f87171" />
            </g>
          </g>

          {/* Watermelon Slice (هندوانه) */}
          <g transform="translate(82, 230) rotate(-14)">
            <ellipse cx="0" cy="30" rx="46" ry="7" fill="#120508" opacity="0.6" />
            {/* Dark green rind */}
            <path d="M -46 0 A 46 38 0 0 0 46 0 Z" fill="#14532d" stroke="#22c55e" strokeWidth="1.1" strokeOpacity="0.55" />
            {/* Pale inner rind */}
            <path d="M -41 0 A 41 33 0 0 0 41 0 Z" fill="#dcfce7" opacity="0.92" />
            {/* Crimson watermelon flesh */}
            <path d="M -37 0 A 37 29 0 0 0 37 0 Z" fill="url(#yalda-melon-flesh)" />
            {/* Dark watermelon seeds */}
            <ellipse cx="-18" cy="8" rx="1.8" ry="3.2" transform="rotate(-20 -18 8)" fill="#1c1917" />
            <ellipse cx="-7" cy="14" rx="1.8" ry="3.2" transform="rotate(-8 -7 14)" fill="#1c1917" />
            <ellipse cx="4" cy="16" rx="1.8" ry="3.2" transform="rotate(6 4 16)" fill="#1c1917" />
            <ellipse cx="16" cy="11" rx="1.8" ry="3.2" transform="rotate(20 16 11)" fill="#1c1917" />
            <ellipse cx="-2" cy="7" rx="1.6" ry="2.8" fill="#1c1917" />
            <ellipse cx="11" cy="5" rx="1.6" ry="2.8" transform="rotate(14 11 5)" fill="#1c1917" />
          </g>

          {/* ── RIGHT WING: Candle + Hafez Book + Bowl of Nuts ── */}

          {/* Tall Brass Candle (right-inner, balances left lantern) */}
          <g transform="translate(562, 152)">
            {!lite && (
              <circle
                cx="0"
                cy="16"
                r="40"
                fill="url(#yalda-candle-glow)"
                className="yalda-candle-halo"
              />
            )}
            {/* Brass candlestick base */}
            <ellipse cx="0" cy="60" rx="18" ry="5.5" fill="#78350f" stroke="#fbbf24" strokeWidth="1.1" />
            <path d="M -4 58 L -3 46 L 3 46 L 4 58 Z" fill="#d97706" />
            <ellipse cx="0" cy="46" rx="11" ry="3.5" fill="#fbbf24" />
            {/* Candle body */}
            <rect x="-6.5" y="20" width="13" height="26" rx="2.5" fill="#fef3c7" opacity="0.94" />
            <path d="M -6.5 24 Q -3 29 -1 25 Q 2 22 6.5 26" stroke="#fde68a" strokeWidth="1.5" fill="none" />
            {/* Flickering flame */}
            <g className={lite ? undefined : "yalda-candle-flicker"} style={{ transformOrigin: "0px 19px" }}>
              <path
                d="M 0 3 C 5.5 10 5.5 18 0 20 C -5.5 18 -5.5 10 0 3 Z"
                fill="url(#yalda-flame)"
              />
              <ellipse cx="0" cy="15" rx="1.9" ry="3.3" fill="#fffbeb" />
            </g>
          </g>

          {/* Divan-e Hafez Book (دیوان حافظ) */}
          <g transform="translate(646, 198) rotate(8)">
            <ellipse cx="0" cy="36" rx="48" ry="8" fill="#120508" opacity="0.65" />
            {/* Book cover / spine */}
            <path
              d="M -44 26 L -40 -10 L 0 -4 L 40 -10 L 44 26 L 0 32 Z"
              fill="url(#yalda-hafez-cover)"
              stroke="#fbbf24"
              strokeWidth="1.4"
              strokeLinejoin="round"
            />
            {/* Open ivory pages */}
            <path
              d="M -37 21 L -34 -6 Q -17 -10 0 -1 Q 17 -10 34 -6 L 37 21 Q 17 18 0 26 Q -17 18 -37 21 Z"
              fill="#fef3c7"
              stroke="#d97706"
              strokeWidth="0.9"
            />
            {/* Center gutter line */}
            <line x1="0" y1="-1" x2="0" y2="26" stroke="#b45309" strokeWidth="1" opacity="0.7" />
            {/* Decorative Persian poetry lines on left & right pages */}
            <line x1="-27" y1="2" x2="-8" y2="3" stroke="#7f1d1d" strokeWidth="1.3" strokeLinecap="round" opacity="0.6" />
            <line x1="-25" y1="8" x2="-9" y2="9" stroke="#7f1d1d" strokeWidth="1.2" strokeLinecap="round" opacity="0.5" />
            <line x1="-26" y1="14" x2="-10" y2="15" stroke="#7f1d1d" strokeWidth="1.2" strokeLinecap="round" opacity="0.45" />
            <line x1="8" y1="3" x2="27" y2="2" stroke="#7f1d1d" strokeWidth="1.3" strokeLinecap="round" opacity="0.6" />
            <line x1="9" y1="9" x2="25" y2="8" stroke="#7f1d1d" strokeWidth="1.2" strokeLinecap="round" opacity="0.5" />
            <line x1="10" y1="15" x2="26" y2="14" stroke="#7f1d1d" strokeWidth="1.2" strokeLinecap="round" opacity="0.45" />
            {/* Golden bookmark ribbon */}
            <path d="M 1 25 L 4 38 L 0 35 L -4 38 Z" fill="#dc2626" stroke="#fbbf24" strokeWidth="0.7" />
            {/* Subtle gilded label */}
            <text
              x="0"
              y="-13"
              textAnchor="middle"
              fill="#fde68a"
              fontSize="10"
              fontWeight="700"
              opacity="0.88"
            >
              دیوان حافظ
            </text>
          </g>

          {/* Brass Bowl of Yalda Nuts (آجیل یلدا) */}
          <g transform="translate(722, 232)">
            <ellipse cx="0" cy="26" rx="40" ry="7" fill="#120508" opacity="0.6" />
            {/* Mound of pistachios, almonds, walnuts, and red berries */}
            <g>
              <ellipse cx="-18" cy="-4" rx="6.5" ry="4" transform="rotate(-18 -18 -4)" fill="#fde68a" stroke="#92400e" strokeWidth="0.8" />
              <ellipse cx="-8" cy="-9" rx="7" ry="4.5" transform="rotate(12 -8 -9)" fill="#d97706" stroke="#78350f" strokeWidth="0.8" />
              <ellipse cx="4" cy="-10" rx="6.5" ry="4.2" transform="rotate(-10 4 -10)" fill="#84cc16" stroke="#3f6212" strokeWidth="0.8" />
              <ellipse cx="16" cy="-5" rx="6.5" ry="4" transform="rotate(20 16 -5)" fill="#fbbf24" stroke="#92400e" strokeWidth="0.8" />
              <ellipse cx="-2" cy="-3" rx="6.8" ry="4.2" fill="#b45309" stroke="#78350f" strokeWidth="0.8" />
              <ellipse cx="10" cy="-2" rx="6" ry="3.8" transform="rotate(-14 10 -2)" fill="#fef3c7" stroke="#b45309" strokeWidth="0.8" />
              <circle cx="-12" cy="-2" r="2.8" fill="#dc2626" />
              <circle cx="5" cy="-5" r="2.6" fill="#dc2626" />
              <circle cx="19" cy="-1" r="2.4" fill="#b91c1c" />
            </g>
            {/* Ornate brass bowl body */}
            <path
              d="M -36 -2 C -34 18 -20 26 0 26 C 20 26 34 18 36 -2 Z"
              fill="url(#yalda-brass-bowl)"
              stroke="#fde68a"
              strokeWidth="1.2"
            />
            {/* Bowl rim & decorative scallops */}
            <ellipse cx="0" cy="-2" rx="36" ry="5.5" fill="none" stroke="#fde68a" strokeWidth="1.3" />
            <path
              d="M -25 9 Q -12 15 0 15 Q 12 15 25 9"
              stroke="#78350f"
              strokeWidth="1.3"
              strokeDasharray="3 3"
              fill="none"
              opacity="0.7"
            />
          </g>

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
    </div>
  );
}
import React from "react";

interface PomegranatesProps {
  lite: boolean;
  pomegranateUrl: string;
}

export default function Pomegranates({ lite, pomegranateUrl }: PomegranatesProps) {
  return (
    <g transform="translate(162, 142) scale(1.24)">
      <g
        className={lite ? undefined : "yalda-pomegranate-sway"}
        style={{ transformOrigin: "0px 44px" }}
      >
        {/* Soft contact shadow */}
        <ellipse cx="4" cy="48" rx="44" ry="8" fill="#120508" opacity="0.65" />

        {/* Whole Pomegranate */}
        <g transform="translate(-14, 0)">
          {/* Crown (تاج انار) */}
          <path
            d="M -10 -2 L -13 -14 L -4 -8 L 0 -17 L 4 -8 L 13 -14 L 10 -2 Z"
            fill="#dc2626"
            stroke="#fde68a"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          {/* Round ruby body */}
          <circle cx="0" cy="22" r="26" fill={pomegranateUrl} stroke="#fde68a" strokeWidth="1.4" strokeOpacity="0.82" />
          {/* Gloss highlight */}
          <path
            d="M -13 11 C -17 18 -16 27 -11 33"
            stroke="#fee2e2"
            strokeWidth="2.8"
            strokeLinecap="round"
            opacity="0.72"
          />
        </g>

        {/* Open Half-Pomegranate showing ruby arils */}
        <g transform="translate(22, 24) rotate(16)">
          <path
            d="M -19 0 A 19 19 0 0 0 19 0 Z"
            fill="#b91c1c"
            stroke="#fde68a"
            strokeWidth="1.2"
            strokeOpacity="0.85"
          />
          <ellipse cx="0" cy="0" rx="19" ry="7.5" fill="#fef3c7" opacity="0.96" />
          <ellipse cx="0" cy="0.5" rx="15" ry="5.5" fill="#7f1d1d" />
          {/* Aril clusters */}
          <circle cx="-8" cy="0" r="2.5" fill="#f87171" />
          <circle cx="-3" cy="-1.5" r="2.6" fill="#ef4444" />
          <circle cx="2" cy="1" r="2.5" fill="#f87171" />
          <circle cx="7.5" cy="-0.5" r="2.4" fill="#ef4444" />
          <circle cx="-1" cy="2.2" r="2.2" fill="#fca5a5" />
          <circle cx="4.5" cy="-2" r="2.1" fill="#fca5a5" />
        </g>
      </g>
    </g>
  );
}

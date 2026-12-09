import React from "react";

interface HafezBookProps {
  hafezCoverUrl: string;
}

export default function HafezBook({ hafezCoverUrl }: HafezBookProps) {
  return (
    <g transform="translate(646, 198) rotate(8)">
      <ellipse cx="0" cy="36" rx="48" ry="8" fill="#120508" opacity="0.65" />
      {/* Book cover / spine */}
      <path
        d="M -44 26 L -40 -10 L 0 -4 L 40 -10 L 44 26 L 0 32 Z"
        fill={hafezCoverUrl}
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
  );
}

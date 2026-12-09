import React from "react";

interface NutBowlProps {
  brassBowlUrl: string;
}

export default function NutBowl({ brassBowlUrl }: NutBowlProps) {
  return (
    <g transform="translate(724, 196) scale(1.24)">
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
        fill={brassBowlUrl}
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
  );
}

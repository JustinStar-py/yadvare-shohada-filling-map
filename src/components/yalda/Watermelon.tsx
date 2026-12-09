import React from "react";

interface WatermelonProps {
  melonFleshUrl: string;
}

export default function Watermelon({ melonFleshUrl }: WatermelonProps) {
  return (
    <g transform="translate(74, 198) rotate(-12) scale(1.24)">
      <ellipse cx="0" cy="30" rx="46" ry="7" fill="#120508" opacity="0.6" />
      {/* Vibrant emerald green rind */}
      <path d="M -46 0 A 46 38 0 0 0 46 0 Z" fill="#15803d" stroke="#4ade80" strokeWidth="1.5" strokeOpacity="0.82" />
      {/* Pale inner rind */}
      <path d="M -41 0 A 41 33 0 0 0 41 0 Z" fill="#f0fdf4" opacity="0.96" />
      {/* Juicy crimson watermelon flesh */}
      <path d="M -37 0 A 37 29 0 0 0 37 0 Z" fill={melonFleshUrl} />
      {/* Dark watermelon seeds */}
      <ellipse cx="-18" cy="8" rx="1.9" ry="3.3" transform="rotate(-20 -18 8)" fill="#1c1917" />
      <ellipse cx="-7" cy="14" rx="1.9" ry="3.3" transform="rotate(-8 -7 14)" fill="#1c1917" />
      <ellipse cx="4" cy="16" rx="1.9" ry="3.3" transform="rotate(6 4 16)" fill="#1c1917" />
      <ellipse cx="16" cy="11" rx="1.9" ry="3.3" transform="rotate(20 16 11)" fill="#1c1917" />
      <ellipse cx="-2" cy="7" rx="1.7" ry="2.9" fill="#1c1917" />
      <ellipse cx="11" cy="5" rx="1.7" ry="2.9" transform="rotate(14 11 5)" fill="#1c1917" />
    </g>
  );
}

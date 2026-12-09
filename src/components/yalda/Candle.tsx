import React from "react";

interface CandleProps {
  variant: "lantern" | "stick";
  x: number;
  y: number;
  scale?: number;
  lite: boolean;
  candleGlowUrl: string;
  flameUrl: string;
}

export default function Candle({
  variant,
  x,
  y,
  scale = 1,
  lite,
  candleGlowUrl,
  flameUrl,
}: CandleProps) {
  const groupTransform = scale === 1 ? `translate(${x}, ${y})` : `translate(${x}, ${y}) scale(${scale})`;

  if (variant === "lantern") {
    return (
      <g transform={groupTransform}>
        {!lite && (
          <circle
            cx="0"
            cy="20"
            r="44"
            fill={candleGlowUrl}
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
            fill={flameUrl}
          />
          <ellipse cx="0" cy="23" rx="2" ry="3.5" fill="#fffbeb" />
        </g>
      </g>
    );
  }

  return (
    <g transform={groupTransform}>
      {!lite && (
        <circle
          cx="0"
          cy="16"
          r="40"
          fill={candleGlowUrl}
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
          fill={flameUrl}
        />
        <ellipse cx="0" cy="15" rx="1.9" ry="3.3" fill="#fffbeb" />
      </g>
    </g>
  );
}

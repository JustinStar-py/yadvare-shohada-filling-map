"use client";

import React, { useEffect, useRef, useState } from "react";
import { isMobileDevice, useLiteMode } from "@/lib/client/quality";

interface FlyingSeed {
  id: number;
  startX: number;
  startY: number;
  dx: number;
  dy: number;
}

interface PomegranateSeedBurstProps {
  active: boolean;
}

/**
 * Fires a lightweight SVG ruby pomegranate aril from the Salawat button toward
 * the pomegranate on the left wing of the Yalda sofreh on each recitation.
 * GPU-only (transform + opacity, 600ms). Disabled in lite mode & reduced motion.
 */
export default function PomegranateSeedBurst({ active }: PomegranateSeedBurstProps) {
  const lite = useLiteMode();
  const [seeds, setSeeds] = useState<FlyingSeed[]>([]);
  const nextIdRef = useRef(0);

  useEffect(() => {
    if (!active || lite) return;
    if (typeof window === "undefined") return;
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    const onBurst = (e: Event) => {
      const detail = (e as CustomEvent<{ x: number; y: number }>).detail;
      const startX = typeof detail?.x === "number" ? detail.x : window.innerWidth / 2;
      const startY = typeof detail?.y === "number" ? detail.y : window.innerHeight * 0.82;

      // Target: left-wing pomegranate inside the rendered 8:3 sofreh SVG box
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const mobile = isMobileDevice();
      const maxH = vh <= 640 ? vh * 0.22 : Math.min(310, vh * 0.29);
      const renderedWidth = Math.min(vw, 1024, maxH * (8 / 3));
      const renderedHeight = renderedWidth * (3 / 8);
      const stageLeft = (vw - renderedWidth) / 2;
      const stageBottom = vh <= 640 ? 134 : vw >= 768 ? 146 : vw >= 640 ? 156 : 148;
      const targetX = stageLeft + renderedWidth * 0.2 + (Math.random() - 0.5) * 20;
      const targetY = vh - stageBottom - renderedHeight * 0.44 + (Math.random() - 0.5) * 14;

      const id = ++nextIdRef.current;
      const seed: FlyingSeed = {
        id,
        startX,
        startY,
        dx: targetX - startX,
        dy: targetY - startY,
      };

      const maxSeeds = mobile ? 4 : 8;
      setSeeds((prev) => [...prev.slice(-(maxSeeds - 1)), seed]);
      setTimeout(() => {
        setSeeds((prev) => prev.filter((s) => s.id !== id));
      }, 640);
    };

    window.addEventListener("salawat:burst", onBurst);
    return () => window.removeEventListener("salawat:burst", onBurst);
  }, [active, lite]);

  if (!active || lite || seeds.length === 0) return null;

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none z-30 overflow-hidden"
    >
      {seeds.map((seed) => (
        <span
          key={seed.id}
          className="yalda-seed-fly fixed top-0 left-0 will-change-transform"
          style={
            {
              left: seed.startX,
              top: seed.startY,
              "--seed-dx": `${seed.dx.toFixed(1)}px`,
              "--seed-dy": `${seed.dy.toFixed(1)}px`,
            } as React.CSSProperties
          }
        >
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
            <path
              d="M7 1.2C9.5 3.6 11.4 6.1 11.4 8.5C11.4 10.9 9.4 12.8 7 12.8C4.6 12.8 2.6 10.9 2.6 8.5C2.6 6.1 4.5 3.6 7 1.2Z"
              fill="#dc2626"
              stroke="#fbbf24"
              strokeWidth="0.9"
            />
            <ellipse cx="5.4" cy="7.6" rx="1.2" ry="2" fill="#fecaca" opacity="0.75" />
          </svg>
        </span>
      ))}
    </div>
  );
}

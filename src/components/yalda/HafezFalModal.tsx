"use client";

import React, { useEffect, useId, useMemo, useRef } from "react";
import { BookOpen, Share2, X } from "lucide-react";
import hafezVerses from "@/data/hafez-yalda.json";
import { formatHafezShareText, pickDailyHafezIndex } from "@/lib/client/yalda";
import { getOrCreateVisitorId } from "@/lib/client/visitor-id";
import { toPersianDigits } from "@/lib/utils";

interface HafezVerse {
  id: number;
  verse: [string, string];
  ghazalNo: number;
}

interface HafezFalModalProps {
  isOpen: boolean;
  onClose: () => void;
  dateKey: string;
  onShareFal?: (shareText: string) => void;
}

const VERSES = hafezVerses as HafezVerse[];

export default function HafezFalModal({
  isOpen,
  onClose,
  dateKey,
  onShareFal,
}: HafezFalModalProps) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const titleId = useId();

  const selectedVerse = useMemo(() => {
    const deviceId = typeof window === "undefined" ? "ssr" : getOrCreateVisitorId();
    const idx = pickDailyHafezIndex(dateKey || "yalda", deviceId, VERSES.length);
    return VERSES[idx] ?? VERSES[0];
  }, [dateKey]);

  // Synchronize React `isOpen` with native `<dialog>` top-layer modal (`showModal` / `close`).
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen) {
      if (!dialog.open) {
        dialog.showModal();
      }
    } else if (dialog.open) {
      dialog.close();
    }
  }, [isOpen]);

  // Listen for native close (Esc, back gesture, closedby="any", or form method="dialog")
  // + fallback click-outside light-dismiss for Safari where `closedBy` is unsupported.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleClose = () => {
      dialog.returnValue = "";
      onClose();
    };

    dialog.addEventListener("close", handleClose);

    // Light-dismiss fallback when native `closedBy` is missing (Safari).
    let cleanupOutside: (() => void) | undefined;
    if (typeof HTMLDialogElement !== "undefined" && !("closedBy" in HTMLDialogElement.prototype)) {
      const isOutside = (e: PointerEvent) => {
        const r = dialog.getBoundingClientRect();
        return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
      };
      let pressedOutside = false;
      const onPointerDown = (e: PointerEvent) => {
        pressedOutside = isOutside(e);
      };
      const onPointerUp = (e: PointerEvent) => {
        if (pressedOutside && isOutside(e)) {
          dialog.close();
        }
        pressedOutside = false;
      };
      dialog.addEventListener("pointerdown", onPointerDown);
      dialog.addEventListener("pointerup", onPointerUp);
      cleanupOutside = () => {
        dialog.removeEventListener("pointerdown", onPointerDown);
        dialog.removeEventListener("pointerup", onPointerUp);
      };
    }

    return () => {
      dialog.removeEventListener("close", handleClose);
      cleanupOutside?.();
    };
  }, [onClose]);

  const handleShare = () => {
    const text = formatHafezShareText(selectedVerse.verse);
    dialogRef.current?.close("share");
    onShareFal?.(text);
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      dir="rtl"
      {...({ closedby: "any" } as Record<string, string>)}
      className="yalda-fal-dialog m-auto w-[calc(100vw-2rem)] max-w-md rounded-[32px] p-0 bg-transparent text-slate-100 border-0 overflow-visible"
    >
      <div className="liquid-glass rounded-[28px] sm:rounded-[32px] p-5 sm:p-7 max-h-[calc(100dvh-2rem)] overflow-y-auto relative flex flex-col items-center gap-4 sm:gap-5 border border-amber-400/35 shadow-[0_24px_70px_rgba(0,0,0,0.85),0_0_40px_rgba(127,29,29,0.45)] emil-modal-content">
        <div className="yalda-modal-ribbon" aria-hidden="true" />

        {/* Close button (native form method="dialog" cleanly closes & returns focus to invoker) */}
        <form method="dialog" className="absolute top-4 left-4">
          <button
            type="submit"
            value="close"
            autoFocus
            className="w-8 h-8 rounded-full liquid-glass-pill text-slate-300 hover:text-white flex items-center justify-center cursor-pointer ios-press"
            aria-label="بستن فال حافظ"
          >
            <X className="w-4 h-4" />
          </button>
        </form>

        {/* Header pill */}
        <div className="flex items-center gap-2 pt-1">
          <span className="liquid-glass-pill-gold px-3.5 py-1 rounded-full text-xs font-black flex items-center gap-1.5 text-amber-200">
            <BookOpen className="w-3.5 h-3.5 text-amber-300" />
            <h1 id={titleId} className="text-xs font-black">
              فال حافظ شب یلدا
            </h1>
          </span>
        </div>

        {/* Verse Parchment Card */}
        <div className="w-full rounded-[24px] px-5 py-7 text-center relative overflow-hidden border border-amber-400/30 bg-gradient-to-b from-[#2a0e14]/92 via-[#1c090e]/94 to-[#12060a]/96 shadow-[inset_0_1px_1px_rgba(254,243,199,0.16),0_14px_34px_rgba(0,0,0,0.55)]">
          <div
            aria-hidden="true"
            className="absolute -top-16 left-1/2 -translate-x-1/2 w-52 h-36 rounded-full bg-amber-500/15 blur-3xl pointer-events-none"
          />

          <p className="relative text-[11px] font-bold text-amber-300/80 mb-4">
            به نیت یاد و راه شهدای والامقام
          </p>

          <blockquote className="relative space-y-3 py-2">
            <p className="text-base sm:text-lg font-extrabold text-amber-100 leading-loose">
              {selectedVerse.verse[0]}
            </p>
            <p className="text-base sm:text-lg font-extrabold text-amber-200 leading-loose">
              {selectedVerse.verse[1]}
            </p>
          </blockquote>

          <div className="relative mt-5 pt-3 border-t border-amber-400/20 flex items-center justify-between text-[11px] text-amber-200/75 font-semibold">
            <span>دیوان حافظ (قزوینی ـ غنی)</span>
            <span className="px-2.5 py-0.5 rounded-full bg-red-950/80 border border-amber-400/25 text-amber-300 font-bold">
              غزل {toPersianDigits(selectedVerse.ghazalNo)}
            </span>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-3 w-full">
          {onShareFal && (
            <button
              type="button"
              onClick={handleShare}
              className="flex-1 min-h-[46px] py-2.5 px-4 rounded-2xl salawat-btn text-xs font-black flex items-center justify-center gap-2 cursor-pointer ios-press touch-manipulation"
            >
              <Share2 className="w-4 h-4" />
              <span>اشتراک فال</span>
            </button>
          )}
          <form method="dialog" className={onShareFal ? "" : "w-full"}>
            <button
              type="submit"
              value="close"
              className={`${
                onShareFal ? "px-5" : "w-full"
              } min-h-[46px] py-2.5 rounded-2xl liquid-glass text-xs font-bold text-slate-200 hover:text-white flex items-center justify-center cursor-pointer ios-press`}
            >
              بستن
            </button>
          </form>
        </div>
      </div>
    </dialog>
  );
}

"use client";

import type { Palette, Slide } from "@/types";
import { SlideCanvas } from "./SlideCanvas";
import { LAYOUT_LABEL } from "./slide-layouts";

type Props = {
  slides: Slide[];
  palette: Palette;
  selectedId: string;
  onSelect: (slideId: string) => void;
};

export function SlideThumbnailList({
  slides,
  palette,
  selectedId,
  onSelect,
}: Props) {
  return (
    <div className="flex flex-col gap-2 overflow-y-auto pr-1" style={{ maxHeight: "calc(100vh - 220px)" }}>
      {slides.map((slide) => {
        const isActive = slide.slideId === selectedId;
        return (
          <button
            key={slide.slideId}
            type="button"
            onClick={() => onSelect(slide.slideId)}
            className={`group flex flex-col gap-1.5 rounded-lg border p-2 text-left transition-all ${
              isActive
                ? "border-blue-500 bg-blue-50/60 dark:bg-blue-950/30 ring-2 ring-blue-300/50"
                : "border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 hover:border-zinc-400 dark:hover:border-zinc-600"
            }`}
          >
            <div className="flex items-center justify-between text-[10px] font-mono">
              <span
                className={
                  isActive
                    ? "text-blue-700 dark:text-blue-200 font-bold"
                    : "text-zinc-500"
                }
              >
                {String(slide.slideNumber).padStart(2, "0")} ·{" "}
                {LAYOUT_LABEL[slide.layoutType]}
              </span>
              <span className="text-zinc-400 truncate max-w-[80px]">
                {slide.chapterTitle}
              </span>
            </div>
            <div className="pointer-events-none">
              <SlideCanvas slide={slide} palette={palette} />
            </div>
            <div className="text-[11px] leading-snug line-clamp-2 px-1 text-zinc-700 dark:text-zinc-300">
              {slide.headline}
            </div>
          </button>
        );
      })}
    </div>
  );
}

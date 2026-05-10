"use client";

import { useState } from "react";
import type { GenerationResult } from "@/types";
import { SlideCanvas } from "./SlideCanvas";
import { SlideThumbnailList } from "./SlideThumbnailList";
import { SlideDesignNote } from "./SlideDesignNote";
import { LAYOUT_LABEL } from "./slide-layouts";

type Props = {
  result: GenerationResult;
};

export function SlidePreviewWorkspace({ result }: Props) {
  const [selectedId, setSelectedId] = useState(
    result.slides[0]?.slideId ?? "",
  );

  // selectedId が現在の result に無い場合は先頭にフォールバック
  const selected =
    result.slides.find((s) => s.slideId === selectedId) ?? result.slides[0];
  if (!selected) return null;

  // キーボードナビゲーション
  function moveBy(delta: number) {
    const idx = result.slides.findIndex((s) => s.slideId === selected.slideId);
    const next = result.slides[Math.max(0, Math.min(result.slides.length - 1, idx + delta))];
    if (next) setSelectedId(next.slideId);
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[200px_minmax(0,1fr)_320px] gap-4">
      {/* Left: thumbnails */}
      <aside className="flex flex-col gap-2 min-w-0">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">
            スライド ({result.slides.length})
          </h3>
        </div>
        <SlideThumbnailList
          slides={result.slides}
          palette={result.theme.palette}
          selectedId={selected.slideId}
          onSelect={setSelectedId}
        />
      </aside>

      {/* Center: large canvas */}
      <section className="flex flex-col gap-3 min-w-0">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-2 text-xs">
            <span className="font-mono text-zinc-500">
              {String(selected.slideNumber).padStart(2, "0")} / {result.slides.length}
            </span>
            <span className="text-zinc-300">·</span>
            <span className="text-zinc-700 dark:text-zinc-300">
              {selected.chapterTitle}
            </span>
            <span className="text-zinc-300">·</span>
            <code className="text-[11px] text-zinc-500">
              {LAYOUT_LABEL[selected.layoutType]}
            </code>
          </div>
          <div className="flex items-center gap-1">
            <NavButton onClick={() => moveBy(-1)} disabled={selected.slideNumber === 1}>
              ← 前へ
            </NavButton>
            <NavButton
              onClick={() => moveBy(1)}
              disabled={selected.slideNumber === result.slides.length}
            >
              次へ →
            </NavButton>
          </div>
        </div>
        <div className="rounded-xl bg-zinc-100 dark:bg-zinc-900 p-4 sm:p-6">
          <SlideCanvas slide={selected} palette={result.theme.palette} />
        </div>
        <div className="text-[11px] text-zinc-500 flex items-center justify-between">
          <span>1280 × 720 (16:9)</span>
          <span className="font-mono">{selected.slideId}</span>
        </div>
      </section>

      {/* Right: design notes */}
      <aside className="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-4 min-w-0">
        <SlideDesignNote slide={selected} />
      </aside>
    </div>
  );
}

function NavButton({
  children,
  onClick,
  disabled,
}: {
  children: React.ReactNode;
  onClick: () => void;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="rounded-md border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-2.5 py-1 text-xs font-medium hover:bg-zinc-50 dark:hover:bg-zinc-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
    >
      {children}
    </button>
  );
}

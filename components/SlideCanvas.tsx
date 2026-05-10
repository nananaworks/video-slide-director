"use client";

import { useEffect, useRef, useState } from "react";
import type { Palette, Slide } from "@/types";
import { CANVAS_H, CANVAS_W } from "./slide-layouts/SlideFrame";
import { SlideLayoutRouter } from "./slide-layouts";

type Props = {
  slide: Slide;
  palette: Palette;
  className?: string;
};

export function SlideCanvas({ slide, palette, className }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);

  useEffect(() => {
    const node = containerRef.current;
    if (!node) return;
    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = entry.contentRect.width;
        if (w > 0) setScale(w / CANVAS_W);
      }
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={containerRef}
      className={className}
      style={{
        position: "relative",
        width: "100%",
        aspectRatio: `${CANVAS_W} / ${CANVAS_H}`,
        overflow: "hidden",
        borderRadius: 16,
        background: palette.bg,
        boxShadow:
          "0 1px 0 rgba(15, 26, 54, 0.04), 0 16px 48px rgba(15, 26, 54, 0.10)",
      }}
    >
      <div
        style={{
          width: CANVAS_W,
          height: CANVAS_H,
          transform: `scale(${scale})`,
          transformOrigin: "top left",
          willChange: "transform",
        }}
      >
        <SlideLayoutRouter slide={slide} palette={palette} />
      </div>
    </div>
  );
}

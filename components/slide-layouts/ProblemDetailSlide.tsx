"use client";

import type { Palette, Slide, SlideKeyPoint } from "@/types";
import {
  AccentBar,
  CANVAS_W,
  ChapterLabel,
  PADDING,
  SlideFrame,
  hexAlpha,
} from "./SlideFrame";

export function ProblemDetailSlide({
  slide,
  palette,
}: {
  slide: Slide;
  palette: Palette;
}) {
  const points = (slide.keyPoints ?? []).slice(0, 3);
  // 3枚に揃える（足りない場合は埋めない、空白で広めに表示）
  const cardCount = points.length;
  const cardWidth =
    cardCount === 3
      ? (CANVAS_W - PADDING * 2 - 32 * 2) / 3
      : cardCount === 2
        ? (CANVAS_W - PADDING * 2 - 32) / 2
        : CANVAS_W - PADDING * 2;

  return (
    <SlideFrame palette={palette}>
      <ChapterLabel slide={slide} palette={palette} />

      {/* headline area */}
      <div
        style={{
          position: "absolute",
          left: PADDING,
          top: 100,
          right: PADDING,
          display: "flex",
          flexDirection: "column",
          gap: 16,
        }}
      >
        <AccentBar palette={palette} width={48} height={5} />
        <h2
          style={{
            fontSize: 48,
            fontWeight: 900,
            lineHeight: 1.2,
            color: palette.primary,
            margin: 0,
          }}
        >
          {slide.headline}
        </h2>
        {slide.supportText && (
          <p
            style={{
              fontSize: 20,
              color: palette.textMuted,
              lineHeight: 1.6,
              margin: 0,
              maxWidth: 880,
            }}
          >
            {slide.supportText}
          </p>
        )}
      </div>

      {/* cards */}
      <div
        style={{
          position: "absolute",
          left: PADDING,
          right: PADDING,
          bottom: 80,
          display: "flex",
          gap: 32,
          justifyContent: "flex-start",
        }}
      >
        {points.map((p, i) => (
          <Card key={i} palette={palette} point={p} index={i} width={cardWidth} />
        ))}
      </div>
    </SlideFrame>
  );
}

function Card({
  palette,
  point,
  index,
  width,
}: {
  palette: Palette;
  point: SlideKeyPoint;
  index: number;
  width: number;
}) {
  return (
    <div
      style={{
        width,
        height: 320,
        background: palette.bgSoft,
        borderRadius: 16,
        position: "relative",
        padding: 28,
        display: "flex",
        flexDirection: "column",
        gap: 18,
        borderLeft: `6px solid ${index === 0 ? palette.highlight : palette.accent}`,
        boxShadow: `0 1px 0 ${palette.border}`,
      }}
    >
      <div
        style={{
          width: 56,
          height: 56,
          borderRadius: 999,
          background: palette.accent,
          color: "#FFFFFF",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: 22,
          fontWeight: 900,
          letterSpacing: "0.05em",
        }}
      >
        {point.icon ?? String(index + 1).padStart(2, "0")}
      </div>
      <div
        style={{
          fontSize: 26,
          fontWeight: 800,
          color: palette.primary,
          lineHeight: 1.3,
        }}
      >
        {point.label}
      </div>
      {point.description && (
        <div
          style={{
            fontSize: 18,
            lineHeight: 1.65,
            color: palette.textMuted,
          }}
        >
          {point.description}
        </div>
      )}
      <div
        style={{
          position: "absolute",
          right: 18,
          bottom: 18,
          width: 44,
          height: 44,
          borderRadius: 999,
          background: hexAlpha(palette.highlight, 0.08),
        }}
      />
    </div>
  );
}

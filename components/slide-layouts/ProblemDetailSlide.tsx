"use client";

import type { Palette, Slide, SlideKeyPoint } from "@/types";
import {
  CANVAS_H,
  CANVAS_W,
  ChapterLabel,
  PADDING,
  SlideFrame,
  hexAlpha,
} from "./SlideFrame";

// Use a single "warning" hue across all problem cards regardless of tone palette,
// so the cards feel consistently like an LP "課題" section.
const WARN_COLOR = "#E11D48"; // rose-600

export function ProblemDetailSlide({
  slide,
  palette,
}: {
  slide: Slide;
  palette: Palette;
}) {
  const points = (slide.keyPoints ?? []).slice(0, 3);
  const cardCount = Math.max(points.length, 1);
  const gap = 28;
  const cardWidth =
    cardCount === 3
      ? (CANVAS_W - PADDING * 2 - gap * 2) / 3
      : cardCount === 2
        ? (CANVAS_W - PADDING * 2 - gap) / 2
        : CANVAS_W - PADDING * 2;

  return (
    <SlideFrame palette={palette}>
      {/* Soft tinted background so the cards do not float on white */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: `linear-gradient(180deg, ${palette.bgSoft} 0%, ${palette.bg} 100%)`,
        }}
      />
      {/* Decorative warning glow top-right */}
      <div
        style={{
          position: "absolute",
          right: -180,
          top: -180,
          width: 540,
          height: 540,
          borderRadius: "50%",
          background: `radial-gradient(circle at center, ${hexAlpha(WARN_COLOR, 0.1)} 0%, transparent 70%)`,
        }}
      />

      <ChapterLabel slide={slide} palette={palette} />

      {/* Eyebrow + headline */}
      <div
        style={{
          position: "absolute",
          left: PADDING,
          top: 80,
          right: PADDING,
          display: "flex",
          flexDirection: "column",
          gap: 12,
        }}
      >
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 10,
            alignSelf: "flex-start",
            padding: "6px 14px",
            background: hexAlpha(WARN_COLOR, 0.12),
            color: WARN_COLOR,
            borderRadius: 6,
            fontSize: 14,
            fontWeight: 900,
            letterSpacing: "0.2em",
          }}
        >
          ⚠ よくある課題
        </div>
        <h2
          style={{
            fontSize: 56,
            fontWeight: 900,
            lineHeight: 1.18,
            color: palette.primary,
            margin: 0,
            letterSpacing: "-0.01em",
          }}
        >
          {slide.headline}
        </h2>
        {slide.supportText && (
          <p
            style={{
              fontSize: 19,
              color: palette.textMuted,
              lineHeight: 1.65,
              margin: 0,
              maxWidth: 920,
            }}
          >
            {slide.supportText}
          </p>
        )}
      </div>

      {/* Cards */}
      <div
        style={{
          position: "absolute",
          left: PADDING,
          right: PADDING,
          bottom: 52,
          display: "flex",
          gap,
          justifyContent: "flex-start",
        }}
      >
        {points.map((p, i) => (
          <Card
            key={i}
            palette={palette}
            point={p}
            index={i}
            width={cardWidth}
          />
        ))}
        {points.length === 0 && (
          <div
            style={{
              width: cardWidth,
              height: 340,
              background: palette.bg,
              borderRadius: 16,
              border: `1px dashed ${palette.border}`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: palette.textMuted,
              fontSize: 16,
            }}
          >
            原稿から課題が抽出できませんでした
          </div>
        )}
      </div>

      {/* Suppress unused warning */}
      <span style={{ display: "none" }}>{CANVAS_H}</span>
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
        height: 348,
        background: palette.bg,
        borderRadius: 18,
        position: "relative",
        padding: 30,
        paddingTop: 36,
        display: "flex",
        flexDirection: "column",
        gap: 16,
        border: `1px solid ${hexAlpha(WARN_COLOR, 0.18)}`,
        boxShadow: `0 12px 32px ${hexAlpha(palette.primary, 0.08)}, 0 2px 8px ${hexAlpha(WARN_COLOR, 0.06)}`,
        overflow: "hidden",
      }}
    >
      {/* Top warning bar */}
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          right: 0,
          height: 6,
          background: `linear-gradient(90deg, ${WARN_COLOR} 0%, ${hexAlpha(WARN_COLOR, 0.6)} 100%)`,
        }}
      />

      {/* Big number watermark */}
      <div
        style={{
          position: "absolute",
          right: 14,
          bottom: -12,
          fontSize: 160,
          fontWeight: 900,
          color: hexAlpha(WARN_COLOR, 0.08),
          lineHeight: 0.85,
          letterSpacing: "-0.04em",
          fontVariantNumeric: "tabular-nums",
        }}
      >
        {String(index + 1).padStart(2, "0")}
      </div>

      {/* Issue badge */}
      <div
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: 8,
          padding: "5px 12px",
          background: hexAlpha(WARN_COLOR, 0.12),
          color: WARN_COLOR,
          borderRadius: 999,
          fontSize: 13,
          fontWeight: 800,
          letterSpacing: "0.16em",
          alignSelf: "flex-start",
        }}
      >
        ISSUE 0{index + 1}
      </div>

      <div
        style={{
          fontSize: 32,
          fontWeight: 900,
          color: palette.primary,
          lineHeight: 1.25,
          letterSpacing: "-0.01em",
          position: "relative",
          zIndex: 1,
        }}
      >
        {point.label}
      </div>
      {point.description && (
        <div
          style={{
            fontSize: 19,
            lineHeight: 1.65,
            color: palette.textMuted,
            position: "relative",
            zIndex: 1,
          }}
        >
          {point.description}
        </div>
      )}

      {/* Pain icon at bottom-left */}
      <div
        style={{
          marginTop: "auto",
          display: "flex",
          alignItems: "center",
          gap: 8,
          color: WARN_COLOR,
          fontSize: 13,
          fontWeight: 800,
          letterSpacing: "0.12em",
          position: "relative",
          zIndex: 1,
        }}
      >
        <span
          style={{
            width: 22,
            height: 22,
            borderRadius: "50%",
            background: WARN_COLOR,
            color: "#FFFFFF",
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 13,
            fontWeight: 900,
          }}
        >
          !
        </span>
        現場の声
      </div>
    </div>
  );
}

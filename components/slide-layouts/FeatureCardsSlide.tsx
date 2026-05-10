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

export function FeatureCardsSlide({
  slide,
  palette,
}: {
  slide: Slide;
  palette: Palette;
}) {
  const points = (slide.keyPoints ?? []).slice(0, 3);
  const cardWidth =
    points.length > 0
      ? (CANVAS_W - PADDING * 2 - 32 * (points.length - 1)) / points.length
      : 320;

  return (
    <SlideFrame palette={palette}>
      <ChapterLabel slide={slide} palette={palette} />

      <div
        style={{
          position: "absolute",
          left: PADDING,
          top: 100,
          right: PADDING,
          display: "flex",
          flexDirection: "column",
          gap: 14,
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
            }}
          >
            {slide.supportText}
          </p>
        )}
      </div>

      <div
        style={{
          position: "absolute",
          left: PADDING,
          right: PADDING,
          bottom: 90,
          display: "flex",
          gap: 32,
        }}
      >
        {points.map((p, i) => (
          <FeatureCard
            key={i}
            palette={palette}
            point={p}
            width={cardWidth}
            highlight={i === 0}
          />
        ))}
      </div>
    </SlideFrame>
  );
}

function FeatureCard({
  palette,
  point,
  width,
  highlight,
}: {
  palette: Palette;
  point: SlideKeyPoint;
  width: number;
  highlight?: boolean;
}) {
  return (
    <div
      style={{
        width,
        height: 340,
        background: palette.bg,
        border: `1px solid ${palette.border}`,
        borderRadius: 16,
        padding: 28,
        display: "flex",
        flexDirection: "column",
        gap: 18,
        position: "relative",
        boxShadow: `0 6px 18px ${hexAlpha(palette.primary, 0.06)}`,
      }}
    >
      {/* top accent bar */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 24,
          right: 24,
          height: 5,
          background: highlight ? palette.highlight : palette.accent,
          borderRadius: 999,
        }}
      />

      <div
        style={{
          width: 76,
          height: 76,
          borderRadius: 999,
          background: hexAlpha(palette.accent, 0.12),
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: 32,
          color: palette.accent,
          fontWeight: 900,
        }}
      >
        {point.icon ?? "★"}
      </div>

      <div
        style={{
          fontSize: 30,
          fontWeight: 900,
          color: palette.primary,
          lineHeight: 1.25,
        }}
      >
        {point.label}
      </div>
      {point.description && (
        <div
          style={{
            fontSize: 17,
            lineHeight: 1.7,
            color: palette.textMuted,
          }}
        >
          {point.description}
        </div>
      )}
    </div>
  );
}

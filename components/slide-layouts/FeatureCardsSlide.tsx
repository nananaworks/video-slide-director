"use client";

import type { Palette, Slide, SlideKeyPoint } from "@/types";
import {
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
  const gap = 28;
  const cardWidth =
    points.length > 0
      ? (CANVAS_W - PADDING * 2 - gap * (points.length - 1)) / points.length
      : 320;

  return (
    <SlideFrame palette={palette}>
      {/* Tinted background */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: `linear-gradient(180deg, ${palette.bg} 0%, ${palette.bgSoft} 100%)`,
        }}
      />
      <div
        style={{
          position: "absolute",
          right: -160,
          top: -160,
          width: 480,
          height: 480,
          borderRadius: "50%",
          background: `radial-gradient(circle at center, ${hexAlpha(palette.accent, 0.12)} 0%, transparent 65%)`,
        }}
      />

      <ChapterLabel slide={slide} palette={palette} />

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
            background: hexAlpha(palette.accent, 0.12),
            color: palette.accent,
            borderRadius: 6,
            fontSize: 13,
            fontWeight: 900,
            letterSpacing: "0.22em",
          }}
        >
          ▸ KEY FEATURES
        </div>
        <h2
          style={{
            fontSize: 54,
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
          bottom: 56,
          display: "flex",
          gap,
        }}
      >
        {points.map((p, i) => (
          <FeatureCard
            key={i}
            palette={palette}
            point={p}
            width={cardWidth}
            highlight={i === 0}
            index={i}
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
  index,
}: {
  palette: Palette;
  point: SlideKeyPoint;
  width: number;
  highlight?: boolean;
  index: number;
}) {
  return (
    <div
      style={{
        width,
        height: 360,
        background: highlight
          ? `linear-gradient(160deg, ${palette.primary} 0%, ${palette.accent} 100%)`
          : palette.bg,
        color: highlight ? "#FFFFFF" : palette.primary,
        border: highlight ? "none" : `1px solid ${palette.border}`,
        borderRadius: 18,
        padding: 30,
        display: "flex",
        flexDirection: "column",
        gap: 18,
        position: "relative",
        boxShadow: highlight
          ? `0 16px 38px ${hexAlpha(palette.accent, 0.32)}`
          : `0 8px 24px ${hexAlpha(palette.primary, 0.08)}`,
        overflow: "hidden",
      }}
    >
      {/* Top accent bar (only on non-highlight cards) */}
      {!highlight && (
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            height: 5,
            background: `linear-gradient(90deg, ${palette.accent} 0%, ${palette.highlight} 100%)`,
          }}
        />
      )}

      {/* Big index watermark */}
      <div
        style={{
          position: "absolute",
          right: 18,
          bottom: -10,
          fontSize: 150,
          fontWeight: 900,
          color: highlight
            ? hexAlpha("#FFFFFF", 0.13)
            : hexAlpha(palette.accent, 0.07),
          lineHeight: 0.85,
          letterSpacing: "-0.04em",
          fontVariantNumeric: "tabular-nums",
        }}
      >
        {String(index + 1).padStart(2, "0")}
      </div>

      <div
        style={{
          width: 72,
          height: 72,
          borderRadius: 999,
          background: highlight ? hexAlpha("#FFFFFF", 0.2) : hexAlpha(palette.accent, 0.14),
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: 30,
          color: highlight ? "#FFFFFF" : palette.accent,
          fontWeight: 900,
          position: "relative",
          zIndex: 1,
        }}
      >
        {point.icon ?? "★"}
      </div>

      <div
        style={{
          fontSize: 30,
          fontWeight: 900,
          color: highlight ? "#FFFFFF" : palette.primary,
          lineHeight: 1.25,
          position: "relative",
          zIndex: 1,
          letterSpacing: "-0.005em",
        }}
      >
        {point.label}
      </div>
      {point.description && (
        <div
          style={{
            fontSize: 16,
            lineHeight: 1.7,
            color: highlight ? hexAlpha("#FFFFFF", 0.88) : palette.textMuted,
            position: "relative",
            zIndex: 1,
          }}
        >
          {point.description}
        </div>
      )}

      {highlight && (
        <div
          style={{
            marginTop: "auto",
            display: "inline-flex",
            alignItems: "center",
            gap: 8,
            fontSize: 13,
            color: hexAlpha("#FFFFFF", 0.95),
            fontWeight: 800,
            letterSpacing: "0.18em",
            position: "relative",
            zIndex: 1,
          }}
        >
          ▸ BEST FEATURE
        </div>
      )}
    </div>
  );
}

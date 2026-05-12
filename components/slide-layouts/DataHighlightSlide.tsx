"use client";

import type { Palette, Slide } from "@/types";
import {
  CANVAS_H,
  CANVAS_W,
  ChapterLabel,
  PADDING,
  SlideFrame,
  hexAlpha,
} from "./SlideFrame";

export function DataHighlightSlide({
  slide,
  palette,
}: {
  slide: Slide;
  palette: Palette;
}) {
  const value = slide.metric?.value ?? "—";
  const unit = slide.metric?.unit ?? "";
  const label = slide.metric?.label ?? slide.headline;
  // Auto-shrink huge values (e.g., 4-digit numbers) so they fit the canvas.
  const digits = value.replace(/[^0-9]/g, "").length;
  const valueFontSize = digits >= 4 ? 260 : digits === 3 ? 300 : 340;

  return (
    <SlideFrame palette={palette}>
      {/* Tinted background to avoid stark white */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: `linear-gradient(180deg, ${palette.bgSoft} 0%, ${palette.bg} 100%)`,
        }}
      />
      {/* Decorative rings */}
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: "50%",
          width: 900,
          height: 900,
          transform: "translate(-50%, -50%)",
          borderRadius: "50%",
          border: `1px solid ${hexAlpha(palette.accent, 0.12)}`,
        }}
      />
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: "50%",
          width: 700,
          height: 700,
          transform: "translate(-50%, -50%)",
          borderRadius: "50%",
          border: `2px solid ${hexAlpha(palette.accent, 0.16)}`,
        }}
      />
      {/* Glow */}
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: "55%",
          transform: "translate(-50%, -50%)",
          width: 700,
          height: 700,
          borderRadius: "50%",
          background: `radial-gradient(circle at center, ${hexAlpha(palette.accent, 0.18)} 0%, transparent 70%)`,
        }}
      />

      <ChapterLabel slide={slide} palette={palette} align="center" />

      {/* Top eyebrow */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 90,
          textAlign: "center",
          fontSize: 14,
          color: palette.accent,
          fontWeight: 900,
          letterSpacing: "0.3em",
        }}
      >
        ▸ KEY METRIC{slide.accentText ? ` · ${slide.accentText.toUpperCase()}` : ""}
      </div>

      {/* Headline */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 132,
          textAlign: "center",
          padding: "0 80px",
        }}
      >
        <h2
          style={{
            fontSize: 44,
            fontWeight: 900,
            lineHeight: 1.2,
            color: palette.primary,
            margin: 0,
            letterSpacing: "-0.005em",
          }}
        >
          {slide.headline}
        </h2>
      </div>

      {/* Giant value */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 200,
          display: "flex",
          alignItems: "baseline",
          justifyContent: "center",
          gap: 16,
        }}
      >
        <span
          style={{
            fontSize: valueFontSize,
            fontWeight: 900,
            color: palette.accent,
            lineHeight: 0.92,
            letterSpacing: "-0.05em",
            fontVariantNumeric: "tabular-nums",
            textShadow: `0 6px 30px ${hexAlpha(palette.accent, 0.18)}`,
          }}
        >
          {value}
        </span>
        {unit && (
          <span
            style={{
              fontSize: Math.round(valueFontSize * 0.36),
              fontWeight: 900,
              color: palette.primary,
              letterSpacing: "-0.01em",
              lineHeight: 1,
            }}
          >
            {unit}
          </span>
        )}
      </div>

      {/* Label pill below */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 540,
          display: "flex",
          justifyContent: "center",
        }}
      >
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 12,
            padding: "14px 26px",
            background: palette.primary,
            color: "#FFFFFF",
            borderRadius: 999,
            fontSize: 22,
            fontWeight: 900,
            letterSpacing: "0.04em",
            boxShadow: `0 12px 28px ${hexAlpha(palette.primary, 0.22)}`,
          }}
        >
          <span
            style={{
              width: 8,
              height: 8,
              borderRadius: 999,
              background: palette.highlight,
            }}
          />
          {label}
        </div>
      </div>

      {/* Support text */}
      {slide.supportText && (
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: 610,
            textAlign: "center",
            padding: "0 120px",
            fontSize: 17,
            color: palette.textMuted,
            lineHeight: 1.7,
          }}
        >
          {slide.supportText}
        </div>
      )}

      {/* Bottom-left badge */}
      <div
        style={{
          position: "absolute",
          left: PADDING,
          bottom: 36,
          fontSize: 12,
          color: palette.textMuted,
          letterSpacing: "0.22em",
          fontWeight: 700,
        }}
      >
        DATA · {String(slide.slideNumber).padStart(2, "0")} / —
      </div>
      {/* Suppress unused warnings */}
      <span style={{ display: "none" }}>
        {CANVAS_H}
        {CANVAS_W}
      </span>
    </SlideFrame>
  );
}

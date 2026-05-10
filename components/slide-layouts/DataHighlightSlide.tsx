"use client";

import type { Palette, Slide } from "@/types";
import {
  AccentBar,
  CANVAS_H,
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

  return (
    <SlideFrame palette={palette}>
      <ChapterLabel slide={slide} palette={palette} />

      {/* left text */}
      <div
        style={{
          position: "absolute",
          left: PADDING,
          top: 140,
          width: 540,
          display: "flex",
          flexDirection: "column",
          gap: 20,
        }}
      >
        <AccentBar palette={palette} width={48} height={5} />
        <h2
          style={{
            fontSize: 44,
            fontWeight: 900,
            lineHeight: 1.22,
            color: palette.primary,
            margin: 0,
          }}
        >
          {slide.headline}
        </h2>
        {slide.supportText && (
          <p
            style={{
              fontSize: 19,
              color: palette.textMuted,
              lineHeight: 1.7,
              margin: 0,
            }}
          >
            {slide.supportText}
          </p>
        )}
        {slide.accentText && (
          <div
            style={{
              fontSize: 13,
              color: palette.accent,
              fontWeight: 800,
              letterSpacing: "0.2em",
              marginTop: 8,
            }}
          >
            ▸ {slide.accentText.toUpperCase()}
          </div>
        )}
      </div>

      {/* right metric */}
      <div
        style={{
          position: "absolute",
          right: PADDING,
          top: 110,
          width: 600,
          height: CANVAS_H - 110 - 90,
          background: hexAlpha(palette.accent, 0.06),
          borderRadius: 24,
          border: `1px solid ${hexAlpha(palette.accent, 0.18)}`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          flexDirection: "column",
          gap: 12,
        }}
      >
        {/* decoration ring */}
        <div
          style={{
            position: "absolute",
            width: 360,
            height: 360,
            borderRadius: "50%",
            border: `2px solid ${hexAlpha(palette.accent, 0.18)}`,
          }}
        />
        <div
          style={{
            position: "absolute",
            width: 460,
            height: 460,
            borderRadius: "50%",
            border: `1px solid ${hexAlpha(palette.accent, 0.1)}`,
          }}
        />

        <div
          style={{
            display: "flex",
            alignItems: "baseline",
            gap: 8,
            position: "relative",
            zIndex: 1,
          }}
        >
          <span
            style={{
              fontSize: 220,
              fontWeight: 900,
              color: palette.accent,
              lineHeight: 0.9,
              letterSpacing: "-0.04em",
              fontVariantNumeric: "tabular-nums",
            }}
          >
            {value}
          </span>
          {unit && (
            <span
              style={{
                fontSize: 70,
                fontWeight: 800,
                color: palette.primary,
                letterSpacing: "-0.01em",
              }}
            >
              {unit}
            </span>
          )}
        </div>
        <div
          style={{
            fontSize: 22,
            fontWeight: 700,
            color: palette.primary,
            letterSpacing: "0.04em",
            marginTop: 8,
            position: "relative",
            zIndex: 1,
          }}
        >
          {label}
        </div>
      </div>

      {/* bottom-left badge */}
      <div
        style={{
          position: "absolute",
          left: PADDING,
          bottom: 56,
          fontSize: 13,
          color: palette.textMuted,
          letterSpacing: "0.18em",
          fontWeight: 700,
        }}
      >
        KEY METRIC · {String(slide.slideNumber).padStart(2, "0")} / —
      </div>
    </SlideFrame>
  );
}

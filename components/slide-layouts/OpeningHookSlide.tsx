"use client";

import type { Palette, Slide } from "@/types";
import {
  AccentBar,
  CANVAS_W,
  ChapterLabel,
  PADDING,
  SlideFrame,
  hexAlpha,
} from "./SlideFrame";

export function OpeningHookSlide({
  slide,
  palette,
}: {
  slide: Slide;
  palette: Palette;
}) {
  return (
    <SlideFrame palette={palette}>
      {/* Background decoration: large soft circle */}
      <div
        style={{
          position: "absolute",
          right: -180,
          bottom: -180,
          width: 720,
          height: 720,
          borderRadius: "50%",
          background: hexAlpha(palette.primary, 0.06),
        }}
      />
      <div
        style={{
          position: "absolute",
          right: 80,
          top: 80,
          width: 320,
          height: 320,
          borderRadius: "50%",
          border: `2px solid ${hexAlpha(palette.accent, 0.2)}`,
        }}
      />
      {/* Big "?" mark watermark */}
      <div
        style={{
          position: "absolute",
          right: 130,
          top: 110,
          fontSize: 360,
          fontWeight: 900,
          color: hexAlpha(palette.accent, 0.12),
          lineHeight: 1,
        }}
      >
        ?
      </div>

      <ChapterLabel slide={slide} palette={palette} />

      <div
        style={{
          position: "absolute",
          left: PADDING,
          top: 180,
          width: CANVAS_W - PADDING * 2 - 200,
          display: "flex",
          flexDirection: "column",
          gap: 28,
        }}
      >
        <AccentBar palette={palette} width={64} height={6} />
        <h2
          style={{
            fontSize: 84,
            fontWeight: 900,
            lineHeight: 1.18,
            letterSpacing: "-0.01em",
            color: palette.primary,
            margin: 0,
          }}
        >
          {slide.headline}
        </h2>
        {slide.supportText && (
          <p
            style={{
              fontSize: 28,
              lineHeight: 1.7,
              color: palette.textMuted,
              fontWeight: 500,
              margin: 0,
              maxWidth: 820,
            }}
          >
            {slide.supportText}
          </p>
        )}
      </div>

      {slide.accentText && (
        <div
          style={{
            position: "absolute",
            left: PADDING,
            bottom: 56,
            fontSize: 16,
            color: palette.accent,
            fontWeight: 700,
            letterSpacing: "0.16em",
          }}
        >
          ▸ {slide.accentText.toUpperCase()}
        </div>
      )}

      <div
        style={{
          position: "absolute",
          right: PADDING,
          bottom: 56,
          fontSize: 14,
          color: palette.textMuted,
          letterSpacing: "0.18em",
          fontWeight: 600,
        }}
      >
        OPENING — {String(slide.slideNumber).padStart(2, "0")} / —
      </div>

      {/* Top primary stripe */}
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: CANVAS_W,
          height: 6,
          background: palette.primary,
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 6,
          width: 220,
          height: 4,
          background: palette.accent,
        }}
      />
    </SlideFrame>
  );
}

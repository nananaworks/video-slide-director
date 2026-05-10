"use client";

import type { Palette, Slide } from "@/types";
import {
  AccentBar,
  CANVAS_H,
  ChapterLabel,
  PADDING,
  Pill,
  SlideFrame,
  hexAlpha,
} from "./SlideFrame";

export function SolutionIntroSlide({
  slide,
  palette,
}: {
  slide: Slide;
  palette: Palette;
}) {
  return (
    <SlideFrame palette={palette}>
      <ChapterLabel slide={slide} palette={palette} />

      {/* Left text */}
      <div
        style={{
          position: "absolute",
          left: PADDING,
          top: 140,
          width: 600,
          display: "flex",
          flexDirection: "column",
          gap: 26,
        }}
      >
        <AccentBar palette={palette} width={48} height={5} />
        <h2
          style={{
            fontSize: 60,
            fontWeight: 900,
            lineHeight: 1.18,
            color: palette.primary,
            margin: 0,
            letterSpacing: "-0.005em",
          }}
        >
          {slide.headline}
        </h2>
        {slide.bodyText && (
          <p
            style={{
              fontSize: 22,
              color: palette.text,
              lineHeight: 1.75,
              margin: 0,
            }}
          >
            {slide.bodyText}
          </p>
        )}
        {slide.accentText && (
          <div style={{ marginTop: 12 }}>
            <Pill palette={palette} variant="soft">
              {slide.accentText}
            </Pill>
          </div>
        )}
      </div>

      {/* Right visual */}
      <div
        style={{
          position: "absolute",
          right: PADDING,
          top: 110,
          width: 540,
          height: CANVAS_H - 110 - 80,
          borderRadius: 20,
          background: hexAlpha(palette.primary, 0.06),
          border: `1px solid ${palette.border}`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          flexDirection: "column",
          gap: 16,
        }}
      >
        <div
          style={{
            width: 360,
            height: 240,
            borderRadius: 18,
            background: hexAlpha(palette.primary, 0.18),
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 22,
            color: palette.primary,
            fontWeight: 700,
            letterSpacing: "0.06em",
          }}
        >
          PRODUCT VISUAL
        </div>
        {slide.visualIdea && (
          <div
            style={{
              fontSize: 14,
              color: palette.textMuted,
              maxWidth: 460,
              textAlign: "center",
              lineHeight: 1.6,
              padding: "0 24px",
            }}
          >
            {slide.visualIdea}
          </div>
        )}
      </div>

      {/* Top stripe */}
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: 320,
          height: 6,
          background: palette.accent,
        }}
      />
    </SlideFrame>
  );
}

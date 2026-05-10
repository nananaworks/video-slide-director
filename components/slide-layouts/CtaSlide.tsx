"use client";

import type { Palette, Slide } from "@/types";
import {
  AccentBar,
  ChapterLabel,
  SlideFrame,
  hexAlpha,
} from "./SlideFrame";

export function CtaSlide({
  slide,
  palette,
}: {
  slide: Slide;
  palette: Palette;
}) {
  return (
    <SlideFrame palette={palette}>
      <ChapterLabel slide={slide} palette={palette} align="center" />

      {/* Background ring decorations */}
      <div
        style={{
          position: "absolute",
          left: -200,
          top: -200,
          width: 600,
          height: 600,
          borderRadius: "50%",
          background: hexAlpha(palette.accent, 0.05),
        }}
      />
      <div
        style={{
          position: "absolute",
          right: -200,
          bottom: -200,
          width: 600,
          height: 600,
          borderRadius: "50%",
          background: hexAlpha(palette.primary, 0.06),
        }}
      />

      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 150,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 26,
          padding: "0 80px",
        }}
      >
        <AccentBar palette={palette} width={64} height={6} />
        <h2
          style={{
            fontSize: 64,
            fontWeight: 900,
            color: palette.primary,
            margin: 0,
            textAlign: "center",
            lineHeight: 1.2,
            maxWidth: 1000,
            letterSpacing: "-0.005em",
          }}
        >
          {slide.headline}
        </h2>
        {slide.supportText && (
          <p
            style={{
              fontSize: 22,
              color: palette.textMuted,
              margin: 0,
              textAlign: "center",
              lineHeight: 1.7,
              maxWidth: 820,
            }}
          >
            {slide.supportText}
          </p>
        )}
      </div>

      {/* CTA button */}
      {slide.ctaText && (
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: 470,
            display: "flex",
            justifyContent: "center",
          }}
        >
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 18,
              padding: "22px 56px",
              background: palette.highlight,
              color: "#FFFFFF",
              borderRadius: 14,
              fontSize: 28,
              fontWeight: 900,
              letterSpacing: "0.02em",
              boxShadow: `0 12px 30px ${hexAlpha(palette.highlight, 0.32)}`,
            }}
          >
            {slide.ctaText}
            <span style={{ fontSize: 24 }}>→</span>
          </div>
        </div>
      )}

      {slide.accentText && (
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            bottom: 90,
            textAlign: "center",
            fontSize: 14,
            color: palette.textMuted,
            letterSpacing: "0.18em",
            fontWeight: 700,
          }}
        >
          {slide.accentText.toUpperCase()}
        </div>
      )}

      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 50,
          textAlign: "center",
          fontSize: 13,
          color: palette.textMuted,
          fontWeight: 600,
          letterSpacing: "0.06em",
        }}
      >
        ※ お問い合わせ先・URL は制作時に差し替え
      </div>
    </SlideFrame>
  );
}

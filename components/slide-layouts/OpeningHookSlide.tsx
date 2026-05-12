"use client";

import type { Palette, Slide } from "@/types";
import {
  AccentBar,
  CANVAS_H,
  CANVAS_W,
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
      {/* Photo-style background: gradient simulating a hero photograph with
          dark overlay to ensure headline contrast. */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: `linear-gradient(135deg, ${darken(palette.primary, 0.1)} 0%, ${palette.primary} 55%, ${darken(palette.accent, 0.2)} 100%)`,
        }}
      />
      {/* Soft photographic vignette */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: `radial-gradient(ellipse at 30% 40%, ${hexAlpha("#FFFFFF", 0.12)} 0%, transparent 55%), radial-gradient(ellipse at 80% 90%, ${hexAlpha("#000000", 0.35)} 0%, transparent 60%)`,
        }}
      />
      {/* Subtle grid lines for editorial look */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage: `linear-gradient(${hexAlpha("#FFFFFF", 0.04)} 1px, transparent 1px), linear-gradient(90deg, ${hexAlpha("#FFFFFF", 0.04)} 1px, transparent 1px)`,
          backgroundSize: "80px 80px",
          mixBlendMode: "screen",
        }}
      />
      {/* Bottom dark gradient for text legibility */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 0,
          height: 480,
          background: `linear-gradient(180deg, transparent 0%, ${hexAlpha("#000000", 0.55)} 100%)`,
        }}
      />

      {/* Top chapter label on dark */}
      <div
        style={{
          position: "absolute",
          top: 40,
          left: PADDING,
          display: "flex",
          gap: 14,
          alignItems: "center",
        }}
      >
        <span
          style={{
            fontSize: 14,
            fontWeight: 800,
            color: palette.highlight,
            letterSpacing: "0.22em",
          }}
        >
          {String(slide.slideNumber).padStart(2, "0")}
        </span>
        <span
          style={{ width: 28, height: 2, background: hexAlpha("#FFFFFF", 0.45) }}
        />
        <span
          style={{
            fontSize: 14,
            color: hexAlpha("#FFFFFF", 0.85),
            letterSpacing: "0.12em",
            fontWeight: 600,
          }}
        >
          {slide.chapterTitle}
        </span>
      </div>

      {/* Big eyebrow tag */}
      <div
        style={{
          position: "absolute",
          left: PADDING,
          top: 220,
          display: "inline-flex",
          alignItems: "center",
          gap: 10,
          padding: "10px 18px",
          background: palette.highlight,
          color: "#FFFFFF",
          borderRadius: 6,
          fontSize: 16,
          fontWeight: 900,
          letterSpacing: "0.16em",
          boxShadow: `0 8px 20px ${hexAlpha(palette.highlight, 0.4)}`,
        }}
      >
        OPENING
      </div>

      {/* Headline area */}
      <div
        style={{
          position: "absolute",
          left: PADDING,
          top: 285,
          width: CANVAS_W - PADDING * 2 - 60,
          display: "flex",
          flexDirection: "column",
          gap: 24,
        }}
      >
        <h2
          style={{
            fontSize: 96,
            fontWeight: 900,
            lineHeight: 1.12,
            letterSpacing: "-0.015em",
            color: "#FFFFFF",
            margin: 0,
            textShadow: `0 4px 32px ${hexAlpha("#000000", 0.35)}`,
            maxWidth: 1120,
          }}
        >
          {slide.headline}
        </h2>
        <AccentBar palette={palette} width={80} height={6} color={palette.highlight} />
        {slide.supportText && (
          <p
            style={{
              fontSize: 26,
              lineHeight: 1.65,
              color: hexAlpha("#FFFFFF", 0.92),
              fontWeight: 500,
              margin: 0,
              maxWidth: 880,
            }}
          >
            {slide.supportText}
          </p>
        )}
      </div>

      {/* Footer bar */}
      <div
        style={{
          position: "absolute",
          left: PADDING,
          bottom: 44,
          display: "flex",
          alignItems: "center",
          gap: 16,
          color: hexAlpha("#FFFFFF", 0.85),
          fontSize: 13,
          letterSpacing: "0.2em",
          fontWeight: 700,
        }}
      >
        <span
          style={{
            display: "inline-block",
            width: 10,
            height: 10,
            background: palette.highlight,
            borderRadius: 999,
          }}
        />
        {slide.accentText ? slide.accentText.toUpperCase() : "VIDEO SLIDE DECK"}
      </div>

      <div
        style={{
          position: "absolute",
          right: PADDING,
          bottom: 44,
          fontSize: 12,
          color: hexAlpha("#FFFFFF", 0.7),
          letterSpacing: "0.22em",
          fontWeight: 700,
        }}
      >
        SCROLL TO BEGIN ▾
      </div>

      {/* Top stripe */}
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: CANVAS_W,
          height: 6,
          background: palette.highlight,
        }}
      />
      {/* Right vertical accent */}
      <div
        style={{
          position: "absolute",
          right: 0,
          top: 0,
          bottom: 0,
          width: 6,
          background: palette.accent,
        }}
      />
      {/* Suppress unused warning */}
      <span style={{ display: "none" }}>{CANVAS_H}</span>
    </SlideFrame>
  );
}

function darken(hex: string, amount: number): string {
  if (!/^#[0-9a-fA-F]{6}$/.test(hex)) return hex;
  const r = Math.max(0, Math.round(parseInt(hex.slice(1, 3), 16) * (1 - amount)));
  const g = Math.max(0, Math.round(parseInt(hex.slice(3, 5), 16) * (1 - amount)));
  const b = Math.max(0, Math.round(parseInt(hex.slice(5, 7), 16) * (1 - amount)));
  const toHex = (v: number) => v.toString(16).padStart(2, "0");
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

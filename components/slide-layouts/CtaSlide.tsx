"use client";

import type { Palette, Slide } from "@/types";
import {
  CANVAS_H,
  CANVAS_W,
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
      {/* Dark gradient backdrop for high-impact CTA */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: `linear-gradient(135deg, ${palette.primary} 0%, ${darken(palette.primary, 0.15)} 100%)`,
        }}
      />
      {/* Soft accent glow top-right */}
      <div
        style={{
          position: "absolute",
          right: -240,
          top: -240,
          width: 720,
          height: 720,
          borderRadius: "50%",
          background: `radial-gradient(circle at center, ${hexAlpha(palette.accent, 0.35)} 0%, transparent 70%)`,
        }}
      />
      {/* Subtle diagonal stripe */}
      <div
        style={{
          position: "absolute",
          left: -100,
          bottom: -100,
          width: 600,
          height: 600,
          borderRadius: "50%",
          background: `radial-gradient(circle at center, ${hexAlpha(palette.highlight, 0.18)} 0%, transparent 65%)`,
        }}
      />

      {/* Top section: chapter label, slide number (light text on dark) */}
      <div
        style={{
          position: "absolute",
          top: 40,
          left: 0,
          right: 0,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 14,
        }}
      >
        <span
          style={{
            fontSize: 13,
            fontWeight: 800,
            color: hexAlpha(palette.highlight, 1),
            letterSpacing: "0.22em",
          }}
        >
          {String(slide.slideNumber).padStart(2, "0")}
        </span>
        <span
          style={{ width: 28, height: 2, background: hexAlpha("#FFFFFF", 0.4) }}
        />
        <span
          style={{
            fontSize: 13,
            color: hexAlpha("#FFFFFF", 0.75),
            letterSpacing: "0.16em",
            fontWeight: 600,
          }}
        >
          {slide.chapterTitle}
        </span>
      </div>

      {/* Eyebrow label */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 130,
          textAlign: "center",
          fontSize: 14,
          color: palette.highlight,
          fontWeight: 800,
          letterSpacing: "0.32em",
        }}
      >
        ▸ NEXT STEP
      </div>

      {/* Big headline */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 180,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 24,
          padding: "0 80px",
        }}
      >
        <h2
          style={{
            fontSize: 76,
            fontWeight: 900,
            color: "#FFFFFF",
            margin: 0,
            textAlign: "center",
            lineHeight: 1.18,
            maxWidth: 1080,
            letterSpacing: "-0.01em",
            textShadow: `0 2px 24px ${hexAlpha("#000000", 0.25)}`,
          }}
        >
          {slide.headline}
        </h2>
        {slide.supportText && (
          <p
            style={{
              fontSize: 22,
              color: hexAlpha("#FFFFFF", 0.85),
              margin: 0,
              textAlign: "center",
              lineHeight: 1.7,
              maxWidth: 820,
              fontWeight: 500,
            }}
          >
            {slide.supportText}
          </p>
        )}
      </div>

      {/* CTA button */}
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
            gap: 24,
            padding: "34px 88px",
            background: palette.highlight,
            color: "#FFFFFF",
            borderRadius: 20,
            fontSize: 40,
            fontWeight: 900,
            letterSpacing: "0.02em",
            boxShadow: `0 22px 50px ${hexAlpha(palette.highlight, 0.5)}, inset 0 -5px 0 ${hexAlpha("#000000", 0.2)}`,
          }}
        >
          {slide.ctaText ?? "お問い合わせはこちら"}
          <span style={{ fontSize: 34 }}>→</span>
        </div>
      </div>

      {/* Trust badges */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 580,
          display: "flex",
          justifyContent: "center",
          gap: 36,
        }}
      >
        {[
          "無料相談 受付中",
          "土日も対応可",
          "全国対応",
        ].map((label) => (
          <div
            key={label}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 10,
              color: hexAlpha("#FFFFFF", 0.9),
              fontSize: 15,
              fontWeight: 700,
              letterSpacing: "0.04em",
            }}
          >
            <span
              style={{
                width: 22,
                height: 22,
                borderRadius: "50%",
                background: palette.accent,
                color: "#FFFFFF",
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 13,
                fontWeight: 900,
              }}
            >
              ✓
            </span>
            {label}
          </div>
        ))}
      </div>

      {/* Bottom guidance */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 36,
          textAlign: "center",
          fontSize: 12,
          color: hexAlpha("#FFFFFF", 0.55),
          fontWeight: 600,
          letterSpacing: "0.16em",
        }}
      >
        ※ お問い合わせ先・URL は制作時に差し替え
      </div>

      {/* Side accent bars */}
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          bottom: 0,
          width: 6,
          background: palette.accent,
        }}
      />
      <div
        style={{
          position: "absolute",
          right: 0,
          top: 0,
          bottom: 0,
          width: 6,
          background: palette.highlight,
        }}
      />
      {/* Mute unused vars for ESLint */}
      <span style={{ display: "none" }}>
        {CANVAS_W}
        {CANVAS_H}
      </span>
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

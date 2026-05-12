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

export function CaseStudySlide({
  slide,
  palette,
}: {
  slide: Slide;
  palette: Palette;
}) {
  return (
    <SlideFrame palette={palette}>
      {/* Soft tinted backdrop */}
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
          right: -200,
          bottom: -200,
          width: 540,
          height: 540,
          borderRadius: "50%",
          background: `radial-gradient(circle at center, ${hexAlpha(palette.accent, 0.14)} 0%, transparent 65%)`,
        }}
      />

      <ChapterLabel slide={slide} palette={palette} />

      <div
        style={{
          position: "absolute",
          left: PADDING,
          top: 100,
          display: "flex",
          flexDirection: "column",
          gap: 12,
        }}
      >
        <AccentBar palette={palette} width={48} height={5} />
        <h2
          style={{
            fontSize: 46,
            fontWeight: 900,
            color: palette.primary,
            margin: 0,
            lineHeight: 1.2,
            letterSpacing: "-0.005em",
          }}
        >
          {slide.headline}
        </h2>
      </div>

      {/* quote card (left 60%) */}
      <div
        style={{
          position: "absolute",
          left: PADDING,
          top: 220,
          width: 700,
          height: CANVAS_H - 220 - 90,
          background: palette.bg,
          border: `1px solid ${palette.border}`,
          borderLeft: `8px solid ${palette.primary}`,
          borderRadius: 12,
          padding: 36,
          display: "flex",
          flexDirection: "column",
          gap: 16,
          boxShadow: `0 8px 24px ${hexAlpha(palette.primary, 0.08)}`,
        }}
      >
        <div
          style={{
            fontSize: 96,
            fontWeight: 900,
            color: palette.accent,
            lineHeight: 0.5,
            height: 56,
          }}
        >
          “
        </div>
        <p
          style={{
            fontSize: 26,
            lineHeight: 1.6,
            color: palette.text,
            fontWeight: 700,
            margin: 0,
          }}
        >
          {slide.supportText ?? "実際の現場で、確かな効果を実感しています。"}
        </p>
        <div
          style={{
            marginTop: "auto",
            display: "flex",
            alignItems: "center",
            gap: 12,
          }}
        >
          <div
            style={{
              width: 44,
              height: 44,
              background: hexAlpha(palette.primary, 0.12),
              borderRadius: 8,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 20,
              color: palette.primary,
              fontWeight: 900,
            }}
          >
            ◆
          </div>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
            }}
          >
            <span style={{ fontSize: 16, fontWeight: 700, color: palette.text }}>
              導入企業様
            </span>
            <span style={{ fontSize: 13, color: palette.textMuted }}>
              （社名は制作時に確認）
            </span>
          </div>
        </div>
      </div>

      {/* metric panel (right 40%) */}
      {slide.metric && (
        <div
          style={{
            position: "absolute",
            right: PADDING,
            top: 220,
            width: 380,
            height: CANVAS_H - 220 - 90,
            background: hexAlpha(palette.accent, 0.08),
            borderRadius: 16,
            padding: 32,
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            alignItems: "center",
            gap: 14,
          }}
        >
          <div
            style={{
              fontSize: 13,
              color: palette.accent,
              fontWeight: 800,
              letterSpacing: "0.2em",
            }}
          >
            RESULT
          </div>
          <div
            style={{
              display: "flex",
              alignItems: "baseline",
              gap: 6,
            }}
          >
            <span
              style={{
                fontSize: 140,
                fontWeight: 900,
                color: palette.accent,
                lineHeight: 0.9,
                letterSpacing: "-0.04em",
                fontVariantNumeric: "tabular-nums",
              }}
            >
              {slide.metric.value}
            </span>
            {slide.metric.unit && (
              <span
                style={{
                  fontSize: 48,
                  fontWeight: 800,
                  color: palette.primary,
                }}
              >
                {slide.metric.unit}
              </span>
            )}
          </div>
          {slide.metric.label && (
            <div
              style={{
                fontSize: 18,
                color: palette.primary,
                fontWeight: 700,
              }}
            >
              {slide.metric.label}
            </div>
          )}
        </div>
      )}

      {slide.accentText && (
        <div
          style={{
            position: "absolute",
            right: PADDING,
            top: 100,
            fontSize: 13,
            color: palette.accent,
            fontWeight: 800,
            letterSpacing: "0.22em",
          }}
        >
          ▸ {slide.accentText.toUpperCase()}
        </div>
      )}
    </SlideFrame>
  );
}

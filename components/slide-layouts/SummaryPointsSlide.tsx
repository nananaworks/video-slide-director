"use client";

import type { Palette, Slide } from "@/types";
import {
  ChapterLabel,
  PADDING,
  SlideFrame,
  hexAlpha,
} from "./SlideFrame";

export function SummaryPointsSlide({
  slide,
  palette,
}: {
  slide: Slide;
  palette: Palette;
}) {
  const points = (slide.summaryPoints ?? []).slice(0, 5);

  return (
    <SlideFrame palette={palette}>
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: `linear-gradient(180deg, ${palette.bgSoft} 0%, ${palette.bg} 100%)`,
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: 240,
          height: 6,
          background: palette.accent,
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
          ▸ SUMMARY
        </div>
        <h2
          style={{
            fontSize: 48,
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

      <div
        style={{
          position: "absolute",
          left: PADDING,
          right: PADDING,
          top: 220,
          bottom: 56,
          display: "flex",
          flexDirection: "column",
          gap: 12,
        }}
      >
        {points.length > 0 ? (
          points.map((p, i) => (
            <div
              key={i}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 16,
                padding: "14px 20px",
                background: palette.bg,
                border: `1px solid ${palette.border}`,
                borderRadius: 12,
                boxShadow: `0 6px 14px ${hexAlpha(palette.primary, 0.05)}`,
              }}
            >
              <span
                style={{
                  flexShrink: 0,
                  width: 36,
                  height: 36,
                  borderRadius: "50%",
                  background: palette.primary,
                  color: "#FFFFFF",
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 16,
                  fontWeight: 900,
                }}
              >
                {i + 1}
              </span>
              <div
                style={{
                  fontSize: 20,
                  color: palette.primary,
                  fontWeight: 800,
                  lineHeight: 1.4,
                }}
              >
                {p}
              </div>
            </div>
          ))
        ) : (
          <div
            style={{
              padding: 24,
              border: `1px dashed ${palette.border}`,
              borderRadius: 12,
              textAlign: "center",
              color: palette.textMuted,
              fontSize: 16,
            }}
          >
            原稿からまとめが抽出できませんでした
          </div>
        )}
      </div>
    </SlideFrame>
  );
}

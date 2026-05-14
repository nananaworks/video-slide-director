"use client";

import type { Palette, Slide } from "@/types";
import {
  ChapterLabel,
  PADDING,
  SlideFrame,
  hexAlpha,
} from "./SlideFrame";

export function ComparisonTableSlide({
  slide,
  palette,
}: {
  slide: Slide;
  palette: Palette;
}) {
  const rows = (slide.comparisonRows ?? []).slice(0, 5);
  const headers = slide.comparisonHeaders ?? {
    optionA: "A案",
    optionB: "B案",
  };

  return (
    <SlideFrame palette={palette}>
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: palette.bgSoft,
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
          gap: 10,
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
          ▸ COMPARISON
        </div>
        <h2
          style={{
            fontSize: 42,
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

      {/* Comparison table */}
      <div
        style={{
          position: "absolute",
          left: PADDING,
          right: PADDING,
          top: 200,
          bottom: 56,
          background: palette.bg,
          border: `1px solid ${palette.border}`,
          borderRadius: 14,
          overflow: "hidden",
          boxShadow: `0 12px 28px ${hexAlpha(palette.primary, 0.08)}`,
        }}
      >
        {/* Header row */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "200px 1fr 1fr",
            background: palette.primary,
            color: "#FFFFFF",
            padding: "14px 18px",
            fontSize: 15,
            fontWeight: 900,
            letterSpacing: "0.08em",
          }}
        >
          <div>項目</div>
          <div style={{ textAlign: "center" }}>{headers.optionA}</div>
          <div
            style={{
              textAlign: "center",
              background: hexAlpha(palette.highlight, 0.6),
              borderRadius: 6,
              padding: "0 8px",
            }}
          >
            {headers.optionB}
          </div>
        </div>

        {rows.length > 0 ? (
          rows.map((r, i) => (
            <div
              key={i}
              style={{
                display: "grid",
                gridTemplateColumns: "200px 1fr 1fr",
                padding: "14px 18px",
                borderBottom:
                  i === rows.length - 1 ? "none" : `1px solid ${palette.border}`,
                background: i % 2 === 0 ? palette.bg : palette.bgSoft,
                alignItems: "center",
              }}
            >
              <div
                style={{
                  fontSize: 15,
                  fontWeight: 800,
                  color: palette.primary,
                }}
              >
                {r.label}
              </div>
              <div
                style={{
                  fontSize: 14,
                  color: palette.text,
                  textAlign: "center",
                  lineHeight: 1.55,
                }}
              >
                {r.optionA}
              </div>
              <div
                style={{
                  fontSize: 15,
                  color: palette.primary,
                  fontWeight: 800,
                  textAlign: "center",
                  background: hexAlpha(palette.highlight, 0.08),
                  borderRadius: 6,
                  padding: "6px 8px",
                  lineHeight: 1.5,
                }}
              >
                {r.optionB}
              </div>
            </div>
          ))
        ) : (
          <div
            style={{
              padding: 32,
              textAlign: "center",
              color: palette.textMuted,
              fontSize: 15,
            }}
          >
            原稿から比較項目が抽出できませんでした
          </div>
        )}
      </div>
    </SlideFrame>
  );
}

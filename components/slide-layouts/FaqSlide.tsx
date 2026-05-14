"use client";

import type { Palette, Slide } from "@/types";
import {
  ChapterLabel,
  PADDING,
  SlideFrame,
  hexAlpha,
} from "./SlideFrame";

export function FaqSlide({
  slide,
  palette,
}: {
  slide: Slide;
  palette: Palette;
}) {
  const pairs = (slide.faqPairs ?? []).slice(0, 3);

  return (
    <SlideFrame palette={palette}>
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
          ▸ FAQ
        </div>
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

      <div
        style={{
          position: "absolute",
          left: PADDING,
          right: PADDING,
          top: 200,
          bottom: 56,
          display: "flex",
          flexDirection: "column",
          gap: 14,
        }}
      >
        {pairs.length > 0 ? (
          pairs.map((p, i) => (
            <div
              key={i}
              style={{
                background: palette.bg,
                border: `1px solid ${palette.border}`,
                borderRadius: 14,
                padding: "18px 22px",
                display: "flex",
                flexDirection: "column",
                gap: 10,
                boxShadow: `0 6px 16px ${hexAlpha(palette.primary, 0.05)}`,
              }}
            >
              <div style={{ display: "flex", gap: 12, alignItems: "flex-start" }}>
                <span
                  style={{
                    flexShrink: 0,
                    width: 36,
                    height: 36,
                    borderRadius: 8,
                    background: palette.primary,
                    color: "#FFFFFF",
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: 18,
                    fontWeight: 900,
                  }}
                >
                  Q
                </span>
                <div
                  style={{
                    fontSize: 20,
                    fontWeight: 900,
                    color: palette.primary,
                    lineHeight: 1.4,
                    flex: 1,
                  }}
                >
                  {p.question}
                </div>
              </div>
              <div style={{ display: "flex", gap: 12, alignItems: "flex-start" }}>
                <span
                  style={{
                    flexShrink: 0,
                    width: 36,
                    height: 36,
                    borderRadius: 8,
                    background: palette.accent,
                    color: "#FFFFFF",
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: 18,
                    fontWeight: 900,
                  }}
                >
                  A
                </span>
                <div
                  style={{
                    fontSize: 16,
                    color: palette.text,
                    lineHeight: 1.7,
                    flex: 1,
                  }}
                >
                  {p.answer}
                </div>
              </div>
            </div>
          ))
        ) : (
          <div
            style={{
              padding: 32,
              border: `1px dashed ${palette.border}`,
              borderRadius: 14,
              textAlign: "center",
              color: palette.textMuted,
              fontSize: 16,
            }}
          >
            原稿からQ&Aが抽出できませんでした
          </div>
        )}
      </div>
    </SlideFrame>
  );
}

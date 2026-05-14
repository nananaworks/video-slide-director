"use client";

import type { ChecklistItem, Palette, Slide } from "@/types";
import {
  CANVAS_W,
  ChapterLabel,
  PADDING,
  SlideFrame,
  hexAlpha,
} from "./SlideFrame";

export function ChecklistSlide({
  slide,
  palette,
}: {
  slide: Slide;
  palette: Palette;
}) {
  const items = (slide.checklist ?? []).slice(0, 8);
  const colCount = items.length > 4 ? 2 : 1;
  const colItems: ChecklistItem[][] = [];
  if (colCount === 1) colItems.push(items);
  else {
    const half = Math.ceil(items.length / 2);
    colItems.push(items.slice(0, half));
    colItems.push(items.slice(half));
  }

  return (
    <SlideFrame palette={palette}>
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: palette.bgSoft,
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
          ✓ CHECKLIST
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
        {slide.supportText && (
          <p
            style={{
              fontSize: 17,
              color: palette.textMuted,
              lineHeight: 1.6,
              margin: 0,
              maxWidth: 1080,
            }}
          >
            {slide.supportText}
          </p>
        )}
      </div>

      {/* Checklist body */}
      <div
        style={{
          position: "absolute",
          left: PADDING,
          right: PADDING,
          bottom: 56,
          display: "flex",
          gap: 28,
          alignItems: "flex-start",
        }}
      >
        {colItems.map((col, ci) => (
          <ul
            key={ci}
            style={{
              flex: 1,
              listStyle: "none",
              padding: 0,
              margin: 0,
              display: "flex",
              flexDirection: "column",
              gap: 10,
            }}
          >
            {col.map((it, i) => (
              <li
                key={i}
                style={{
                  display: "flex",
                  alignItems: "flex-start",
                  gap: 14,
                  padding: "14px 18px",
                  background: palette.bg,
                  border: `1px solid ${palette.border}`,
                  borderRadius: 12,
                  boxShadow: `0 4px 10px ${hexAlpha(palette.primary, 0.04)}`,
                }}
              >
                <span
                  style={{
                    flexShrink: 0,
                    width: 30,
                    height: 30,
                    borderRadius: 8,
                    background: palette.accent,
                    color: "#FFFFFF",
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: 16,
                    fontWeight: 900,
                    marginTop: 1,
                  }}
                >
                  ✓
                </span>
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: 3,
                    flex: 1,
                  }}
                >
                  <div
                    style={{
                      fontSize: 19,
                      fontWeight: 800,
                      color: palette.primary,
                      lineHeight: 1.35,
                    }}
                  >
                    {it.label}
                  </div>
                  {it.description && (
                    <div
                      style={{
                        fontSize: 14,
                        color: palette.textMuted,
                        lineHeight: 1.55,
                      }}
                    >
                      {it.description}
                    </div>
                  )}
                </div>
              </li>
            ))}
          </ul>
        ))}
        {items.length === 0 && (
          <div
            style={{
              width: "100%",
              padding: 32,
              border: `1px dashed ${palette.border}`,
              borderRadius: 14,
              textAlign: "center",
              color: palette.textMuted,
              fontSize: 16,
            }}
          >
            原稿からチェック項目が抽出できませんでした
          </div>
        )}
      </div>

      {/* Suppress unused */}
      <span style={{ display: "none" }}>{CANVAS_W}</span>
    </SlideFrame>
  );
}

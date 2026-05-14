"use client";

import type { CautionLevel, Palette, Slide } from "@/types";
import {
  ChapterLabel,
  PADDING,
  SlideFrame,
  hexAlpha,
} from "./SlideFrame";

const LEVEL_COLOR: Record<CautionLevel, string> = {
  info: "#0EA5E9",
  warning: "#F59E0B",
  danger: "#E11D48",
};

const LEVEL_LABEL: Record<CautionLevel, string> = {
  info: "INFO",
  warning: "CAUTION",
  danger: "WARNING",
};

const LEVEL_ICON: Record<CautionLevel, string> = {
  info: "i",
  warning: "!",
  danger: "!!",
};

export function CautionNoteSlide({
  slide,
  palette,
}: {
  slide: Slide;
  palette: Palette;
}) {
  const level: CautionLevel = slide.cautionLevel ?? "warning";
  const items = (slide.cautionItems ?? []).slice(0, 5);
  const color = LEVEL_COLOR[level];

  return (
    <SlideFrame palette={palette}>
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: `linear-gradient(180deg, ${palette.bg} 0%, ${palette.bgSoft} 100%)`,
        }}
      />
      {/* Side stripe */}
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          bottom: 0,
          width: 14,
          background: color,
        }}
      />
      {/* Diagonal hazard pattern band on top */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 0,
          height: 14,
          background: `repeating-linear-gradient(135deg, ${color} 0 16px, ${hexAlpha(color, 0.6)} 16px 32px)`,
        }}
      />

      <ChapterLabel slide={slide} palette={palette} />

      {/* Eyebrow + headline */}
      <div
        style={{
          position: "absolute",
          left: PADDING,
          top: 96,
          right: PADDING,
          display: "flex",
          flexDirection: "column",
          gap: 14,
        }}
      >
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 12,
            alignSelf: "flex-start",
            padding: "10px 18px",
            background: color,
            color: "#FFFFFF",
            borderRadius: 8,
            fontSize: 16,
            fontWeight: 900,
            letterSpacing: "0.18em",
            boxShadow: `0 6px 14px ${hexAlpha(color, 0.35)}`,
          }}
        >
          <span
            style={{
              width: 26,
              height: 26,
              borderRadius: "50%",
              background: "#FFFFFF",
              color,
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 14,
              fontWeight: 900,
            }}
          >
            {LEVEL_ICON[level]}
          </span>
          {LEVEL_LABEL[level]}
        </div>
        <h2
          style={{
            fontSize: 48,
            fontWeight: 900,
            lineHeight: 1.2,
            color: palette.primary,
            margin: 0,
            letterSpacing: "-0.005em",
            maxWidth: 1100,
          }}
        >
          {slide.headline}
        </h2>
        {slide.supportText && (
          <p
            style={{
              fontSize: 18,
              color: palette.textMuted,
              lineHeight: 1.65,
              margin: 0,
              maxWidth: 1080,
            }}
          >
            {slide.supportText}
          </p>
        )}
      </div>

      {/* Caution items in a bordered box */}
      <div
        style={{
          position: "absolute",
          left: PADDING + 6,
          right: PADDING,
          bottom: 56,
          padding: "20px 24px",
          background: hexAlpha(color, 0.06),
          border: `2px solid ${color}`,
          borderRadius: 14,
          display: "flex",
          flexDirection: "column",
          gap: 10,
        }}
      >
        <div
          style={{
            fontSize: 13,
            color,
            fontWeight: 900,
            letterSpacing: "0.22em",
          }}
        >
          ▸ KEY POINTS
        </div>
        <ul
          style={{
            listStyle: "none",
            padding: 0,
            margin: 0,
            display: "flex",
            flexDirection: "column",
            gap: 8,
          }}
        >
          {items.length > 0 ? (
            items.map((it, i) => (
              <li
                key={i}
                style={{
                  display: "flex",
                  gap: 12,
                  fontSize: 18,
                  color: palette.text,
                  lineHeight: 1.55,
                }}
              >
                <span
                  style={{
                    flexShrink: 0,
                    width: 8,
                    height: 8,
                    borderRadius: 999,
                    marginTop: 10,
                    background: color,
                  }}
                />
                <span>{it}</span>
              </li>
            ))
          ) : (
            <li
              style={{
                fontSize: 16,
                color: palette.textMuted,
                fontStyle: "italic",
              }}
            >
              原稿から注意点が抽出できませんでした
            </li>
          )}
        </ul>
      </div>
    </SlideFrame>
  );
}

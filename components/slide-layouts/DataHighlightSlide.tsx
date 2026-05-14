"use client";

import type { Palette, Slide } from "@/types";
import {
  CANVAS_H,
  CANVAS_W,
  ChapterLabel,
  PADDING,
  SlideFrame,
  hexAlpha,
} from "./SlideFrame";

// 数値訴求スライドだが、画面の主役を「数字だけ」にしない。
// 見出し + 補足 + 数値バッジ + 補助カード(チェック/コメント) のバランス型。
export function DataHighlightSlide({
  slide,
  palette,
}: {
  slide: Slide;
  palette: Palette;
}) {
  const value = slide.metric?.value ?? "—";
  const unit = slide.metric?.unit ?? "";
  const label = slide.metric?.label ?? "";
  const supports = (slide.keyPoints ?? []).slice(0, 3);

  return (
    <SlideFrame palette={palette}>
      {/* Soft tinted background */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: `linear-gradient(180deg, ${palette.bgSoft} 0%, ${palette.bg} 100%)`,
        }}
      />
      {/* Top stripe */}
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

      {/* Eyebrow + headline */}
      <div
        style={{
          position: "absolute",
          left: PADDING,
          top: 92,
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
          ▸ KEY DATA{slide.accentText ? ` · ${slide.accentText.toUpperCase()}` : ""}
        </div>
        <h2
          style={{
            fontSize: 48,
            fontWeight: 900,
            lineHeight: 1.2,
            color: palette.primary,
            margin: 0,
            letterSpacing: "-0.01em",
            maxWidth: 1100,
          }}
        >
          {slide.headline}
        </h2>
        {slide.supportText && (
          <p
            style={{
              fontSize: 19,
              color: palette.textMuted,
              lineHeight: 1.65,
              margin: 0,
              maxWidth: 1000,
            }}
          >
            {slide.supportText}
          </p>
        )}
      </div>

      {/* Lower row: metric badge (left) + support card (right)
          画面幅 1280 のうち、数値バッジは 280px (約 22%) に抑える。
          数値だけが画面を支配しない、補助カード重視のバランス型。 */}
      <div
        style={{
          position: "absolute",
          left: PADDING,
          right: PADDING,
          bottom: 56,
          display: "flex",
          gap: 28,
          alignItems: "stretch",
          height: 260,
        }}
      >
        {/* Metric badge — 抑制された数値表示 */}
        <div
          style={{
            width: 280,
            background: palette.bg,
            border: `1px solid ${palette.border}`,
            borderRadius: 16,
            padding: 24,
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            alignItems: "center",
            gap: 12,
            boxShadow: `0 10px 24px ${hexAlpha(palette.primary, 0.06)}`,
            position: "relative",
            overflow: "hidden",
          }}
        >
          {/* Accent top bar */}
          <div
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              top: 0,
              height: 4,
              background: `linear-gradient(90deg, ${palette.accent} 0%, ${palette.highlight} 100%)`,
            }}
          />
          <div
            style={{
              fontSize: 11,
              color: palette.accent,
              fontWeight: 900,
              letterSpacing: "0.28em",
            }}
          >
            METRIC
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
                fontSize: 80,
                fontWeight: 900,
                color: palette.accent,
                lineHeight: 0.92,
                letterSpacing: "-0.03em",
                fontVariantNumeric: "tabular-nums",
              }}
            >
              {value}
            </span>
            {unit && (
              <span
                style={{
                  fontSize: 28,
                  fontWeight: 900,
                  color: palette.primary,
                  letterSpacing: "-0.01em",
                  lineHeight: 1,
                }}
              >
                {unit}
              </span>
            )}
          </div>
          {label && (
            <div
              style={{
                fontSize: 15,
                color: palette.primary,
                fontWeight: 800,
                letterSpacing: "0.04em",
                textAlign: "center",
              }}
            >
              {label}
            </div>
          )}
        </div>

        {/* Right side: support cards (check list / comments) */}
        <div
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            gap: 14,
          }}
        >
          {supports.length > 0 ? (
            supports.map((p, i) => (
              <SupportCard key={i} palette={palette} index={i} point={p} />
            ))
          ) : (
            <SupportCard
              palette={palette}
              index={0}
              point={{
                label: "現場での効果",
                description:
                  slide.supportText ??
                  "数値は現場での効果として、原稿に沿って解釈してください。",
              }}
            />
          )}
        </div>
      </div>

      {/* Suppress unused */}
      <span style={{ display: "none" }}>
        {CANVAS_W}
        {CANVAS_H}
      </span>
    </SlideFrame>
  );
}

function SupportCard({
  palette,
  index,
  point,
}: {
  palette: Palette;
  index: number;
  point: { label: string; description?: string };
}) {
  return (
    <div
      style={{
        background: palette.bg,
        border: `1px solid ${palette.border}`,
        borderRadius: 14,
        padding: "16px 20px",
        display: "flex",
        alignItems: "flex-start",
        gap: 14,
        boxShadow: `0 6px 14px ${hexAlpha(palette.primary, 0.05)}`,
        flex: 1,
      }}
    >
      <span
        style={{
          flexShrink: 0,
          width: 34,
          height: 34,
          borderRadius: "50%",
          background: hexAlpha(palette.accent, 0.14),
          color: palette.accent,
          display: "inline-flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: 15,
          fontWeight: 900,
          letterSpacing: "0.04em",
          marginTop: 2,
        }}
      >
        {String(index + 1).padStart(2, "0")}
      </span>
      <div style={{ display: "flex", flexDirection: "column", gap: 4, flex: 1 }}>
        <div
          style={{
            fontSize: 19,
            fontWeight: 900,
            color: palette.primary,
            lineHeight: 1.3,
          }}
        >
          {point.label}
        </div>
        {point.description && (
          <div
            style={{
              fontSize: 14,
              color: palette.textMuted,
              lineHeight: 1.6,
            }}
          >
            {point.description}
          </div>
        )}
      </div>
    </div>
  );
}

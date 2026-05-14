"use client";

import type { Palette, Slide } from "@/types";
import {
  CANVAS_H,
  ChapterLabel,
  PADDING,
  SlideFrame,
  hexAlpha,
} from "./SlideFrame";

// 「画面キャプチャ枠 + 注釈リスト」型レイアウト。
// 解説・マニュアル動画で「ここをクリック / ここを入力」を視覚化する用途。
export function ScreenExplanationSlide({
  slide,
  palette,
}: {
  slide: Slide;
  palette: Palette;
}) {
  const annotations = (slide.keyPoints ?? []).slice(0, 4);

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

      {/* Eyebrow + headline */}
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
          ▸ SCREEN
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

      {/* Left: screen capture frame */}
      <div
        style={{
          position: "absolute",
          left: PADDING,
          top: 220,
          width: 720,
          height: CANVAS_H - 220 - 80,
          borderRadius: 12,
          background: "#FFFFFF",
          border: `1px solid ${palette.border}`,
          overflow: "hidden",
          boxShadow: `0 16px 36px ${hexAlpha(palette.primary, 0.12)}`,
          display: "flex",
          flexDirection: "column",
        }}
      >
        {/* Browser-style title bar */}
        <div
          style={{
            height: 32,
            background: palette.bgMuted,
            borderBottom: `1px solid ${palette.border}`,
            display: "flex",
            alignItems: "center",
            gap: 6,
            padding: "0 12px",
          }}
        >
          {["#FF5F56", "#FFBD2E", "#27C93F"].map((c) => (
            <span
              key={c}
              style={{
                width: 11,
                height: 11,
                borderRadius: "50%",
                background: c,
              }}
            />
          ))}
          <div
            style={{
              marginLeft: 14,
              flex: 1,
              height: 18,
              background: palette.bg,
              borderRadius: 4,
              border: `1px solid ${palette.border}`,
              fontSize: 11,
              color: palette.textMuted,
              fontWeight: 600,
              display: "flex",
              alignItems: "center",
              padding: "0 8px",
              letterSpacing: "0.04em",
            }}
          >
            {slide.screenCaption ?? "画面キャプチャ枠"}
          </div>
        </div>

        {/* Screen body — placeholder area */}
        <div
          style={{
            flex: 1,
            position: "relative",
            background: palette.bgSoft,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          {/* Mock UI scaffold */}
          <div
            style={{
              position: "absolute",
              left: 24,
              top: 24,
              right: 24,
              height: 24,
              background: palette.bg,
              borderRadius: 4,
              border: `1px solid ${palette.border}`,
            }}
          />
          <div
            style={{
              position: "absolute",
              left: 24,
              top: 64,
              width: 160,
              bottom: 24,
              background: palette.bg,
              borderRadius: 4,
              border: `1px solid ${palette.border}`,
            }}
          />
          <div
            style={{
              position: "absolute",
              left: 200,
              right: 24,
              top: 64,
              bottom: 64,
              background: palette.bg,
              borderRadius: 4,
              border: `1px solid ${palette.border}`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: palette.textMuted,
              fontSize: 14,
              fontWeight: 700,
              letterSpacing: "0.15em",
            }}
          >
            SCREEN AREA
          </div>
          <div
            style={{
              position: "absolute",
              right: 24,
              bottom: 24,
              padding: "10px 22px",
              background: palette.primary,
              color: "#FFFFFF",
              borderRadius: 6,
              fontSize: 13,
              fontWeight: 800,
              letterSpacing: "0.1em",
            }}
          >
            ACTION
          </div>
          {/* Annotation pins on the mock UI */}
          {annotations.slice(0, 3).map((_, i) => {
            const positions = [
              { left: 40, top: 32 },
              { left: 90, top: 90 },
              { right: 56, bottom: 56 },
            ];
            const pos = positions[i] ?? positions[0];
            return (
              <div
                key={i}
                style={{
                  position: "absolute",
                  ...pos,
                  width: 30,
                  height: 30,
                  borderRadius: "50%",
                  background: palette.highlight,
                  color: "#FFFFFF",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 14,
                  fontWeight: 900,
                  boxShadow: `0 4px 10px ${hexAlpha(palette.highlight, 0.45)}`,
                }}
              >
                {i + 1}
              </div>
            );
          })}
        </div>
      </div>

      {/* Right: annotations */}
      <div
        style={{
          position: "absolute",
          left: PADDING + 720 + 24,
          right: PADDING,
          top: 220,
          bottom: 80,
          display: "flex",
          flexDirection: "column",
          gap: 10,
        }}
      >
        {annotations.length > 0 ? (
          annotations.map((p, i) => (
            <div
              key={i}
              style={{
                background: palette.bg,
                border: `1px solid ${palette.border}`,
                borderRadius: 10,
                padding: "12px 14px",
                display: "flex",
                gap: 12,
                alignItems: "flex-start",
                flex: 1,
                boxShadow: `0 4px 10px ${hexAlpha(palette.primary, 0.04)}`,
              }}
            >
              <span
                style={{
                  flexShrink: 0,
                  width: 28,
                  height: 28,
                  borderRadius: "50%",
                  background: palette.highlight,
                  color: "#FFFFFF",
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 14,
                  fontWeight: 900,
                  marginTop: 2,
                }}
              >
                {i + 1}
              </span>
              <div style={{ display: "flex", flexDirection: "column", gap: 3 }}>
                <div
                  style={{
                    fontSize: 16,
                    fontWeight: 900,
                    color: palette.primary,
                    lineHeight: 1.3,
                  }}
                >
                  {p.label}
                </div>
                {p.description && (
                  <div
                    style={{
                      fontSize: 13,
                      color: palette.textMuted,
                      lineHeight: 1.55,
                    }}
                  >
                    {p.description}
                  </div>
                )}
              </div>
            </div>
          ))
        ) : (
          <div
            style={{
              padding: 20,
              background: palette.bg,
              border: `1px dashed ${palette.border}`,
              borderRadius: 10,
              color: palette.textMuted,
              fontSize: 14,
              lineHeight: 1.6,
            }}
          >
            画面上のポイントを①②③で示し、右側に説明を配置してください。
          </div>
        )}
      </div>
    </SlideFrame>
  );
}

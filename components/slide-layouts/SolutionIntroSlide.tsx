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

export function SolutionIntroSlide({
  slide,
  palette,
}: {
  slide: Slide;
  palette: Palette;
}) {
  const benefitTags = splitBenefits(slide.accentText);
  return (
    <SlideFrame palette={palette}>
      {/* Two-tone background: tinted left text area, dark right product area */}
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
          right: 0,
          top: 0,
          bottom: 0,
          width: 600,
          background: `linear-gradient(135deg, ${palette.primary} 0%, ${darken(palette.primary, 0.18)} 100%)`,
        }}
      />
      {/* Right area highlight glow */}
      <div
        style={{
          position: "absolute",
          right: -120,
          bottom: -120,
          width: 540,
          height: 540,
          borderRadius: "50%",
          background: `radial-gradient(circle at center, ${hexAlpha(palette.accent, 0.35)} 0%, transparent 60%)`,
        }}
      />

      <ChapterLabel slide={slide} palette={palette} />

      {/* Left content */}
      <div
        style={{
          position: "absolute",
          left: PADDING,
          top: 130,
          width: CANVAS_W - 600 - PADDING - 40,
          display: "flex",
          flexDirection: "column",
          gap: 24,
        }}
      >
        {/* Product code / type label */}
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 10,
            alignSelf: "flex-start",
            padding: "7px 14px",
            background: palette.primary,
            color: "#FFFFFF",
            borderRadius: 6,
            fontSize: 14,
            fontWeight: 900,
            letterSpacing: "0.2em",
          }}
        >
          ▸ PRODUCT
        </div>

        <h2
          style={{
            fontSize: 68,
            fontWeight: 900,
            lineHeight: 1.12,
            color: palette.primary,
            margin: 0,
            letterSpacing: "-0.015em",
          }}
        >
          {slide.headline}
        </h2>

        {slide.bodyText && (
          <p
            style={{
              fontSize: 21,
              color: palette.text,
              lineHeight: 1.75,
              margin: 0,
              fontWeight: 500,
            }}
          >
            {slide.bodyText}
          </p>
        )}

        {/* Benefit pills */}
        {benefitTags.length > 0 && (
          <div
            style={{
              display: "flex",
              gap: 10,
              flexWrap: "wrap",
              marginTop: 4,
            }}
          >
            {benefitTags.map((tag) => (
              <span
                key={tag}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 8,
                  padding: "10px 18px",
                  background: palette.bg,
                  color: palette.primary,
                  border: `1.5px solid ${palette.primary}`,
                  borderRadius: 999,
                  fontSize: 16,
                  fontWeight: 800,
                  letterSpacing: "0.02em",
                }}
              >
                <span
                  style={{
                    width: 8,
                    height: 8,
                    borderRadius: 999,
                    background: palette.highlight,
                  }}
                />
                {tag}
              </span>
            ))}
          </div>
        )}

        {/* Read-more line */}
        <div
          style={{
            marginTop: 12,
            display: "inline-flex",
            alignItems: "center",
            gap: 10,
            fontSize: 14,
            color: palette.accent,
            fontWeight: 800,
            letterSpacing: "0.2em",
          }}
        >
          POINTS &nbsp;—&nbsp;
          <span style={{ color: palette.textMuted, fontWeight: 600 }}>
            {benefitTags.length > 0
              ? `${benefitTags.length} つの特長で課題を解決`
              : "課題解決のための新しい選択肢"}
          </span>
        </div>
      </div>

      {/* Right visual stage on dark */}
      <div
        style={{
          position: "absolute",
          right: PADDING,
          top: 130,
          width: 600 - PADDING - 20,
          height: CANVAS_H - 130 - 80,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          flexDirection: "column",
          gap: 18,
        }}
      >
        {/* Product mockup stage */}
        <ProductMockup palette={palette} visualIdea={slide.visualIdea} />
      </div>

      {/* Top accent strip */}
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: 320,
          height: 6,
          background: palette.accent,
        }}
      />
    </SlideFrame>
  );
}

function ProductMockup({
  palette,
  visualIdea,
}: {
  palette: Palette;
  visualIdea?: string;
}) {
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 0,
        position: "relative",
      }}
    >
      {/* Shadow under product card */}
      <div
        style={{
          position: "absolute",
          bottom: 40,
          left: "10%",
          right: "10%",
          height: 40,
          background: hexAlpha("#000000", 0.28),
          borderRadius: "50%",
          filter: "blur(16px)",
        }}
      />

      {/* Main product card — looks like a packaged product / device */}
      <div
        style={{
          position: "relative",
          width: 320,
          height: 380,
          borderRadius: 24,
          background: `linear-gradient(160deg, ${hexAlpha("#FFFFFF", 0.22)} 0%, ${hexAlpha("#FFFFFF", 0.06)} 100%)`,
          border: `1.5px solid ${hexAlpha("#FFFFFF", 0.3)}`,
          boxShadow: `0 32px 64px ${hexAlpha("#000000", 0.35)}, inset 0 1px 0 ${hexAlpha("#FFFFFF", 0.35)}`,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "space-between",
          padding: 24,
          overflow: "hidden",
        }}
      >
        {/* Top brand band */}
        <div
          style={{
            width: "100%",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div
            style={{
              padding: "6px 14px",
              background: palette.highlight,
              color: "#FFFFFF",
              borderRadius: 6,
              fontSize: 13,
              fontWeight: 900,
              letterSpacing: "0.18em",
            }}
          >
            NEW
          </div>
          <div
            style={{
              fontSize: 13,
              color: hexAlpha("#FFFFFF", 0.7),
              fontWeight: 700,
              letterSpacing: "0.14em",
            }}
          >
            PRODUCT
          </div>
        </div>

        {/* Central product icon */}
        <div
          style={{
            width: 160,
            height: 160,
            borderRadius: 22,
            background: `linear-gradient(135deg, ${palette.accent} 0%, ${hexAlpha(palette.highlight, 0.8)} 100%)`,
            boxShadow: `0 16px 40px ${hexAlpha(palette.accent, 0.5)}, inset 0 1px 0 ${hexAlpha("#FFFFFF", 0.3)}`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 60,
          }}
        >
          ⚙
        </div>

        {/* Bottom spec strip */}
        <div
          style={{
            width: "100%",
            padding: "12px 0 0",
            borderTop: `1px solid ${hexAlpha("#FFFFFF", 0.2)}`,
            display: "flex",
            flexDirection: "column",
            gap: 6,
            alignItems: "center",
          }}
        >
          <div
            style={{
              fontSize: 15,
              color: "#FFFFFF",
              fontWeight: 900,
              letterSpacing: "0.1em",
              textAlign: "center",
            }}
          >
            HERO VISUAL
          </div>
          {visualIdea && (
            <div
              style={{
                fontSize: 11,
                color: hexAlpha("#FFFFFF", 0.65),
                textAlign: "center",
                lineHeight: 1.5,
                maxWidth: 260,
              }}
            >
              {visualIdea.slice(0, 48)}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function splitBenefits(accent: string | undefined): string[] {
  if (!accent) return [];
  return accent
    .split(/[×x／/、,・]/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0)
    .slice(0, 3);
}

function darken(hex: string, amount: number): string {
  if (!/^#[0-9a-fA-F]{6}$/.test(hex)) return hex;
  const r = Math.max(0, Math.round(parseInt(hex.slice(1, 3), 16) * (1 - amount)));
  const g = Math.max(0, Math.round(parseInt(hex.slice(3, 5), 16) * (1 - amount)));
  const b = Math.max(0, Math.round(parseInt(hex.slice(5, 7), 16) * (1 - amount)));
  const toHex = (v: number) => v.toString(16).padStart(2, "0");
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

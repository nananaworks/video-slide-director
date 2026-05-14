"use client";

import type { Palette, Slide, SlideStep } from "@/types";
import {
  ChapterLabel,
  PADDING,
  SlideFrame,
  hexAlpha,
} from "./SlideFrame";

export function StepGuideSlide({
  slide,
  palette,
}: {
  slide: Slide;
  palette: Palette;
}) {
  const steps = (slide.steps ?? []).slice(0, 4);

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
          ▸ STEPS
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

      {/* Steps row */}
      <div
        style={{
          position: "absolute",
          left: PADDING,
          right: PADDING,
          bottom: 56,
          display: "flex",
          gap: 14,
          alignItems: "stretch",
        }}
      >
        {steps.map((s, i) => (
          <StepCard
            key={i}
            palette={palette}
            step={s}
            isFirst={i === 0}
            isLast={i === steps.length - 1}
          />
        ))}
        {steps.length === 0 && (
          <div
            style={{
              width: "100%",
              height: 300,
              border: `1px dashed ${palette.border}`,
              borderRadius: 14,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: palette.textMuted,
              fontSize: 16,
            }}
          >
            原稿から手順が抽出できませんでした
          </div>
        )}
      </div>
    </SlideFrame>
  );
}

function StepCard({
  palette,
  step,
  isFirst,
  isLast,
}: {
  palette: Palette;
  step: SlideStep;
  isFirst: boolean;
  isLast: boolean;
}) {
  return (
    <div
      style={{
        flex: 1,
        height: 320,
        background: palette.bg,
        border: `1px solid ${palette.border}`,
        borderRadius: 14,
        padding: "22px 20px",
        display: "flex",
        flexDirection: "column",
        gap: 12,
        position: "relative",
        boxShadow: `0 8px 20px ${hexAlpha(palette.primary, 0.06)}`,
      }}
    >
      {/* Step badge */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 10,
        }}
      >
        <div
          style={{
            width: 44,
            height: 44,
            borderRadius: 10,
            background: palette.primary,
            color: "#FFFFFF",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 18,
            fontWeight: 900,
            letterSpacing: "0.04em",
          }}
        >
          {String(step.number).padStart(2, "0")}
        </div>
        <div
          style={{
            fontSize: 12,
            color: palette.accent,
            fontWeight: 900,
            letterSpacing: "0.22em",
          }}
        >
          STEP {step.number}
        </div>
      </div>

      <div
        style={{
          fontSize: 21,
          fontWeight: 900,
          color: palette.primary,
          lineHeight: 1.3,
          letterSpacing: "-0.005em",
        }}
      >
        {step.title}
      </div>

      {step.description && (
        <div
          style={{
            fontSize: 14,
            lineHeight: 1.6,
            color: palette.textMuted,
            flex: 1,
          }}
        >
          {step.description}
        </div>
      )}

      {step.caption && (
        <div
          style={{
            marginTop: "auto",
            padding: "8px 12px",
            background: hexAlpha(palette.accent, 0.08),
            color: palette.accent,
            borderRadius: 8,
            fontSize: 12,
            fontWeight: 700,
            lineHeight: 1.5,
          }}
        >
          {step.caption}
        </div>
      )}

      {/* Connector arrow between steps */}
      {!isLast && (
        <div
          style={{
            position: "absolute",
            right: -14,
            top: "50%",
            transform: "translate(0, -50%)",
            width: 28,
            height: 28,
            borderRadius: 999,
            background: palette.bg,
            border: `2px solid ${palette.accent}`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 14,
            color: palette.accent,
            fontWeight: 900,
            zIndex: 5,
          }}
        >
          →
        </div>
      )}

      {/* Suppress unused */}
      <span style={{ display: "none" }}>{String(isFirst)}</span>
    </div>
  );
}

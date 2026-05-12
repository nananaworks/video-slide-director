"use client";

import type { Palette, Slide } from "@/types";
import {
  AccentBar,
  CANVAS_W,
  ChapterLabel,
  PADDING,
  SlideFrame,
  hexAlpha,
} from "./SlideFrame";

export function BeforeAfterSlide({
  slide,
  palette,
}: {
  slide: Slide;
  palette: Palette;
}) {
  const cmp = slide.comparison ?? {
    beforeLabel: "Before",
    afterLabel: "After",
    beforeItems: [],
    afterItems: [],
  };
  const cardWidth = (CANVAS_W - PADDING * 2 - 32) / 2;

  return (
    <SlideFrame palette={palette}>
      {/* Two-tone backdrop: left muted, right accent tint */}
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          bottom: 0,
          width: "50%",
          background: palette.bgMuted,
        }}
      />
      <div
        style={{
          position: "absolute",
          right: 0,
          top: 0,
          bottom: 0,
          width: "50%",
          background: hexAlpha(palette.accent, 0.08),
        }}
      />

      <ChapterLabel slide={slide} palette={palette} align="center" />

      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 100,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 14,
        }}
      >
        <AccentBar palette={palette} width={48} height={5} />
        <h2
          style={{
            fontSize: 48,
            fontWeight: 900,
            lineHeight: 1.18,
            color: palette.primary,
            margin: 0,
            textAlign: "center",
          }}
        >
          {slide.headline}
        </h2>
        {slide.supportText && (
          <p
            style={{
              fontSize: 18,
              color: palette.textMuted,
              margin: 0,
              textAlign: "center",
            }}
          >
            {slide.supportText}
          </p>
        )}
      </div>

      {/* divider arrow */}
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: 320,
          transform: "translateX(-50%)",
          width: 64,
          height: 64,
          borderRadius: 999,
          background: palette.bg,
          border: `2px solid ${palette.accent}`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: 28,
          color: palette.accent,
          fontWeight: 900,
          zIndex: 5,
        }}
      >
        ▶
      </div>

      <div
        style={{
          position: "absolute",
          left: PADDING,
          right: PADDING,
          bottom: 80,
          display: "flex",
          gap: 32,
        }}
      >
        <SideCard
          palette={palette}
          label={cmp.beforeLabel}
          items={cmp.beforeItems}
          variant="before"
          width={cardWidth}
        />
        <SideCard
          palette={palette}
          label={cmp.afterLabel}
          items={cmp.afterItems}
          variant="after"
          width={cardWidth}
        />
      </div>
    </SlideFrame>
  );
}

function SideCard({
  palette,
  label,
  items,
  variant,
  width,
}: {
  palette: Palette;
  label: string;
  items: string[];
  variant: "before" | "after";
  width: number;
}) {
  const isAfter = variant === "after";
  return (
    <div
      style={{
        width,
        height: 350,
        background: isAfter
          ? hexAlpha(palette.accent, 0.06)
          : palette.bgMuted,
        border: `1px solid ${isAfter ? hexAlpha(palette.accent, 0.25) : palette.border}`,
        borderRadius: 16,
        padding: 28,
        display: "flex",
        flexDirection: "column",
        gap: 18,
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 12,
        }}
      >
        <span
          style={{
            display: "inline-flex",
            alignItems: "center",
            padding: "6px 14px",
            background: isAfter ? palette.accent : palette.textMuted,
            color: "#FFFFFF",
            borderRadius: 999,
            fontSize: 14,
            fontWeight: 900,
            letterSpacing: "0.18em",
          }}
        >
          {isAfter ? "AFTER" : "BEFORE"}
        </span>
        <span
          style={{
            fontSize: 22,
            fontWeight: 800,
            color: isAfter ? palette.accent : palette.text,
          }}
        >
          {label}
        </span>
      </div>
      <ul
        style={{
          listStyle: "none",
          padding: 0,
          margin: 0,
          display: "flex",
          flexDirection: "column",
          gap: 14,
        }}
      >
        {items.length > 0 ? (
          items.map((item, i) => (
            <li
              key={i}
              style={{
                display: "flex",
                gap: 12,
                fontSize: 18,
                color: palette.text,
                lineHeight: 1.5,
              }}
            >
              <span
                style={{
                  flexShrink: 0,
                  width: 8,
                  height: 8,
                  borderRadius: 999,
                  marginTop: 9,
                  background: isAfter ? palette.accent : palette.textMuted,
                }}
              />
              <span>{item}</span>
            </li>
          ))
        ) : (
          <li style={{ fontSize: 16, color: palette.textMuted }}>—</li>
        )}
      </ul>
    </div>
  );
}

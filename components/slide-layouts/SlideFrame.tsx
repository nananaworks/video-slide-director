"use client";

import type { Palette, Slide } from "@/types";

export const CANVAS_W = 1280;
export const CANVAS_H = 720;
export const PADDING = 56;

type FrameProps = {
  palette: Palette;
  children: React.ReactNode;
};

export function SlideFrame({ palette, children }: FrameProps) {
  return (
    <div
      style={{
        width: CANVAS_W,
        height: CANVAS_H,
        backgroundColor: palette.bg,
        color: palette.text,
        position: "relative",
        overflow: "hidden",
        fontFamily:
          "var(--font-geist-sans, 'Hiragino Kaku Gothic ProN', 'Yu Gothic', system-ui, sans-serif)",
        letterSpacing: "0.01em",
      }}
    >
      {children}
    </div>
  );
}

export function ChapterLabel({
  slide,
  palette,
  align = "left",
}: {
  slide: Slide;
  palette: Palette;
  align?: "left" | "center";
}) {
  return (
    <div
      style={{
        position: "absolute",
        top: 40,
        left: align === "left" ? PADDING : 0,
        right: align === "center" ? 0 : undefined,
        display: "flex",
        gap: 14,
        alignItems: "center",
        justifyContent: align === "center" ? "center" : "flex-start",
      }}
    >
      <span
        style={{
          fontSize: 14,
          fontWeight: 800,
          color: palette.accent,
          letterSpacing: "0.18em",
          fontVariantNumeric: "tabular-nums",
        }}
      >
        {String(slide.slideNumber).padStart(2, "0")}
      </span>
      <span style={{ width: 28, height: 2, background: palette.border }} />
      <span
        style={{
          fontSize: 14,
          color: palette.textMuted,
          letterSpacing: "0.08em",
          fontWeight: 500,
        }}
      >
        {slide.chapterTitle}
      </span>
    </div>
  );
}

export function AccentBar({
  palette,
  width = 56,
  height = 6,
  color,
}: {
  palette: Palette;
  width?: number;
  height?: number;
  color?: string;
}) {
  return (
    <span
      style={{
        display: "inline-block",
        width,
        height,
        background: color ?? palette.accent,
        borderRadius: 999,
      }}
    />
  );
}

export function Pill({
  palette,
  children,
  variant = "outline",
}: {
  palette: Palette;
  children: React.ReactNode;
  variant?: "outline" | "filled" | "soft";
}) {
  const base: React.CSSProperties = {
    display: "inline-flex",
    alignItems: "center",
    gap: 6,
    padding: "8px 14px",
    borderRadius: 999,
    fontSize: 16,
    fontWeight: 700,
    letterSpacing: "0.04em",
  };
  const styles: React.CSSProperties =
    variant === "filled"
      ? { background: palette.primary, color: "#FFFFFF" }
      : variant === "soft"
        ? {
            background: hexAlpha(palette.accent, 0.12),
            color: palette.accent,
          }
        : {
            border: `2px solid ${palette.primary}`,
            color: palette.primary,
            background: "transparent",
          };
  return <span style={{ ...base, ...styles }}>{children}</span>;
}

export function hexAlpha(hex: string, alpha: number): string {
  if (!/^#[0-9a-fA-F]{6}$/.test(hex)) return hex;
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

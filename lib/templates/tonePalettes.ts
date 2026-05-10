import type { Palette, ToneKey, Typography } from "@/types";

export const TONE_LABELS: Record<ToneKey, string> = {
  trust: "信頼感",
  friendly: "親しみ",
  premium: "高級感",
  cool: "かっこいい",
  gentle: "やさしい",
};

export const TONE_DESCRIPTIONS: Record<ToneKey, string> = {
  trust: "BtoB 標準。ネイビー × ブルー × オレンジ。",
  friendly: "親しみやすい暖色寄り。BtoC・日用品向け。",
  premium: "ダーク + ゴールド。ラグジュアリー / 上位ライン。",
  cool: "シャープな寒色。テック・スタートアップ向け。",
  gentle: "やわらかい中間色。教育・ヘルスケア・暮らしに。",
};

// 白背景ベース。ネイビー / ブルー / オレンジを基本に、トーンで微調整。
export const PALETTES: Record<ToneKey, Palette> = {
  trust: {
    bg: "#FFFFFF",
    bgSoft: "#F4F7FB",
    bgMuted: "#E8EEF7",
    text: "#0F1A36",
    textMuted: "#5A6582",
    border: "#D9E0EE",
    primary: "#0F2A5B", // navy
    accent: "#2563EB", // blue
    highlight: "#FF7A1A", // orange
  },
  friendly: {
    bg: "#FFFDF7",
    bgSoft: "#FFF4E6",
    bgMuted: "#FBE6CB",
    text: "#2A1B10",
    textMuted: "#6F5A45",
    border: "#EAD9BF",
    primary: "#0F2A5B",
    accent: "#F97316",
    highlight: "#E11D48",
  },
  premium: {
    bg: "#FFFFFF",
    bgSoft: "#F4F1EB",
    bgMuted: "#E8E2D2",
    text: "#0A0A0A",
    textMuted: "#4A4233",
    border: "#D8CDB6",
    primary: "#0A0A0A",
    accent: "#B7935D",
    highlight: "#0F2A5B",
  },
  cool: {
    bg: "#FFFFFF",
    bgSoft: "#F1F5F9",
    bgMuted: "#E2E8F0",
    text: "#0F172A",
    textMuted: "#475569",
    border: "#CBD5E1",
    primary: "#0F2A5B",
    accent: "#0EA5E9",
    highlight: "#FF7A1A",
  },
  gentle: {
    bg: "#FFFDFB",
    bgSoft: "#F2F8FB",
    bgMuted: "#DEEBF2",
    text: "#1F2A36",
    textMuted: "#5A6776",
    border: "#D6E3EB",
    primary: "#3B6FA0",
    accent: "#7AB8D8",
    highlight: "#F2A0B5",
  },
};

export const DEFAULT_TYPOGRAPHY: Typography = {
  headline: { weight: "bold", lineHeight: 1.18 },
  body: { weight: "regular", lineHeight: 1.6 },
  minSizePt: 24,
};

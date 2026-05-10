import type { Density, DesignTemplate } from "@/types";

export const DESIGN_TEMPLATE_LABELS: Record<DesignTemplate, string> = {
  btob_service: "BtoBサービス紹介",
  product: "商品紹介",
  case_study: "導入事例",
  awareness: "注意喚起・啓発",
  recruiting: "採用 / 会社紹介",
};

export const DESIGN_TEMPLATE_DESCRIPTIONS: Record<DesignTemplate, string> = {
  btob_service: "信頼感重視。課題提示 → 解決策 → 効果 → CTA の標準フロー。",
  product: "商品の魅力訴求。特長・数値・利用シーンを前面に。",
  case_study: "導入企業のストーリー。Before/After と引用が中心。",
  awareness: "問題意識の喚起。事実・数値で危機感を伝える構成。",
  recruiting: "会社の魅力。事業・カルチャー・社員の声を組み合わせる。",
};

export const DENSITY_LABELS: Record<Density, string> = {
  simple: "シンプル",
  standard: "標準",
  detailed: "情報多め",
};

export const DENSITY_DESCRIPTIONS: Record<Density, string> = {
  simple: "1スライド1メッセージを徹底。最小構成。",
  standard: "標準的な情報量。1スライド1メッセージ + 補足。",
  detailed: "補足情報やデータをやや多めに展開。",
};

// 想定スライド枚数の目安
export const SLIDE_COUNT_TARGET: Record<
  string,
  { min: number; max: number; sweetSpot: number }
> = {
  "90s_simple": { min: 3, max: 4, sweetSpot: 3 },
  "90s_standard": { min: 4, max: 5, sweetSpot: 4 },
  "90s_detailed": { min: 4, max: 6, sweetSpot: 5 },
  "3m_simple": { min: 5, max: 6, sweetSpot: 6 },
  "3m_standard": { min: 7, max: 9, sweetSpot: 8 },
  "3m_detailed": { min: 8, max: 11, sweetSpot: 10 },
  "5m_simple": { min: 7, max: 9, sweetSpot: 8 },
  "5m_standard": { min: 9, max: 12, sweetSpot: 10 },
  "5m_detailed": { min: 11, max: 14, sweetSpot: 12 },
};

export function slideCountTarget(
  duration: string,
  density: Density,
): { min: number; max: number; sweetSpot: number } {
  const key = `${duration}_${density}`;
  return SLIDE_COUNT_TARGET[key] ?? { min: 6, max: 9, sweetSpot: 8 };
}

// 動画タイプ + 設計テンプレに応じたチャプター枠
export function chapterTitleFor(role: string): string {
  switch (role) {
    case "hook":
      return "導入";
    case "problem":
      return "課題整理";
    case "solution":
      return "解決策のご紹介";
    case "evidence":
      return "主要な効果";
    case "feature":
      return "主な特長";
    case "case":
      return "導入事例";
    case "summary":
      return "まとめ";
    case "cta":
      return "お問い合わせ";
    default:
      return "セクション";
  }
}

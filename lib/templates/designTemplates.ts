import type { DesignTemplate } from "@/types";

export const DESIGN_TEMPLATE_LABELS: Record<DesignTemplate, string> = {
  btob_service: "BtoBサービス紹介",
  product: "商品紹介",
  case_study: "導入事例",
  awareness: "注意喚起・啓発",
  lp_insert: "LP差し込み動画",
  manual_video: "解説・マニュアル動画",
  training_video: "社内研修動画",
  faq_video: "FAQ動画",
  comparison_video: "比較説明動画",
};

export const DESIGN_TEMPLATE_DESCRIPTIONS: Record<DesignTemplate, string> = {
  btob_service: "信頼感重視。課題提示 → 解決策 → 効果 → CTA の標準フロー。",
  product: "商品の魅力訴求。特長・数値・利用シーンを前面に。",
  case_study: "導入企業のストーリー。Before/After と引用が中心。",
  awareness: "問題意識の喚起。事実・数値で危機感を伝える構成。",
  lp_insert:
    "LP（ランディングページ）差し込み用。30〜90秒の短尺。訴求ポイントを絞り、CTAを強く。",
  manual_video:
    "手順・設定・操作を順序立てて。ステップカード・画面枠・注意ボックス中心。",
  training_video: "社内研修向け。基本知識→具体例→NG/OK→チェックポイント。",
  faq_video: "Q&A 形式。よくある質問を整理し、回答を簡潔に提示。",
  comparison_video: "選択肢の比較表中心。判断基準と推奨を明確に。",
};

// 動画尺（秒）から、推奨スライド枚数を算出する（密度廃止: 16秒/枚固定）。
export function slideCountTargetFromDuration(
  durationSec: number,
): { min: number; max: number; sweetSpot: number } {
  const perSlide = 16;
  const sweetSpot = Math.max(3, Math.min(50, Math.round(durationSec / perSlide)));
  const min = Math.max(3, Math.round(sweetSpot * 0.7));
  const max = Math.max(min + 1, Math.min(50, Math.round(sweetSpot * 1.4)));
  return { min, max, sweetSpot };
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
    case "prerequisite":
      return "前提条件";
    case "step":
      return "手順";
    case "caution":
      return "注意点";
    case "qa":
      return "よくある質問";
    case "comparison":
      return "比較";
    default:
      return "セクション";
  }
}

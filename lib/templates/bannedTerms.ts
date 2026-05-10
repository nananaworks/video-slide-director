export const BANNED_TERMS: string[] = [
  "フェードイン",
  "フェードアウト",
  "スライドイン",
  "アニメーション",
  "登場順",
  "ディレイ",
  "モーション",
  "イーズ",
  "トランジション",
  "画面切替",
  "ディゾルブ",
  "ワイプ",
  "BGM",
  "SE",
  "効果音",
  "ジングル",
  "ナレーション抑揚",
  "Premiere",
  "After Effects",
  "タイムライン",
  "キーフレーム",
  "エフェクト",
];

export function findBannedTerms(text: string): string[] {
  const hits: string[] = [];
  for (const term of BANNED_TERMS) {
    if (text.includes(term)) hits.push(term);
  }
  return hits;
}

export function stripBannedTerms(text: string): string {
  let out = text;
  for (const term of BANNED_TERMS) {
    out = out.split(term).join("");
  }
  return out;
}

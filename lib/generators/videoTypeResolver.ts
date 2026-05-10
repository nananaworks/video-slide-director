import type { ParsedBlock, ResolvedVideoType, VideoType } from "@/types";

export function resolveVideoType(
  hint: VideoType,
  blocks: ParsedBlock[],
): ResolvedVideoType {
  if (hint !== "auto") return hint;

  const allText = blocks.map((b) => b.text).join("\n");

  if (
    /(採用|エントリー|新卒|中途|キャリア|働き方|社風|カルチャー|代表メッセージ|社員)/.test(
      allText,
    )
  )
    return "recruiting";

  if (/(導入事例|お客様の声|お客様事例|ケーススタディ|導入前|導入後)/.test(allText))
    return "case_study";

  const problemEarly = blocks.slice(0, Math.min(5, blocks.length)).some((b) =>
    b.tags.includes("problem"),
  );
  if (problemEarly) return "problem_solving";

  const featureBlocks = blocks.filter((b) => b.tags.includes("feature")).length;
  if (featureBlocks >= 2) return "product_intro";

  return "product_intro";
}

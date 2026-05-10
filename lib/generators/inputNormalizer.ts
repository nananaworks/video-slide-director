import type {
  DetectedInputType,
  InputTypeHint,
  ParsedBlock,
} from "@/types";
import { idFor } from "@/lib/ids";

const NUMBER_PATTERN =
  /\d[\d,.]*\s*(?:%|％|円|倍|人|件|万|億|時間|分|秒|日|kg|kWh|割)/g;

export function normalizeText(raw: string): string {
  return raw
    .replace(/\r\n?/g, "\n")
    .replace(/[　]/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

export function detectInputType(
  hint: InputTypeHint,
  blocks: ParsedBlock[],
  rawText: string,
): DetectedInputType {
  if (hint === "structured_script") return "structured_script";
  if (hint === "rough_script") return "prose_script";
  if (hint === "bullet_memo") return "bullet_memo";

  const total = blocks.length || 1;
  const headings = blocks.filter((b) => b.kind === "heading").length;
  const bullets = blocks.filter((b) => b.kind === "bullet").length;
  const charCount = rawText.length;

  if (charCount < 200 && total < 6) return "rough_memo";
  if (bullets / total >= 0.5) return "bullet_memo";
  if (headings / total >= 0.15 && headings >= 2) return "structured_script";
  return "prose_script";
}

export function parseToBlocks(rawText: string): ParsedBlock[] {
  const norm = normalizeText(rawText);
  const lines = norm
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);

  const blocks: ParsedBlock[] = [];

  lines.forEach((line, idx) => {
    let kind: ParsedBlock["kind"] = "paragraph";
    let level: number | null = null;
    let text = line;

    const headingMd = /^(#{1,6})\s+(.+)$/.exec(line);
    if (headingMd) {
      kind = "heading";
      level = headingMd[1].length;
      text = headingMd[2].trim();
    } else if (
      /^[■▼▶◆●]/.test(line) ||
      /^【[^】]+】$/.test(line) ||
      /^第\s*\d+\s*[章節話部]/.test(line) ||
      /^Chapter\s+\d+/i.test(line)
    ) {
      kind = "heading";
      level = 2;
      text = line
        .replace(/^[■▼▶◆●\s]+/, "")
        .replace(/^【|】$/g, "")
        .trim();
    } else if (/^[-*・]\s+/.test(line) || /^[(（]?\d+[).）]\s*/.test(line)) {
      kind = "bullet";
      text = line
        .replace(/^[-*・\s]+/, "")
        .replace(/^[(（]?\d+[).）]\s*/, "")
        .trim();
    } else if (
      line.length <= 16 &&
      /[:：]$/.test(line) &&
      !/[。.!?！？]/.test(line.slice(0, -1))
    ) {
      // 「主な特長:」のようなコロン終わりの短い行は見出し扱い
      kind = "heading";
      level = 3;
      text = line.replace(/[:：]$/, "").trim();
    }

    const numbers = extractNumbers(text);
    const tags = collectTags(text);

    blocks.push({
      blockId: idFor("bl", idx + 1),
      kind,
      level,
      text,
      numbers,
      tags,
    });
  });

  return blocks;
}

export function extractNumbers(text: string): string[] {
  const matches = text.match(NUMBER_PATTERN);
  if (matches && matches.length > 0)
    return matches.map((m) => m.replace(/\s+/g, ""));
  return [];
}

function collectTags(text: string): string[] {
  const tags: string[] = [];
  if (/(対し|比べて|一方|対照|VS|vs\.?|従来|新型|新しく)/.test(text))
    tags.push("comparison");
  if (/(機能|できる|対応|サポート|搭載|装備)/.test(text)) tags.push("feature");
  if (/(楽になる|短縮|向上|削減|快適|高まる|安心|改善|効率)/.test(text))
    tags.push("benefit");
  if (/(ステップ|手順|プロセス|フロー|工程)/.test(text)) tags.push("step");
  if (/(写真|スクショ|スクリーンショット|画面|キャプチャ|本体|外観)/.test(text))
    tags.push("image");
  if (/[「『].+[」』]|と語|とのこと|と話|と述べ|の声/.test(text)) tags.push("quote");
  if (
    /(お申し込み|お問い合わせ|ご相談|ご応募|登録|エントリー|下記から|フォーム|クリック|資料請求|デモ|無料)/.test(
      text,
    )
  )
    tags.push("cta");
  if (/(お悩み|お困り|不満|問題|疲弊|負担|ストレス|大変|難しい)/.test(text))
    tags.push("problem");
  if (/(解決|実現|可能|新型|新しく|新たに)/.test(text)) tags.push("solution");
  if (/\d/.test(text)) tags.push("data");
  if (/(導入|お客様|事例|企業様|お得意様)/.test(text)) tags.push("case");
  return tags;
}

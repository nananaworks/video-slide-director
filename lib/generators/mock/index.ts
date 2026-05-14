import type { GenerateRequest, GenerationResult, ParsedBlock } from "@/types";
import { newScriptId } from "@/lib/ids";
import {
  PALETTES,
  DEFAULT_TYPOGRAPHY,
} from "@/lib/templates/tonePalettes";
import {
  detectInputType,
  parseToBlocks,
} from "@/lib/generators/inputNormalizer";
import { resolveVideoType } from "@/lib/generators/videoTypeResolver";
import { composeSlides } from "@/lib/generators/slideComposer";
import { renderMarkdown } from "@/lib/exporters/markdown";

export function mockGenerate(req: GenerateRequest): GenerationResult {
  const blocks = parseToBlocks(req.rawText);
  const inputType = detectInputType(req.inputType, blocks, req.rawText);
  const videoType = resolveVideoType(req.videoType);

  const { slides, chapters, notices } = composeSlides(blocks, req, videoType);

  const palette = PALETTES[req.tone];
  const videoTitle = pickVideoTitle(blocks);
  const audience = inferAudience(blocks);
  const keyMessages = pickKeyMessages(blocks).slice(0, 3);

  const result: GenerationResult = {
    schemaVersion: "2",
    scriptId: newScriptId(),
    generatedAt: new Date().toISOString(),
    request: req,
    resolved: {
      inputType,
      videoType,
      tone: req.tone,
      designTemplate: req.designTemplate,
      durationSec: req.durationSec,
      desiredSlideCount: req.desiredSlideCount,
    },
    videoTitle,
    audience,
    keyMessages,
    chapters,
    slides,
    theme: {
      tone: req.tone,
      palette,
      typography: DEFAULT_TYPOGRAPHY,
    },
    blocks,
    markdown: "",
    notices,
  };

  result.markdown = renderMarkdown(result);
  return result;
}

function pickVideoTitle(blocks: ParsedBlock[]): string {
  const h1 = blocks.find((b) => b.kind === "heading" && (b.level ?? 99) <= 1);
  if (h1) return h1.text;
  const anyHeading = blocks.find((b) => b.kind === "heading");
  if (anyHeading) return anyHeading.text;
  const firstParagraph = blocks.find((b) => b.kind === "paragraph");
  if (firstParagraph) return firstParagraph.text.split(/[、。]/)[0].slice(0, 30);
  return "動画タイトル";
}

function inferAudience(blocks: ParsedBlock[]): string {
  const text = blocks.map((b) => b.text).join("\n");
  if (/(担当者|決裁|経営者|社長|取締役|管理職|現場)/.test(text))
    return "BtoB の意思決定者・現場担当者";
  if (/(主婦|お母さん|お父さん|子育て|ご家庭)/.test(text)) return "一般家庭の生活者";
  if (/(エンジニア|開発者|IT)/.test(text)) return "開発・IT領域の実務担当者";
  if (/(学生|新卒|就活)/.test(text)) return "就職活動中の学生";
  return "原稿に明記なし(取材で確認推奨)";
}

function pickKeyMessages(blocks: ParsedBlock[]): string[] {
  return blocks
    .filter((b) => b.kind !== "heading" && b.tags.includes("benefit"))
    .map((b) => b.text)
    .slice(0, 5);
}

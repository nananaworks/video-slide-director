import type { GenerationResult, Slide } from "@/types";
import { TONE_LABELS } from "@/lib/templates/tonePalettes";
import {
  DENSITY_LABELS,
  DESIGN_TEMPLATE_LABELS,
} from "@/lib/templates/designTemplates";

const VIDEO_TYPE_LABEL: Record<string, string> = {
  problem_solving: "問題解決型",
  case_study: "導入事例型",
  product_intro: "商品説明型",
  recruiting: "採用・会社紹介型",
};

const LAYOUT_LABEL: Record<string, string> = {
  "opening-hook": "Opening Hook",
  "problem-detail": "Problem Detail",
  "solution-intro": "Solution Intro",
  "feature-cards": "Feature Cards",
  "data-highlight": "Data Highlight",
  "before-after": "Before / After",
  "case-study": "Case Study",
  cta: "CTA",
};

export function renderMarkdown(r: GenerationResult): string {
  const lines: string[] = [];
  lines.push(`# ${r.videoTitle}`);
  lines.push("");
  lines.push(`> 想定視聴者: ${r.audience}`);
  lines.push(
    `> タイプ: ${VIDEO_TYPE_LABEL[r.resolved.videoType] ?? r.resolved.videoType} / 尺: ${r.request.durationTarget} / トーン: ${TONE_LABELS[r.resolved.tone]}`,
  );
  lines.push(
    `> デザイン: ${DESIGN_TEMPLATE_LABELS[r.resolved.designTemplate]} / 密度: ${DENSITY_LABELS[r.resolved.density]}`,
  );
  if (r.keyMessages.length > 0) {
    lines.push(`> 主要メッセージ:`);
    for (const m of r.keyMessages) lines.push(`> - ${m}`);
  }
  lines.push("");

  for (const chapter of r.chapters) {
    lines.push(
      `## ${chapter.chapterId}: ${chapter.title}  *(role: ${chapter.role}, ~${chapter.estimatedSeconds}s)*`,
    );
    lines.push(`目的: ${chapter.purpose}`);
    lines.push("");

    const slides = r.slides.filter((s) => s.chapterId === chapter.chapterId);
    for (const slide of slides) {
      lines.push(...renderSlide(slide));
    }
  }

  return lines.join("\n").trimEnd() + "\n";
}

function renderSlide(slide: Slide): string[] {
  const out: string[] = [];
  out.push(`### ${String(slide.slideNumber).padStart(2, "0")} · ${slide.headline}`);
  out.push(
    `- レイアウト: \`${LAYOUT_LABEL[slide.layoutType] ?? slide.layoutType}\` (${slide.layoutType})`,
  );
  out.push(`- チャプター: ${slide.chapterTitle}`);
  if (slide.metric) {
    out.push(
      `- 数値: ${slide.metric.value}${slide.metric.unit ?? ""}${slide.metric.label ? ` (${slide.metric.label})` : ""}`,
    );
  }
  if (slide.accentText) {
    out.push(`- アクセント: ${slide.accentText}`);
  }
  if (slide.bodyText) {
    out.push("");
    out.push(slide.bodyText);
  }
  if (slide.supportText) {
    out.push("");
    out.push(`*${slide.supportText}*`);
  }
  if (slide.keyPoints && slide.keyPoints.length > 0) {
    out.push("");
    for (const kp of slide.keyPoints) {
      const desc = kp.description ? ` — ${kp.description}` : "";
      const icon = kp.icon ? `[${kp.icon}] ` : "";
      out.push(`- ${icon}**${kp.label}**${desc}`);
    }
  }
  if (slide.comparison) {
    out.push("");
    out.push(`**${slide.comparison.beforeLabel}**`);
    for (const it of slide.comparison.beforeItems) out.push(`- ${it}`);
    out.push("");
    out.push(`**${slide.comparison.afterLabel}**`);
    for (const it of slide.comparison.afterItems) out.push(`- ${it}`);
  }
  if (slide.ctaText) {
    out.push("");
    out.push(`> [${slide.ctaText}]`);
  }
  if (slide.visualIdea) {
    out.push("");
    out.push(`> visual: ${slide.visualIdea}`);
  }
  if (slide.designInstruction) {
    out.push("");
    for (const line of slide.designInstruction.split("\n")) {
      out.push(`> design: ${line}`);
    }
  }
  if (slide.editorNote) {
    out.push(`> note: ${slide.editorNote}`);
  }
  out.push("");
  return out;
}

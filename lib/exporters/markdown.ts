import type { GenerationResult, Slide } from "@/types";
import { formatDuration } from "@/types";
import { TONE_LABELS } from "@/lib/templates/tonePalettes";
import { DESIGN_TEMPLATE_LABELS } from "@/lib/templates/designTemplates";

const VIDEO_TYPE_LABEL: Record<string, string> = {
  problem_solving: "問題解決型",
  case_study: "導入事例型",
  product_intro: "商品説明型",
  recruiting: "採用・会社紹介型",
  manual: "解説・マニュアル型",
  training: "研修・教育型",
  faq: "FAQ・よくある質問型",
  awareness: "注意喚起・啓発型",
  comparison: "比較検討型",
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
  "step-guide": "Step Guide",
  checklist: "Checklist",
  "caution-note": "Caution Note",
  "screen-explanation": "Screen Explanation",
  faq: "FAQ",
  "comparison-table": "Comparison Table",
  "summary-points": "Summary Points",
};

export function renderMarkdown(r: GenerationResult): string {
  const lines: string[] = [];
  lines.push(`# ${r.videoTitle}`);
  lines.push("");
  lines.push(`> 想定視聴者: ${r.audience}`);
  lines.push(
    `> タイプ: ${VIDEO_TYPE_LABEL[r.resolved.videoType] ?? r.resolved.videoType} / 尺: ${formatDuration(r.resolved.durationSec)} / トーン: ${TONE_LABELS[r.resolved.tone]}`,
  );
  lines.push(
    `> デザイン: ${DESIGN_TEMPLATE_LABELS[r.resolved.designTemplate]} / 希望枚数: ${r.resolved.desiredSlideCount}`,
  );
  if (r.keyMessages.length > 0) {
    lines.push(`> 主要メッセージ:`);
    for (const m of r.keyMessages) lines.push(`> - ${m}`);
  }
  if (r.notices && r.notices.length > 0) {
    for (const n of r.notices) {
      lines.push(`> ⚠ ${n.message}`);
    }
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
  if (slide.cautionLevel) {
    out.push(`- 重要度: ${slide.cautionLevel}`);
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
  if (slide.steps && slide.steps.length > 0) {
    out.push("");
    for (const s of slide.steps) {
      out.push(
        `- STEP ${String(s.number).padStart(2, "0")}: **${s.title}**${s.description ? ` — ${s.description}` : ""}`,
      );
      if (s.caption) {
        out.push(`  > ${s.caption}`);
      }
    }
  }
  if (slide.checklist && slide.checklist.length > 0) {
    out.push("");
    for (const c of slide.checklist) {
      out.push(`- [ ] **${c.label}**${c.description ? ` — ${c.description}` : ""}`);
    }
  }
  if (slide.cautionItems && slide.cautionItems.length > 0) {
    out.push("");
    for (const c of slide.cautionItems) {
      out.push(`- ⚠ ${c}`);
    }
  }
  if (slide.faqPairs && slide.faqPairs.length > 0) {
    out.push("");
    for (const p of slide.faqPairs) {
      out.push(`- **Q.** ${p.question}`);
      out.push(`  **A.** ${p.answer}`);
    }
  }
  if (slide.comparisonRows && slide.comparisonRows.length > 0) {
    out.push("");
    const headers = slide.comparisonHeaders ?? { optionA: "A", optionB: "B" };
    out.push(`| 項目 | ${headers.optionA} | ${headers.optionB} |`);
    out.push(`|---|---|---|`);
    for (const r of slide.comparisonRows) {
      out.push(`| ${r.label} | ${r.optionA} | ${r.optionB} |`);
    }
  }
  if (slide.summaryPoints && slide.summaryPoints.length > 0) {
    out.push("");
    slide.summaryPoints.forEach((p, i) => {
      out.push(`${i + 1}. ${p}`);
    });
  }
  if (slide.screenCaption) {
    out.push("");
    out.push(`> screen: ${slide.screenCaption}`);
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

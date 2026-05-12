import type {
  Chapter,
  ChapterRole,
  GenerateRequest,
  LayoutType,
  ParsedBlock,
  ResolvedVideoType,
  Slide,
  SlideKeyPoint,
  SlideMetric,
} from "@/types";
import { idFor } from "@/lib/ids";
import { stripBannedTerms } from "@/lib/templates/bannedTerms";
import {
  chapterTitleFor,
  slideCountTarget,
} from "@/lib/templates/designTemplates";

const HEADLINE_MAX = 26;

type Categorized = {
  productName: string | null;
  problemBlocks: ParsedBlock[];
  problemSentences: string[];
  solutionBlocks: ParsedBlock[];
  metricBlocks: { block: ParsedBlock; metric: SlideMetric; sentence: string }[];
  featureBullets: ParsedBlock[];
  caseBlocks: ParsedBlock[];
  ctaBlock: ParsedBlock | null;
};

export function composeSlides(
  blocks: ParsedBlock[],
  request: GenerateRequest,
  videoType: ResolvedVideoType,
): { slides: Slide[]; chapters: Chapter[] } {
  const ctx = categorize(blocks);
  const target = slideCountTarget(request.durationTarget, request.density);

  const draft: Omit<Slide, "slideId" | "slideNumber">[] = [];

  // 1. Opening hook（必ず1枚）
  draft.push(buildOpeningHook(ctx, request, videoType));

  // 2. Problem detail（問題系の文 or 箇条書きが拾えるとき）
  const problemKeyPoints = extractProblemKeyPoints(ctx);
  if (problemKeyPoints.length >= 2) {
    draft.push(buildProblemDetail(ctx, problemKeyPoints));
  }

  // 3. Solution intro（解決策 or 商品名がある）
  if (ctx.solutionBlocks.length > 0 || ctx.productName) {
    draft.push(buildSolutionIntro(ctx));
  }

  // 4-5. Data highlights（密度に応じて 1〜3）
  const dataMax =
    request.density === "simple" ? 1 : request.density === "standard" ? 2 : 3;
  for (let i = 0; i < Math.min(ctx.metricBlocks.length, dataMax); i++) {
    draft.push(buildDataHighlight(ctx.metricBlocks[i], i));
  }

  // 6. Feature cards（箇条書き >= 2）
  if (ctx.featureBullets.length >= 2) {
    draft.push(buildFeatureCards(ctx));
  } else if (request.density === "detailed" && ctx.solutionBlocks.length >= 2) {
    // 情報多め：解決策が複数ある場合は特長カードを生成
    draft.push(buildFeatureCardsFromSolutions(ctx));
  }

  // 7. Before/After（detailed のみ、明示的な比較表現があれば）
  if (
    request.density === "detailed" &&
    hasExplicitBeforeAfter(blocks) &&
    ctx.featureBullets.length >= 2
  ) {
    draft.push(buildBeforeAfter(ctx));
  }

  // 8. Case study（導入事例 or quote）
  if (ctx.caseBlocks.length > 0) {
    draft.push(buildCaseStudy(ctx));
  }

  // 9. CTA（必ず1枚）
  draft.push(buildCta(ctx, request));

  // 件数を target.max に収める（短い場合は無理に増やさない）
  const trimmed = trimToTarget(draft, target.max);

  // 番号と ID を確定
  const slides: Slide[] = trimmed.map((s, i) => ({
    ...s,
    slideId: idFor("sl", i + 1),
    slideNumber: i + 1,
  }));

  const chapters = groupIntoChapters(slides);
  // chapter ごとの slideIds を再割当
  for (const chapter of chapters) {
    for (const slide of slides.filter((s) => s.chapterId === chapter.chapterId)) {
      // chapterTitle は chapter 側を正とする
      slide.chapterTitle = chapter.title;
    }
  }

  return { slides, chapters };
}

// ---------- 分類 ----------

function categorize(blocks: ParsedBlock[]): Categorized {
  const productName = pickProductName(blocks);
  const problemBlocks = blocks.filter(
    (b) =>
      b.kind !== "heading" &&
      (b.tags.includes("problem") || /[?？]/.test(b.text)),
  );
  const problemSentences = problemBlocks.flatMap((b) =>
    splitSentences(b.text).filter(
      (s) =>
        /(お悩み|お困り|不満|問題|疲弊|負担|ストレス|大変|難しい|重い|遅い|止まる|時間がかかる|手間)/.test(
          s,
        ),
    ),
  );

  const solutionBlocks = blocks.filter(
    (b) => b.kind !== "heading" && b.tags.includes("solution"),
  );

  const metricBlocks: Categorized["metricBlocks"] = [];
  const seenSentences = new Set<string>();
  const seenValues = new Set<string>();
  for (const b of blocks) {
    if (b.kind === "bullet") continue; // 箇条書きの数値は feature-cards に回す
    for (const sentence of splitSentences(b.text)) {
      if (seenSentences.has(sentence)) continue;
      // sentence の空白除去版で、空白で分かれた "25 分" にも一致するように比較する
      const compact = sentence.replace(/\s+/g, "");
      const numsInSentence = b.numbers.filter((n) => compact.includes(n));
      if (numsInSentence.length === 0) continue;
      const num = pickPrimaryNumber(numsInSentence, sentence);
      if (seenValues.has(num)) continue;
      seenSentences.add(sentence);
      seenValues.add(num);
      metricBlocks.push({
        block: b,
        metric: parseMetric(num, sentence),
        sentence,
      });
    }
  }

  const featureBullets = blocks.filter((b) => b.kind === "bullet");

  const caseBlocks = blocks.filter(
    (b) =>
      b.kind !== "heading" &&
      (b.tags.includes("case") || b.tags.includes("quote")),
  );

  const ctaBlock =
    blocks.find((b) => b.tags.includes("cta") && b.kind !== "heading") ?? null;

  return {
    productName,
    problemBlocks,
    problemSentences,
    solutionBlocks,
    metricBlocks,
    featureBullets,
    caseBlocks,
    ctaBlock,
  };
}

function pickProductName(blocks: ParsedBlock[]): string | null {
  const h1 = blocks.find((b) => b.kind === "heading" && (b.level ?? 99) <= 1);
  if (h1) {
    return h1.text.replace(/(のご紹介|のご案内|の紹介|のご案内|について)$/, "").trim();
  }
  for (const h of blocks.filter((b) => b.kind === "heading")) {
    const m = /([A-Za-z][A-Za-z0-9-]*\s*-?\d+)?/.exec(h.text);
    if (m && m[0]) return h.text.replace(/(のご紹介|のご案内|について)$/, "").trim();
  }
  return null;
}

function shortProductCode(name: string): string {
  // "新型業務用バッテリー BX-2" → "BX-2"
  const m = /([A-Za-z][A-Za-z0-9-]*-?\d*)/.exec(name);
  if (m) return m[1];
  return name;
}

// ---------- 1. Opening hook ----------

function buildOpeningHook(
  ctx: Categorized,
  request: GenerateRequest,
  videoType: ResolvedVideoType,
): Omit<Slide, "slideId" | "slideNumber"> {
  const role: ChapterRole = "hook";
  const chapterTitle = chapterTitleFor(role);
  const firstProblem = ctx.problemSentences[0];
  const baseHookByType: Record<ResolvedVideoType, string> = {
    problem_solving: "こんなお悩み、ありませんか?",
    product_intro: ctx.productName
      ? `${ctx.productName}、新登場。`
      : "新しい選択肢を、ご提案します。",
    case_study: "導入企業が、口を揃える理由。",
    recruiting: "私たちと、一緒に働きませんか?",
  };
  const headline = clampHeadline(
    firstProblem
      ? endWithQuestion(firstProblem)
      : baseHookByType[videoType] ?? "こんなお悩み、ありませんか?",
  );

  const supportText = composeSupportFromProblems(ctx, headline);

  return {
    chapterId: "ch_001",
    chapterTitle,
    layoutType: "opening-hook",
    headline,
    supportText,
    visualIdea:
      "薄いグレーの背景に大きな ? アイコン、または現場で困っている人物のシルエット。",
    accentText: ctx.productName ? `from ${ctx.productName}` : undefined,
    designInstruction: stripBannedTerms(
      [
        "白〜薄いグレー背景に、左寄せで大きな見出しを置く。",
        "右下にアクセントとして装飾円(primary色20%透過)を配置。",
        "見出しは画面高の8〜10%サイズ。サブテキストは2〜3行に収める。",
      ].join("\n"),
    ),
    editorNote: "オープニングは1メッセージに絞る。読みやすさ最優先。",
    sourceBlockIds: ctx.problemBlocks.slice(0, 2).map((b) => b.blockId),
  };
}

function composeSupportFromProblems(
  ctx: Categorized,
  excludeHeadline: string,
): string {
  const candidates = ctx.problemSentences.filter(
    (s) => s !== excludeHeadline && s.length > 5,
  );
  if (candidates.length === 0) {
    return ctx.problemBlocks[0]?.text.slice(0, 60) ?? "現場の悩みは尽きません。";
  }
  return candidates.slice(0, 2).join("。") + (candidates[0]?.endsWith("。") ? "" : "。");
}

// ---------- 2. Problem detail ----------

function extractProblemKeyPoints(ctx: Categorized): SlideKeyPoint[] {
  const seen = new Set<string>();
  const points: SlideKeyPoint[] = [];
  const concretePainRe =
    /(重|遅|時間がかかる|止まる|疲弊|負担|大変|手間|難しい|不便|問題|困|長い|多い|複雑|属人|非効率)/;
  const questionRe = /(ありませんか|ですか|でしょうか|か$)/;

  for (const sentence of ctx.problemSentences) {
    for (const piece of splitSentences(sentence, /[、。]/)) {
      const cleaned = piece.trim().replace(/[、。?!？！]$/, "");
      if (cleaned.length < 6 || cleaned.length > 30) continue;
      if (!concretePainRe.test(cleaned)) continue;
      if (questionRe.test(cleaned)) continue;
      if (seen.has(cleaned)) continue;
      seen.add(cleaned);
      points.push(makeKeyPoint(cleaned));
      if (points.length >= 3) return points;
    }
  }
  return points;
}

function makeKeyPoint(text: string): SlideKeyPoint {
  const cleaned = text.replace(/[、。?!？！]$/, "").trim();
  if (cleaned.length <= 14) {
    return { label: cleaned };
  }
  const cutIdx = cleaned.search(/[、]/);
  if (cutIdx > 0 && cutIdx <= 14) {
    return {
      label: cleaned.slice(0, cutIdx),
      description: cleaned.slice(cutIdx + 1).trim(),
    };
  }
  return {
    label: cleaned.slice(0, 14),
    description: cleaned.slice(14).trim(),
  };
}

function buildProblemDetail(
  ctx: Categorized,
  keyPoints: SlideKeyPoint[],
): Omit<Slide, "slideId" | "slideNumber"> {
  const labelled = keyPoints.slice(0, 3).map((kp, i) => ({
    ...kp,
    icon: String(i + 1).padStart(2, "0"),
  }));
  return {
    chapterId: "ch_002",
    chapterTitle: chapterTitleFor("problem"),
    layoutType: "problem-detail",
    headline: clampHeadline(
      labelled.length === 3 ? "現場の課題、3つに整理" : "現場が抱える課題",
    ),
    supportText:
      "毎日の業務で、こうした課題を感じていませんか?共通する原因を整理します。",
    keyPoints: labelled,
    visualIdea: "課題を3カードで横並び。各カード左に番号バッジ。",
    designInstruction: stripBannedTerms(
      [
        "カードは等幅 3 列。各カードはbgSoft色、左に primary色のアクセントバー。",
        "カード見出し(label)は太字、本文(description)は1〜2行。",
        "番号バッジは円形、accent 色背景に白文字。",
      ].join("\n"),
    ),
    editorNote: "3カードの語尾・粒度を揃える。1カードに収まる長さに調整。",
    sourceBlockIds: ctx.problemBlocks.map((b) => b.blockId),
  };
}

// ---------- 3. Solution intro ----------

function buildSolutionIntro(
  ctx: Categorized,
): Omit<Slide, "slideId" | "slideNumber"> {
  const solutionPara = ctx.solutionBlocks[0];
  const productFull = ctx.productName ?? "新しいソリューション";
  const productCode = ctx.productName
    ? shortProductCode(ctx.productName)
    : null;
  const headlineSrc =
    productFull.length >= 4 && productFull.length <= 26
      ? productFull
      : productCode ?? productFull.slice(0, 26);
  const bodySentences = solutionPara
    ? splitSentences(solutionPara.text)
        .filter((s) => s.length > 0)
        .slice(0, 2)
    : [];

  const accent =
    ctx.metricBlocks.length >= 1
      ? ctx.metricBlocks
          .slice(0, 2)
          .map((m) =>
            `${m.metric.value}${m.metric.unit ?? ""} ${m.metric.label ?? ""}`.trim(),
          )
          .join(" × ")
      : undefined;

  return {
    chapterId: "ch_003",
    chapterTitle: chapterTitleFor("solution"),
    layoutType: "solution-intro",
    headline: clampHeadline(headlineSrc),
    bodyText: bodySentences.join("。") + (bodySentences.length > 0 ? "。" : ""),
    accentText: accent,
    visualIdea: productCode
      ? `右側に ${productCode} 本体写真を配置。背景はbgSoft色。`
      : "右側に解決策のキービジュアル。コンセプトを伝える図解 or 写真。",
    designInstruction: stripBannedTerms(
      [
        "左50%にテキスト、右50%にビジュアル枠(角丸 + 薄い枠線)。",
        "見出しは画面高の8%相当(60pt前後)、太字。本文は2行以内。",
        "アクセント表記は accent 色のピル形状 (background-tint + 太字)。",
      ].join("\n"),
    ),
    editorNote: "1メッセージに絞り、訴求コピーを大きく。製品名は明確に。",
    sourceBlockIds: ctx.solutionBlocks.slice(0, 2).map((b) => b.blockId),
  };
}

// ---------- 4-5. Data highlight ----------

function buildDataHighlight(
  metricBlock: { block: ParsedBlock; metric: SlideMetric; sentence: string },
  index: number,
): Omit<Slide, "slideId" | "slideNumber"> {
  const { metric, sentence } = metricBlock;
  const headline = clampHeadline(extractMetricHeadline(metric, sentence));
  const supportText = trimSentence(sentence, 80);

  return {
    chapterId: "ch_004",
    chapterTitle: chapterTitleFor("evidence"),
    layoutType: "data-highlight",
    headline,
    supportText,
    metric,
    accentText: index === 0 ? "Key Metric" : undefined,
    visualIdea:
      "右半分に巨大な数値。数値はaccent色、単位は黒。背景にうっすらとした円形装飾。",
    designInstruction: stripBannedTerms(
      [
        "数値はスライド上で最も大きく(画面高の30%超)、accent色で強調。",
        "左半分にラベル(label)・補足(supportText)。テキストはbody設定。",
        "上部に細い primary色のラインで区切る。背景は白。",
      ].join("\n"),
    ),
    editorNote: `数値「${metric.value}${metric.unit ?? ""}」が主役。周辺要素は控えめに。`,
    sourceBlockIds: [metricBlock.block.blockId],
  };
}

function pickPrimaryNumber(numbers: string[], sentence: string): string {
  // 「急速 〜 N 分」「N 分でチャージ」など速度系では時間を主役に。
  if (/急速|短時間|短縮|チャージ|時短/.test(sentence)) {
    const time = numbers.find((n) => /(分|時間|秒)/.test(n));
    if (time) return time;
  }
  // 「N% まで M 分」のように qualifier+focal の構造のときも focal を選ぶ。
  if (/%\s*まで/.test(sentence) || /％\s*まで/.test(sentence)) {
    const focal = numbers.find((n) => /(分|時間|秒|円|kg)/.test(n));
    if (focal) return focal;
  }
  return numbers[0];
}

function parseMetric(num: string, sentence: string): SlideMetric {
  const unitMatch = /\d[\d,.]*\s*(%|％|円|倍|人|件|万|億|時間|分|秒|日|kg|kWh|割)/.exec(num);
  let value = num;
  let unit: string | undefined;
  if (unitMatch) {
    unit = unitMatch[1];
    value = num.replace(unit, "").trim();
  }

  // 数値の直後にある「漢字+(化|アップ|改善|...)」を label として抽出
  // 「25 分」のように空白で分割されている可能性があるので compact 化して照合する。
  let label: string | undefined;
  const compact = sentence.replace(/\s+/g, "");
  const idx = compact.indexOf(num);
  if (idx !== -1) {
    const after = compact.slice(idx + num.length).trim();
    const goalMatch = /^([一-龯]{2,8}(化|アップ|ダウン|改善|向上|削減|短縮))/.exec(after);
    if (goalMatch) {
      label = goalMatch[1];
    } else {
      const nounMatch = /^([一-龯]{2,6})/.exec(after);
      if (nounMatch) label = nounMatch[1];
    }
  }
  return { value, unit, label };
}

function extractMetricHeadline(metric: SlideMetric, sentence: string): string {
  // 1. ドメイン頻出パターン優先（短く力強い見出し）
  if (/急速[充|チ]/.test(sentence) || /急速.{0,3}充電|急速.{0,3}チャージ/.test(sentence))
    return "急速チャージに対応";
  if (/連続稼働|連続使用|長時間/.test(sentence)) return "長時間稼働";
  if (/防塵|防滴|防水|耐水/.test(sentence)) return "タフな耐性";

  // 2. label が「〇〇化 / 〇〇改善 / 〇〇削減」形式なら "圧倒的な〇〇化" を見出しに
  if (metric.label && /(化|アップ|改善|向上|削減|短縮|ダウン)$/.test(metric.label)) {
    if (/従来|比べて|比/.test(sentence)) return `従来比、${metric.label}`;
    return `圧倒的な${metric.label}`;
  }

  // 3. 数値より前を見出し候補に（短い場合のみ）
  const cleaned = sentence.replace(/[。.!?！？]$/, "");
  const numWhole = `${metric.value}${metric.unit ?? ""}`;
  const idx = cleaned.indexOf(numWhole);
  if (idx > 0) {
    const before = cleaned
      .slice(0, idx)
      .replace(/^[\s　]+/, "")
      .replace(/[、,はがでをにと]+\s*$/, "")
      .trim();
    if (before.length > 0 && before.length <= 16) return before;
  }

  return metric.label ?? "数字で見るポイント";
}

// ---------- 6. Feature cards ----------

function buildFeatureCards(
  ctx: Categorized,
): Omit<Slide, "slideId" | "slideNumber"> {
  const top = ctx.featureBullets.slice(0, 3).map((b, i) => {
    const { label, description } = splitBulletToLabel(b.text);
    return {
      label,
      description,
      icon: featureIcon(b.text, i),
    };
  });
  const ctxName = ctx.productName
    ? `${shortProductCode(ctx.productName)} の`
    : "";
  return {
    chapterId: "ch_005",
    chapterTitle: chapterTitleFor("feature"),
    layoutType: "feature-cards",
    headline: clampHeadline(
      top.length === 3
        ? `${ctxName}選ばれる 3 つの理由`
        : `${ctxName}主な特長`,
    ),
    supportText: top.length === 3 ? "現場で支持されている、3 つのポイント。" : undefined,
    keyPoints: top,
    visualIdea: "3カード均等配置。各カード上にアイコン円。",
    designInstruction: stripBannedTerms(
      [
        "白カード3枚を等幅に配置。各カード上端に accent 色 4px ライン。",
        "アイコン円は primary 色の薄塗り(15%)、中に短い記号 or 数字。",
        "カード内: アイコン → 見出し(太字) → 説明 の縦積み。",
      ].join("\n"),
    ),
    editorNote: "アイコンは抽象度高めでOK。語尾を揃え、各カードの文字数も揃える。",
    sourceBlockIds: top.length
      ? ctx.featureBullets.slice(0, 3).map((b) => b.blockId)
      : [],
  };
}

function buildFeatureCardsFromSolutions(
  ctx: Categorized,
): Omit<Slide, "slideId" | "slideNumber"> {
  const top = ctx.solutionBlocks.slice(0, 3).map((b, i) => {
    const sentence = splitSentences(b.text)[0] ?? b.text;
    return {
      label: shortLabel(sentence),
      description: trimSentence(sentence, 40),
      icon: String(i + 1).padStart(2, "0"),
    };
  });
  return {
    chapterId: "ch_005",
    chapterTitle: chapterTitleFor("feature"),
    layoutType: "feature-cards",
    headline: clampHeadline("主な特長"),
    keyPoints: top,
    visualIdea: "3カード均等配置。各カードに番号バッジ。",
    designInstruction: stripBannedTerms(
      "白カード3枚均等。番号バッジは accent 色背景。\n見出しと本文の文字サイズは2段階のみ。",
    ),
    editorNote: "解決策の要素から特長を抽出。語尾を揃える。",
    sourceBlockIds: ctx.solutionBlocks.slice(0, 3).map((b) => b.blockId),
  };
}

function splitBulletToLabel(text: string): {
  label: string;
  description?: string;
} {
  // "業界最軽量クラスの 4.2kg" → label="4.2kg", description="業界最軽量クラス"
  const numMatch = /(\d[\d,.]*\s*(?:%|％|円|倍|人|件|万|億|時間|分|秒|日|kg|kWh|割))/.exec(
    text,
  );
  if (numMatch) {
    const value = numMatch[1].replace(/\s+/g, "");
    const without = text.replace(numMatch[0], "").replace(/[のは]\s*$/, "").trim();
    return { label: value, description: without || undefined };
  }
  // "防塵・防滴 IP65 対応" → label="IP65 対応", description="防塵・防滴"
  const ipMatch = /(IP\d{2}|[A-Z]{2,}\d+)\s*(\S+)?/.exec(text);
  if (ipMatch) {
    const label = `${ipMatch[1]}${ipMatch[2] ? " " + ipMatch[2] : ""}`;
    const without = text.replace(ipMatch[0], "").replace(/[のは]\s*$/, "").trim();
    return { label, description: without || undefined };
  }
  // 短い箇条書き：先頭8文字を label
  if (text.length <= 16) return { label: text };
  const splitIdx = text.search(/[、。]/);
  if (splitIdx > 0 && splitIdx <= 14) {
    return {
      label: text.slice(0, splitIdx),
      description: text.slice(splitIdx + 1).trim(),
    };
  }
  return { label: text.slice(0, 14), description: text.slice(14) };
}

function featureIcon(text: string, fallbackIdx: number): string {
  if (/軽|kg|重/.test(text)) return "⚖";
  if (/時間|稼働|長持ち|連続/.test(text)) return "⏱";
  if (/防|耐|IP|水|塵/.test(text)) return "🛡";
  if (/速|急速|分/.test(text)) return "⚡";
  if (/安|信頼|品質/.test(text)) return "✓";
  return String(fallbackIdx + 1).padStart(2, "0");
}

// ---------- 7. Before / After ----------

function hasExplicitBeforeAfter(blocks: ParsedBlock[]): boolean {
  const text = blocks.map((b) => b.text).join("\n");
  return /(従来比|従来モデル|Before|After|以前|これまで)/.test(text);
}

function buildBeforeAfter(
  ctx: Categorized,
): Omit<Slide, "slideId" | "slideNumber"> {
  const beforeItems = ctx.problemSentences.slice(0, 3).map(shortLabel);
  const afterItems = ctx.featureBullets
    .slice(0, 3)
    .map((b) => splitBulletToLabel(b.text).label);
  return {
    chapterId: "ch_006",
    chapterTitle: chapterTitleFor("evidence"),
    layoutType: "before-after",
    headline: clampHeadline("Before / After"),
    supportText: "従来モデルと新型を比較。",
    comparison: {
      beforeLabel: "従来モデル",
      afterLabel: ctx.productName ? `新型 ${ctx.productName}` : "新型モデル",
      beforeItems,
      afterItems,
    },
    visualIdea: "左カードはbgMuted色、右カードはaccent色のうすい背景。",
    designInstruction: stripBannedTerms(
      [
        "左50%にBefore(グレートーン)、右50%にAfter(accent色トーン)。",
        "両カードは同じ高さ・同じ要素数を厳守。比較の対称性を出す。",
        "見出しは中央上部、上から細いガイドラインで左右を分割。",
      ].join("\n"),
    ),
    editorNote: "BeforeとAfterの項目数を揃える。語尾も揃える。",
    sourceBlockIds: [
      ...ctx.problemBlocks.slice(0, 2).map((b) => b.blockId),
      ...ctx.featureBullets.slice(0, 3).map((b) => b.blockId),
    ],
  };
}

// ---------- 8. Case study ----------

function buildCaseStudy(
  ctx: Categorized,
): Omit<Slide, "slideId" | "slideNumber"> {
  const target = ctx.caseBlocks[0];
  const quote = extractQuote(target.text) ?? trimSentence(target.text, 70);
  const numbers = target.numbers;
  const metric = numbers[0] ? parseMetric(numbers[0], target.text) : undefined;

  return {
    chapterId: "ch_007",
    chapterTitle: chapterTitleFor("case"),
    layoutType: "case-study",
    headline: clampHeadline("導入企業様の声"),
    supportText: quote,
    metric: metric ? { ...metric, label: metric.label ?? "改善率" } : undefined,
    visualIdea: "引用カード + 右に成果数値ブロック。会社ロゴ風の四角枠を下に。",
    accentText: "CASE STUDY",
    designInstruction: stripBannedTerms(
      [
        "左60%に引用カード(白背景 + primary色の左ボーダー4px + 大きな“マーク)。",
        "右40%に成果数値ブロック(accent色の薄塗り背景に大きな数値)。",
        "下部に細いプライマリラインで区切る。",
      ].join("\n"),
    ),
    editorNote: "実名が出ない場合は『導入企業A社』など匿名表記を検討。",
    sourceBlockIds: [target.blockId],
  };
}

function extractQuote(text: string): string | null {
  const m = /[「『]([^」』]+)[」』]/.exec(text);
  if (m) return m[1];
  return null;
}

// ---------- 9. CTA ----------

function buildCta(
  ctx: Categorized,
  request: GenerateRequest,
): Omit<Slide, "slideId" | "slideNumber"> {
  const ctaBlock = ctx.ctaBlock;
  const headline = ctaBlock
    ? extractCtaHeadline(ctaBlock.text)
    : `まずはお気軽にご相談ください`;
  const ctaText =
    request.designTemplate === "recruiting"
      ? "エントリーする"
      : request.designTemplate === "case_study"
        ? "資料をダウンロード"
        : "お問い合わせフォームへ";
  const supportText =
    ctaBlock?.text ?? "専門スタッフがすぐにお応えします。お気軽にご連絡ください。";

  return {
    chapterId: "ch_008",
    chapterTitle: chapterTitleFor("cta"),
    layoutType: "cta",
    headline: clampHeadline(headline),
    supportText: trimSentence(supportText, 80),
    ctaText,
    accentText: ctx.productName ? `for ${ctx.productName}` : undefined,
    visualIdea: "中央に大きな見出し。下にaccent色のボタン風要素。背景は白。",
    designInstruction: stripBannedTerms(
      [
        "中央寄せ。上から：見出し → 補足 → CTAボタン → 補助テキストの順。",
        "ボタンは accent (highlight) 色背景、白文字、角丸 12px、十分な余白(上下20px)。",
        "ボタン下に小さく補足テキスト。背景は白で清潔感を出す。",
      ].join("\n"),
    ),
    editorNote: "1スライド1CTA。問い合わせ先・URLは制作側で差し替え。",
    sourceBlockIds: ctaBlock ? [ctaBlock.blockId] : [],
  };
}

function extractCtaHeadline(text: string): string {
  const cleaned = text.replace(/[。.!?！？]$/, "").trim();
  // 原稿の言い回しが長くなりがちなので、頻出パターンは短く力強い営業コピーに置換する。
  if (/(お問い合わせ|フォーム|資料請求)/.test(cleaned)) return "まずは、無料でご相談ください";
  if (/(ご相談|無料相談)/.test(cleaned)) return "まずは、無料でご相談ください";
  if (/(エントリー|ご応募|応募)/.test(cleaned)) return "あなたの応募を、お待ちしています";
  if (/(資料|ダウンロード)/.test(cleaned)) return "詳しい資料を、無料でお届け";
  if (cleaned.length <= 24) return cleaned;
  return cleaned.slice(0, 24);
}

// ---------- chapters ----------

function groupIntoChapters(slides: Slide[]): Chapter[] {
  const ROLE_BY_LAYOUT: Record<LayoutType, ChapterRole> = {
    "opening-hook": "hook",
    "problem-detail": "problem",
    "solution-intro": "solution",
    "data-highlight": "evidence",
    "feature-cards": "feature",
    "before-after": "evidence",
    "case-study": "case",
    cta: "cta",
  };
  const PURPOSE_BY_ROLE: Record<ChapterRole, string> = {
    hook: "視聴者の自分事化",
    problem: "課題の構造を提示",
    solution: "解決策のコンセプト提示",
    feature: "主な特長の整理",
    evidence: "数値・データで裏付け",
    case: "導入企業の事例で説得力を補強",
    summary: "要点の再確認",
    cta: "行動喚起",
  };
  const SECONDS_BY_ROLE: Record<ChapterRole, number> = {
    hook: 15,
    problem: 30,
    solution: 30,
    feature: 30,
    evidence: 20,
    case: 25,
    summary: 15,
    cta: 15,
  };

  const chapters: Chapter[] = [];
  let lastChapterId: string | null = null;
  let lastRole: ChapterRole | null = null;

  for (const slide of slides) {
    const role = ROLE_BY_LAYOUT[slide.layoutType];
    if (role !== lastRole) {
      const chapterId = idFor("ch", chapters.length + 1);
      chapters.push({
        chapterId,
        title: chapterTitleFor(role),
        role,
        purpose: PURPOSE_BY_ROLE[role],
        estimatedSeconds: SECONDS_BY_ROLE[role],
        slideIds: [],
      });
      lastChapterId = chapterId;
      lastRole = role;
    }
    if (lastChapterId) {
      slide.chapterId = lastChapterId;
      chapters[chapters.length - 1].slideIds.push(slide.slideId);
      // estimated_seconds はスライド数で増減
      chapters[chapters.length - 1].estimatedSeconds = Math.max(
        SECONDS_BY_ROLE[chapters[chapters.length - 1].role],
        chapters[chapters.length - 1].slideIds.length *
          SECONDS_BY_ROLE[chapters[chapters.length - 1].role],
      );
    }
  }

  return chapters;
}

// ---------- helpers ----------

function clampHeadline(text: string): string {
  const cleaned = stripBannedTerms(text)
    .replace(/[。.!?！？]$/, "")
    .trim();
  if (cleaned.length <= HEADLINE_MAX) return cleaned;
  return cleaned.slice(0, HEADLINE_MAX - 1) + "…";
}

function shortLabel(text: string): string {
  const cleaned = text.replace(/[。.!?！？]$/, "").trim();
  if (cleaned.length <= 14) return cleaned;
  // 句読点で切る
  const cutIdx = cleaned.search(/[、。]/);
  if (cutIdx > 0 && cutIdx <= 14) return cleaned.slice(0, cutIdx);
  return cleaned.slice(0, 14);
}

function trimSentence(text: string, max: number): string {
  const cleaned = text.trim();
  if (cleaned.length <= max) return cleaned;
  return cleaned.slice(0, max - 1) + "…";
}

function endWithQuestion(text: string): string {
  if (/[?？]$/.test(text)) return text;
  return text.replace(/[。.!？]$/, "") + "?";
}

function splitSentences(text: string, sep: RegExp = /[。!?！？]/): string[] {
  return text
    .split(sep)
    .map((s) => s.trim())
    .filter(Boolean);
}

function trimToTarget<T>(items: T[], maxCount: number): T[] {
  if (items.length <= maxCount) return items;
  return items.slice(0, maxCount);
}

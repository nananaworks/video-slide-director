import type {
  ChapterRole,
  Chapter,
  ChecklistItem,
  ComparisonRow,
  FaqPair,
  GenerateRequest,
  GenerationNotice,
  LayoutType,
  ParsedBlock,
  ResolvedVideoType,
  Slide,
  SlideKeyPoint,
  SlideMetric,
  SlideStep,
} from "@/types";
import { idFor } from "@/lib/ids";
import { stripBannedTerms } from "@/lib/templates/bannedTerms";
import { chapterTitleFor } from "@/lib/templates/designTemplates";

const HEADLINE_MAX = 26;

type SlideDraft = Omit<Slide, "slideId" | "slideNumber">;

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
): { slides: Slide[]; chapters: Chapter[]; notices: GenerationNotice[] } {
  // 1. ターゲット枚数を決定（desiredSlideCount は必須、上限 50 枚）
  const clampedCount = Math.max(1, Math.min(50, request.desiredSlideCount));
  const target = {
    min: Math.max(1, clampedCount - 1),
    max: clampedCount + 1,
    sweetSpot: clampedCount,
  };

  // 2. videoType でフロー分岐（各 composer は targetCount を受けて自身でスケール）
  let draft: SlideDraft[];
  const notices: GenerationNotice[] = [];
  switch (videoType) {
    case "manual":
      draft = composeManualSlides(blocks, target.sweetSpot);
      break;
    case "training":
      draft = composeTrainingSlides(blocks, target.sweetSpot);
      break;
    case "faq":
      draft = composeFaqSlides(blocks, request, target.sweetSpot);
      break;
    case "awareness":
      draft = composeAwarenessSlides(blocks, request, target.sweetSpot);
      break;
    case "comparison":
      draft = composeComparisonSlides(blocks, request, target.sweetSpot);
      break;
    default:
      draft = composeSalesSlides(blocks, request, videoType, target.sweetSpot);
      break;
  }

  // 3. 希望枚数に合わせて拡縮（最終調整）
  draft = adjustToCount(draft, target.sweetSpot, blocks, videoType);

  // 4. 原稿量が少ないのに大量を要求された場合は警告
  if (draft.length < clampedCount - 2) {
    notices.push({
      level: "warning",
      message: `希望スライド枚数 ${clampedCount} に対し、原稿量からは ${draft.length} 枚しか生成できませんでした。原稿を増やすか、希望枚数を下げてください。`,
    });
  }

  // 5. 番号と ID を確定
  const slides: Slide[] = draft.map((s, i) => ({
    ...s,
    slideId: idFor("sl", i + 1),
    slideNumber: i + 1,
  }));

  const chapters = groupIntoChapters(slides);
  // chapter 側の title を slide にも反映
  for (const chapter of chapters) {
    for (const slide of slides.filter((s) => s.chapterId === chapter.chapterId)) {
      slide.chapterTitle = chapter.title;
    }
  }

  return { slides, chapters, notices };
}

// ============================================================
// セールス系（既存フロー）
// ============================================================

function composeSalesSlides(
  blocks: ParsedBlock[],
  request: GenerateRequest,
  videoType: ResolvedVideoType,
  targetCount: number,
): SlideDraft[] {
  const ctx = categorize(blocks);
  const draft: SlideDraft[] = [];

  draft.push(buildOpeningHook(ctx, videoType));

  const problemKeyPoints = extractProblemKeyPoints(ctx);
  if (problemKeyPoints.length >= 2) {
    draft.push(buildProblemDetail(ctx, problemKeyPoints));
  }

  if (ctx.solutionBlocks.length > 0 || ctx.productName) {
    draft.push(buildSolutionIntro(ctx));
  }

  // data-highlight（営業/数値訴求型のみ、最大2枚）
  const dataMax = 2;
  const allowData = videoType === "product_intro" || videoType === "problem_solving";
  if (allowData) {
    for (let i = 0; i < Math.min(ctx.metricBlocks.length, dataMax); i++) {
      draft.push(buildDataHighlight(ctx, ctx.metricBlocks[i], i));
    }
  }

  if (ctx.featureBullets.length >= 2) {
    draft.push(buildFeatureCards(ctx));
  } else if (ctx.solutionBlocks.length >= 2) {
    draft.push(buildFeatureCardsFromSolutions(ctx));
  }

  if (hasExplicitBeforeAfter(blocks) && ctx.featureBullets.length >= 2) {
    draft.push(buildBeforeAfter(ctx));
  }

  if (ctx.caseBlocks.length > 0) {
    draft.push(buildCaseStudy(ctx));
  }

  draft.push(buildCta(ctx, request));

  // ターゲットの 1.4 倍に達するまでは無理に削らない
  return draft.slice(0, Math.max(draft.length, Math.round(targetCount * 1.4)));
}

// ============================================================
// 解説・マニュアル型
// ============================================================

function composeManualSlides(
  blocks: ParsedBlock[],
  targetCount: number,
): SlideDraft[] {
  const title = pickTitle(blocks) ?? "操作・設定マニュアル";
  const steps = extractSteps(blocks);
  const checklist = extractChecklist(blocks);
  const cautions = extractCautions(blocks);
  const prerequisites = extractPrerequisites(blocks);
  const stumbles = extractStumbles(blocks);

  // ---------- targetCount に応じたスケーリング ----------
  const stepsPerSlide = targetCount >= 15 ? 1 : targetCount >= 10 ? 2 : 3;
  const includeAgenda = targetCount >= 12;
  const includeScreenPerStep = targetCount >= 18 && steps.length > 0;
  const splitPrereqs = targetCount >= 14 && prerequisites.length >= 2;
  const splitCautions = targetCount >= 12 && cautions.length >= 2;
  const splitStumbles = targetCount >= 12 && stumbles.length >= 2;
  const splitChecklist = targetCount >= 16 && checklist.length >= 4;

  const draft: SlideDraft[] = [];

  // 1. 表紙
  draft.push({
    chapterId: "ch_001",
    chapterTitle: chapterTitleFor("hook"),
    layoutType: "opening-hook",
    headline: clampHeadline(title),
    supportText: "この動画で、操作手順と注意点を分かりやすく解説します。",
    accentText: "MANUAL",
    visualIdea: "落ち着いた背景に、タイトルとアジェンダを大きく。",
    designInstruction: stripBannedTerms(
      "落ち着いたトーンの背景。タイトルを左寄せで大きく。営業色は出さない。",
    ),
    editorNote: "マニュアル動画の表紙。視聴者の前提を整理。",
    sourceBlockIds: [],
  });

  // 2. この動画で分かること（アジェンダ）
  if (includeAgenda) {
    const agenda: string[] = [];
    if (prerequisites.length > 0) agenda.push("事前に確認すること");
    if (steps.length > 0) agenda.push(`操作手順（全${steps.length}ステップ）`);
    if (cautions.length > 0) agenda.push("注意すべきポイント");
    if (stumbles.length > 0) agenda.push("よくあるつまずきと対処");
    if (checklist.length > 0) agenda.push("操作後のチェック項目");
    draft.push({
      chapterId: "ch_001",
      chapterTitle: chapterTitleFor("hook"),
      layoutType: "summary-points",
      headline: clampHeadline("この動画で分かること"),
      summaryPoints: agenda.slice(0, 5),
      designInstruction: stripBannedTerms(
        "アジェンダ箇条書き。視聴者に動画全体の見通しを与える。",
      ),
      editorNote: "学習者の心の準備を整える。",
      sourceBlockIds: [],
    });
  }

  // 3. 前提条件
  if (splitPrereqs) {
    // 個別 checklist スライド（1スライド1〜2項目）
    const perSlide = 2;
    for (let i = 0; i < prerequisites.length; i += perSlide) {
      const group = prerequisites.slice(i, i + perSlide);
      draft.push({
        chapterId: "ch_prereq",
        chapterTitle: chapterTitleFor("prerequisite"),
        layoutType: "checklist",
        headline: clampHeadline(
          i === 0 ? "はじめに確認すること" : `事前準備 (${i + 1}〜)`,
        ),
        checklist: group,
        designInstruction: stripBannedTerms(
          "前提条件を少数ずつ提示。確実に視聴者に確認させる。",
        ),
        editorNote: "1項目ずつ視聴者に確認時間を与える。",
        sourceBlockIds: [],
      });
    }
  } else if (prerequisites.length > 0) {
    draft.push({
      chapterId: "ch_prereq",
      chapterTitle: chapterTitleFor("prerequisite"),
      layoutType: "checklist",
      headline: clampHeadline("はじめに確認すること"),
      supportText: "操作の前に、以下を確認してください。",
      checklist: prerequisites,
      designInstruction: stripBannedTerms(
        "白〜薄青背景。チェックリスト型レイアウト。色は控えめ、可読性優先。",
      ),
      editorNote: "前提条件が満たせない場合は手順に進めない旨を補足。",
      sourceBlockIds: [],
    });
  }

  // 4. 全体の流れ（俯瞰）
  if (steps.length >= 2) {
    draft.push({
      chapterId: "ch_overview",
      chapterTitle: chapterTitleFor("step"),
      layoutType: "summary-points",
      headline: clampHeadline("全体の流れ"),
      supportText: `全部で ${steps.length} ステップ。順に解説します。`,
      summaryPoints: steps.map((s) => s.title).slice(0, 6),
      designInstruction: stripBannedTerms(
        "ステップ全体を番号付きリストで俯瞰。次の詳細スライドの予告として配置。",
      ),
      editorNote: "視聴者の見通しを良くするための俯瞰スライド。",
      sourceBlockIds: [],
    });
  }

  // 5. 各 STEP — stepsPerSlide で粒度を変える
  for (let i = 0; i < steps.length; i += stepsPerSlide) {
    const group = steps.slice(i, i + stepsPerSlide);
    const headline =
      stepsPerSlide === 1
        ? `STEP ${group[0].number}: ${group[0].title}`
        : i === 0
          ? "操作手順"
          : `操作手順 (${i + 1}〜)`;
    draft.push({
      chapterId: "ch_step",
      chapterTitle: chapterTitleFor("step"),
      layoutType: "step-guide",
      headline: clampHeadline(headline),
      steps: group,
      designInstruction: stripBannedTerms(
        "ステップカードを横並びで配置。番号バッジ + タイトル + 補足。色は落ち着いたトーン。",
      ),
      editorNote:
        stepsPerSlide === 1
          ? "1ステップずつ大きく表示し、視聴者の理解時間を確保。"
          : "1スライドに複数ステップ。グループ単位で進行。",
      sourceBlockIds: [],
    });

    // 各 STEP に画面解説スライドを追加（targetCount が大きい場合）
    if (includeScreenPerStep && stepsPerSlide === 1) {
      const step = group[0];
      draft.push({
        chapterId: "ch_step",
        chapterTitle: chapterTitleFor("step"),
        layoutType: "screen-explanation",
        headline: clampHeadline(`STEP ${step.number} の画面操作`),
        keyPoints: [
          {
            label: step.title,
            description: step.description,
            icon: String(step.number).padStart(2, "0"),
          },
        ],
        screenCaption: `STEP ${step.number} の操作画面`,
        designInstruction: stripBannedTerms(
          "左に画面キャプチャ枠、右に該当ステップの注釈。番号バッジで対応付け。",
        ),
        editorNote:
          "実際の画面キャプチャを差し替え。クリック位置にピンを置くと親切。",
        sourceBlockIds: [],
      });
    }
  }

  // 6. 画面解説（per-step ではなく統合版、原稿に画面言及がある場合）
  if (!includeScreenPerStep) {
    const screenBlocks = blocks.filter(
      (b) =>
        b.tags.includes("image") ||
        /画面|キャプチャ|スクショ|スクリーン/.test(b.text),
    );
    if (screenBlocks.length > 0) {
      const annotations: SlideKeyPoint[] = screenBlocks
        .slice(0, 3)
        .map((b, i) => ({
          label: shortLabel(b.text),
          description: trimSentence(b.text, 60),
          icon: String(i + 1),
        }));
      draft.push({
        chapterId: "ch_screen",
        chapterTitle: chapterTitleFor("step"),
        layoutType: "screen-explanation",
        headline: clampHeadline("画面のポイント"),
        keyPoints: annotations,
        screenCaption: "操作画面のスクリーンショット",
        designInstruction: stripBannedTerms(
          "左に画面キャプチャ枠、右に注釈リスト。注釈番号と画面上のピンを対応。",
        ),
        editorNote: "実際のキャプチャは制作時に差し替え。注釈位置は要確認。",
        sourceBlockIds: screenBlocks.slice(0, 3).map((b) => b.blockId),
      });
    }
  }

  // 7. 注意点
  if (splitCautions) {
    for (let i = 0; i < cautions.length; i++) {
      draft.push({
        chapterId: "ch_caution",
        chapterTitle: chapterTitleFor("caution"),
        layoutType: "caution-note",
        headline: clampHeadline(
          cautions.length === 1 ? "注意点" : `注意点 ${i + 1}`,
        ),
        cautionLevel: "warning",
        cautionItems: [cautions[i]],
        designInstruction: stripBannedTerms(
          "1枚1注意点。WARNING ボックスを画面中央に大きく。",
        ),
        editorNote: "重要度に応じて INFO / CAUTION / WARNING を使い分け。",
        sourceBlockIds: [],
      });
    }
  } else if (cautions.length > 0) {
    draft.push({
      chapterId: "ch_caution",
      chapterTitle: chapterTitleFor("caution"),
      layoutType: "caution-note",
      headline: clampHeadline("注意点"),
      supportText: "次のポイントを必ず確認してください。",
      cautionLevel: "warning",
      cautionItems: cautions,
      designInstruction: stripBannedTerms(
        "黄色〜オレンジ系のCAUTIONボックス。アイコンと項目リストで明確に。",
      ),
      editorNote: "重要度に応じて INFO / CAUTION / WARNING を使い分け。",
      sourceBlockIds: [],
    });
  }

  // 8. よくあるつまずき
  if (splitStumbles) {
    for (let i = 0; i < stumbles.length; i++) {
      draft.push({
        chapterId: "ch_caution",
        chapterTitle: chapterTitleFor("caution"),
        layoutType: "caution-note",
        headline: clampHeadline(
          stumbles.length === 1 ? "よくあるつまずき" : `つまずき ${i + 1}`,
        ),
        cautionLevel: "info",
        cautionItems: [stumbles[i]],
        designInstruction: stripBannedTerms(
          "1枚1ケース。INFO ボックスで原因 → 対処を併記しやすく。",
        ),
        editorNote: "原因→対処の順で記述するとわかりやすい。",
        sourceBlockIds: [],
      });
    }
  } else if (stumbles.length > 0) {
    draft.push({
      chapterId: "ch_caution",
      chapterTitle: chapterTitleFor("caution"),
      layoutType: "caution-note",
      headline: clampHeadline("よくあるつまずき"),
      cautionLevel: "info",
      cautionItems: stumbles,
      designInstruction: stripBannedTerms(
        "青系のINFOボックス。原因と対処の対応付けを明確に。",
      ),
      editorNote: "原因→対処の順で記述するとわかりやすい。",
      sourceBlockIds: [],
    });
  }

  // 9. 仕上げ確認 checklist
  if (splitChecklist) {
    const per = 3;
    for (let i = 0; i < checklist.length; i += per) {
      const group = checklist.slice(i, i + per);
      draft.push({
        chapterId: "ch_check",
        chapterTitle: chapterTitleFor("caution"),
        layoutType: "checklist",
        headline: clampHeadline(
          i === 0 ? "最後に確認" : `最終チェック (${i + 1}〜)`,
        ),
        checklist: group,
        designInstruction: stripBannedTerms(
          "チェックボックスとラベル。少数ずつ提示して確実に確認。",
        ),
        editorNote: "視聴者が一緒に確認しながら進めるイメージ。",
        sourceBlockIds: [],
      });
    }
  } else if (checklist.length > 0) {
    draft.push({
      chapterId: "ch_check",
      chapterTitle: chapterTitleFor("caution"),
      layoutType: "checklist",
      headline: clampHeadline("最後に確認"),
      supportText: "操作後、以下が問題なく完了しているか確認してください。",
      checklist,
      designInstruction: stripBannedTerms(
        "チェックボックスとラベルで構成。背景は薄青。色は控えめに。",
      ),
      editorNote: "実運用で抜けやすい項目を優先。",
      sourceBlockIds: [],
    });
  }

  // 10. まとめ
  draft.push({
    chapterId: "ch_summary",
    chapterTitle: chapterTitleFor("summary"),
    layoutType: "summary-points",
    headline: clampHeadline("まとめ"),
    summaryPoints: composeManualSummary(steps, cautions),
    designInstruction: stripBannedTerms(
      "重要な3〜5点に絞って再掲。営業色は出さない。",
    ),
    editorNote: "新しい情報は入れず、本編の要点だけを再掲。",
    sourceBlockIds: [],
  });

  return draft;
}

function composeManualSummary(
  steps: SlideStep[],
  cautions: string[],
): string[] {
  const points: string[] = [];
  if (steps.length > 0) {
    points.push(`手順は全 ${steps.length} ステップ`);
  }
  for (const s of steps.slice(0, 3)) {
    points.push(s.title);
  }
  if (cautions.length > 0) {
    points.push(`注意点: ${cautions[0]}`);
  }
  return points.slice(0, 5);
}

// ============================================================
// 研修・教育型
// ============================================================

function composeTrainingSlides(
  blocks: ParsedBlock[],
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  targetCount: number,
): SlideDraft[] {
  const title = pickTitle(blocks) ?? "社内研修";
  const draft: SlideDraft[] = [];

  // 1. 今日のテーマ
  draft.push({
    chapterId: "ch_001",
    chapterTitle: chapterTitleFor("hook"),
    layoutType: "opening-hook",
    headline: clampHeadline(title),
    supportText: "今日のテーマと、押さえてほしいポイントをご紹介します。",
    accentText: "TRAINING",
    visualIdea: "落ち着いた背景。タイトルとサブタイトル。",
    designInstruction: stripBannedTerms("研修動画の表紙。営業色を出さない。"),
    editorNote: "対象者(新人/全社員等)を明記すると親切。",
    sourceBlockIds: [],
  });

  // 2. なぜ重要か
  const importance = blocks.find(
    (b) =>
      b.kind !== "heading" && /(重要|大切|なぜ|理由|背景)/.test(b.text),
  );
  if (importance) {
    draft.push({
      chapterId: "ch_002",
      chapterTitle: chapterTitleFor("problem"),
      layoutType: "summary-points",
      headline: clampHeadline("なぜ重要か"),
      supportText: trimSentence(importance.text, 100),
      summaryPoints: extractTopSentences(importance.text, 3),
      designInstruction: stripBannedTerms(
        "理由を箇条書きで提示。背景・目的を共有。",
      ),
      editorNote: "現場感のある具体例を1つ添えると伝わりやすい。",
      sourceBlockIds: [importance.blockId],
    });
  }

  // 3. 基本知識
  const featureBullets = blocks.filter((b) => b.kind === "bullet");
  if (featureBullets.length >= 2) {
    draft.push({
      chapterId: "ch_003",
      chapterTitle: chapterTitleFor("feature"),
      layoutType: "feature-cards",
      headline: clampHeadline("基本のポイント"),
      keyPoints: featureBullets.slice(0, 3).map((b, i) => {
        const { label, description } = splitBulletToLabel(b.text);
        return { label, description, icon: String(i + 1) };
      }),
      designInstruction: stripBannedTerms(
        "基本知識を3つに整理。落ち着いた色味のカードで。",
      ),
      editorNote: "用語は社内で統一されたものを使う。",
      sourceBlockIds: featureBullets.slice(0, 3).map((b) => b.blockId),
    });
  }

  // 4-5. NG例 / OK例（comparison-table）
  const ngVsOk = extractNgOk(blocks);
  if (ngVsOk.length > 0) {
    draft.push({
      chapterId: "ch_004",
      chapterTitle: chapterTitleFor("comparison"),
      layoutType: "comparison-table",
      headline: clampHeadline("NG例 / OK例"),
      comparisonRows: ngVsOk,
      comparisonHeaders: { optionA: "NG", optionB: "OK" },
      designInstruction: stripBannedTerms(
        "比較表でNG/OKを左右に。OK列を強調。",
      ),
      editorNote: "実例があれば差し替え。社内ルールに照らして確認。",
      sourceBlockIds: [],
    });
  }

  // 6. チェックポイント
  const checklist = extractChecklist(blocks);
  if (checklist.length > 0) {
    draft.push({
      chapterId: "ch_005",
      chapterTitle: chapterTitleFor("caution"),
      layoutType: "checklist",
      headline: clampHeadline("チェックポイント"),
      checklist,
      designInstruction: stripBannedTerms(
        "チェックリスト型。研修後の自己点検に使えるように。",
      ),
      editorNote: "現場に持ち帰って活用できる粒度に。",
      sourceBlockIds: [],
    });
  }

  // 7. まとめ
  draft.push({
    chapterId: "ch_summary",
    chapterTitle: chapterTitleFor("summary"),
    layoutType: "summary-points",
    headline: clampHeadline("今日のまとめ"),
    summaryPoints: extractKeySentences(blocks, 5),
    designInstruction: stripBannedTerms("重要点を3-5に再掲。"),
    editorNote: "問い合わせ先/相談先があれば最後に追記。",
    sourceBlockIds: [],
  });

  return draft;
}

// ============================================================
// FAQ 型
// ============================================================

function composeFaqSlides(
  blocks: ParsedBlock[],
  request: GenerateRequest,
  targetCount: number,
): SlideDraft[] {
  const title = pickTitle(blocks) ?? "よくある質問";
  const qaPairs = extractFaqPairs(blocks);
  const draft: SlideDraft[] = [];

  // 1. Cover
  draft.push({
    chapterId: "ch_001",
    chapterTitle: chapterTitleFor("hook"),
    layoutType: "opening-hook",
    headline: clampHeadline(title),
    supportText: `よく寄せられる ${qaPairs.length || "複数の"} 質問にお答えします。`,
    accentText: "FAQ",
    visualIdea: "落ち着いた背景にタイトル。",
    designInstruction: stripBannedTerms("FAQ動画のオープニング。"),
    editorNote: "想定視聴者を冒頭で明示する。",
    sourceBlockIds: [],
  });

  // 2-N. Q&A スライド — targetCount が大きいほど 1スライドの Q&A 数を減らす
  const perSlide = targetCount >= 15 ? 1 : 2;
  for (let i = 0; i < qaPairs.length; i += perSlide) {
    const group = qaPairs.slice(i, i + perSlide);
    draft.push({
      chapterId: "ch_qa",
      chapterTitle: chapterTitleFor("qa"),
      layoutType: "faq",
      headline: clampHeadline(
        i === 0 ? "よくあるご質問" : `よくあるご質問 (${i + 1}〜)`,
      ),
      faqPairs: group,
      designInstruction: stripBannedTerms(
        "Q/A カード型レイアウト。回答は簡潔に。",
      ),
      editorNote: "1スライド2〜3問。長い回答は分割。",
      sourceBlockIds: [],
    });
  }

  // 補足
  draft.push({
    chapterId: "ch_summary",
    chapterTitle: chapterTitleFor("summary"),
    layoutType: "summary-points",
    headline: clampHeadline("お役に立てば幸いです"),
    summaryPoints: [
      "解決しなかった場合はサポート窓口へ",
      "資料はダウンロード可能です",
    ],
    designInstruction: stripBannedTerms("ソフトなまとめスライド。"),
    editorNote: "問い合わせ先の URL/番号は制作時に差し替え。",
    sourceBlockIds: [],
  });

  // 問い合わせ
  draft.push(buildCta(categorize(blocks), request));

  return draft;
}

// ============================================================
// 注意喚起・啓発型
// ============================================================

function composeAwarenessSlides(
  blocks: ParsedBlock[],
  request: GenerateRequest,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  targetCount: number,
): SlideDraft[] {
  const title = pickTitle(blocks) ?? "注意喚起";
  const draft: SlideDraft[] = [];

  // 1. 注意喚起 cover
  draft.push({
    chapterId: "ch_001",
    chapterTitle: chapterTitleFor("hook"),
    layoutType: "caution-note",
    headline: clampHeadline(title),
    supportText: "事故・トラブルを防ぐため、以下を確認してください。",
    cautionLevel: "warning",
    cautionItems: extractTopSentences(blocks.map((b) => b.text).join("\n"), 2),
    accentText: "ATTENTION",
    designInstruction: stripBannedTerms("黄色系のCAUTIONボックスで導入。"),
    editorNote: "深刻度に応じて DANGER に変更。",
    sourceBlockIds: [],
  });

  // 2. 起こりやすい問題（problem-detail）
  const ctx = categorize(blocks);
  const problemKeyPoints = extractProblemKeyPoints(ctx);
  if (problemKeyPoints.length >= 2) {
    draft.push(buildProblemDetail(ctx, problemKeyPoints));
  }

  // 3. 原因
  const causes = blocks.filter(
    (b) =>
      b.kind !== "heading" && /(原因|理由|なぜ)/.test(b.text),
  );
  if (causes.length > 0) {
    draft.push({
      chapterId: "ch_cause",
      chapterTitle: chapterTitleFor("problem"),
      layoutType: "summary-points",
      headline: clampHeadline("主な原因"),
      summaryPoints: causes
        .slice(0, 4)
        .map((b) => shortLabel(b.text))
        .filter(Boolean),
      designInstruction: stripBannedTerms("原因を整理して提示。"),
      editorNote: "原因と対策が混ざらないように。",
      sourceBlockIds: causes.slice(0, 4).map((b) => b.blockId),
    });
  }

  // 4. NG行動（caution-note danger）
  const ngs = blocks
    .filter(
      (b) =>
        b.kind !== "heading" &&
        /(やってはいけない|NG|禁止|してはいけない|危険)/.test(b.text),
    )
    .slice(0, 5)
    .map((b) => shortLabel(b.text));
  if (ngs.length > 0) {
    draft.push({
      chapterId: "ch_ng",
      chapterTitle: chapterTitleFor("caution"),
      layoutType: "caution-note",
      headline: clampHeadline("やってはいけないこと"),
      cautionLevel: "danger",
      cautionItems: ngs,
      designInstruction: stripBannedTerms(
        "赤系のWARNINGボックス。視認性最優先。",
      ),
      editorNote: "実例があれば追加して理解を促す。",
      sourceBlockIds: [],
    });
  }

  // 5. 正しい対応（checklist）
  const checklist = extractChecklist(blocks);
  if (checklist.length > 0) {
    draft.push({
      chapterId: "ch_check",
      chapterTitle: chapterTitleFor("caution"),
      layoutType: "checklist",
      headline: clampHeadline("正しい対応"),
      checklist,
      designInstruction: stripBannedTerms("正しい行動をチェックリストで提示。"),
      editorNote: "判断ポイントごとにラベル化。",
      sourceBlockIds: [],
    });
  }

  // 6. 相談窓口 / CTA
  draft.push(buildCta(ctx, request));

  return draft;
}

// ============================================================
// 比較検討型
// ============================================================

function composeComparisonSlides(
  blocks: ParsedBlock[],
  request: GenerateRequest,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  targetCount: number,
): SlideDraft[] {
  const title = pickTitle(blocks) ?? "比較検討";
  const draft: SlideDraft[] = [];

  // 1. 比較テーマ
  draft.push({
    chapterId: "ch_001",
    chapterTitle: chapterTitleFor("hook"),
    layoutType: "opening-hook",
    headline: clampHeadline(title),
    supportText: "選択肢を整理し、判断のポイントをご紹介します。",
    accentText: "COMPARE",
    visualIdea: "シンプルなオープニング。",
    designInstruction: stripBannedTerms("過剰な営業色は避ける。"),
    editorNote: "比較対象を冒頭で明示する。",
    sourceBlockIds: [],
  });

  // 2. 比較ポイント
  const points = extractComparisonPoints(blocks);
  if (points.length > 0) {
    draft.push({
      chapterId: "ch_002",
      chapterTitle: chapterTitleFor("feature"),
      layoutType: "summary-points",
      headline: clampHeadline("比較のポイント"),
      summaryPoints: points,
      designInstruction: stripBannedTerms("比較軸を箇条書きで整理。"),
      editorNote: "客観的な軸を選ぶ。",
      sourceBlockIds: [],
    });
  }

  // 3. 比較表
  const rows = extractComparisonTable(blocks);
  if (rows.length > 0) {
    draft.push({
      chapterId: "ch_003",
      chapterTitle: chapterTitleFor("comparison"),
      layoutType: "comparison-table",
      headline: clampHeadline("比較表"),
      comparisonRows: rows,
      comparisonHeaders: { optionA: "A案", optionB: "B案" },
      designInstruction: stripBannedTerms("項目別比較表。"),
      editorNote: "推奨列を強調。",
      sourceBlockIds: [],
    });
  }

  // 4. おすすめ / まとめ
  draft.push({
    chapterId: "ch_summary",
    chapterTitle: chapterTitleFor("summary"),
    layoutType: "summary-points",
    headline: clampHeadline("おすすめ"),
    summaryPoints: extractKeySentences(blocks, 3),
    designInstruction: stripBannedTerms("結論と判断基準を提示。"),
    editorNote: "推奨理由を簡潔に。",
    sourceBlockIds: [],
  });

  draft.push(buildCta(categorize(blocks), request));

  return draft;
}

// ============================================================
// 枚数調整（拡縮）
// ============================================================

function adjustToCount(
  draft: SlideDraft[],
  targetCount: number,
  blocks: ParsedBlock[],
  videoType: ResolvedVideoType,
): SlideDraft[] {
  const min = Math.max(1, targetCount - 1);
  const max = Math.min(50, targetCount + 1);

  // 適正範囲内ならそのまま
  if (draft.length >= min && draft.length <= max) return draft;

  // ---------- 多すぎる場合：保護スライドを残しつつ間引く ----------
  if (draft.length > max) {
    const protectedLayouts: LayoutType[] = [
      "opening-hook",
      "summary-points",
      "cta",
    ];
    const protectedCount = draft.filter((s) =>
      protectedLayouts.includes(s.layoutType),
    ).length;
    const allowedNonProtected = Math.max(0, max - protectedCount);

    const result: SlideDraft[] = [];
    let nonProtectedTaken = 0;
    for (const s of draft) {
      if (protectedLayouts.includes(s.layoutType)) {
        result.push(s);
      } else if (nonProtectedTaken < allowedNonProtected) {
        result.push(s);
        nonProtectedTaken++;
      }
    }
    return result.slice(0, max);
  }

  // ---------- 少なすぎる場合：複数戦略で拡張 ----------
  const expanded = [...draft];
  const bullets = blocks.filter((b) => b.kind === "bullet");
  const paragraphs = blocks.filter(
    (b) => b.kind === "paragraph" || b.kind === "caption",
  );
  let bulletCursor = 0;
  let paragraphCursor = 0;
  let safety = 60;

  while (expanded.length < min && safety-- > 0) {
    // 戦略 1: 未使用の bullet を3つ単位で要約スライドにする
    if (bulletCursor < bullets.length) {
      const slice = bullets.slice(bulletCursor, bulletCursor + 3);
      bulletCursor += slice.length;
      expanded.push(makeBulletPadSlide(slice, videoType));
      continue;
    }

    // 戦略 2: 未使用の段落から文を抜き出して要約スライドにする
    if (paragraphCursor < paragraphs.length) {
      const block = paragraphs[paragraphCursor++];
      const sentences = splitSentences(block.text)
        .filter((s) => s.length >= 6 && s.length <= 60)
        .map(shortLabel);
      if (sentences.length >= 2) {
        expanded.push({
          chapterId: "ch_extra",
          chapterTitle: chapterTitleFor("summary"),
          layoutType: "summary-points",
          headline: clampHeadline("補足ポイント"),
          summaryPoints: sentences.slice(0, 4),
          designInstruction: stripBannedTerms(
            "補足情報を箇条書きで提示。落ち着いたトーン。",
          ),
          editorNote: "原稿の段落から要点を抜粋した補足スライド。",
          sourceBlockIds: [block.blockId],
        });
        continue;
      }
    }

    // 戦略 3: それでも足りない場合、ジェネリックな「ポイント」スライドを追加
    // （視聴者の理解時間を確保するための「振り返り / 次のテーマへ」）
    const transitionIdx = expanded.length;
    expanded.push(makeTransitionSlide(transitionIdx, videoType));
  }

  return expanded;
}

function makeBulletPadSlide(
  bullets: ParsedBlock[],
  videoType: ResolvedVideoType,
): SlideDraft {
  if (videoType === "manual" || videoType === "training" || videoType === "awareness") {
    return {
      chapterId: "ch_extra",
      chapterTitle: chapterTitleFor("feature"),
      layoutType: "summary-points",
      headline: clampHeadline("補足ポイント"),
      summaryPoints: bullets.map((b) => shortLabel(b.text)),
      designInstruction: stripBannedTerms(
        "補足の箇条書き。落ち着いたトーン。",
      ),
      editorNote: "補足情報の継ぎ足しスライド。",
      sourceBlockIds: bullets.map((b) => b.blockId),
    };
  }
  return {
    chapterId: "ch_extra",
    chapterTitle: chapterTitleFor("feature"),
    layoutType: "feature-cards",
    headline: clampHeadline("補足の特長"),
    keyPoints: bullets.map((b, i) => {
      const { label, description } = splitBulletToLabel(b.text);
      return { label, description, icon: String(i + 1) };
    }),
    designInstruction: stripBannedTerms("3カードで補足。色は控えめに。"),
    editorNote: "補足情報の継ぎ足しスライド。",
    sourceBlockIds: bullets.map((b) => b.blockId),
  };
}

function makeTransitionSlide(
  idx: number,
  videoType: ResolvedVideoType,
): SlideDraft {
  const titles = [
    "ここまでのまとめ",
    "次のテーマへ",
    "押さえておきたいポイント",
    "復習しておきたい要点",
    "本編の振り返り",
  ];
  const title = titles[idx % titles.length];
  return {
    chapterId: "ch_transition",
    chapterTitle: chapterTitleFor("summary"),
    layoutType: "summary-points",
    headline: clampHeadline(title),
    supportText:
      videoType === "manual"
        ? "ここまでの操作を一度振り返り、次の手順に進みます。"
        : "ここまでの内容を整理してから、次のテーマに移ります。",
    summaryPoints: ["ここまでの要点を整理", "次のテーマの予告"],
    designInstruction: stripBannedTerms(
      "余白を活かした繋ぎスライド。視聴者の理解時間を確保。",
    ),
    editorNote:
      "原稿に該当する内容がない場合は、本編の要点を1〜2点書き出してください。",
    sourceBlockIds: [],
  };
}

// ============================================================
// 既存ヘルパー & ビルダー（セールス系）
// ============================================================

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
    if (b.kind === "bullet") continue;
    for (const sentence of splitSentences(b.text)) {
      if (seenSentences.has(sentence)) continue;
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
    return h1.text.replace(/(のご紹介|のご案内|の紹介|について)$/, "").trim();
  }
  for (const h of blocks.filter((b) => b.kind === "heading")) {
    const m = /([A-Za-z][A-Za-z0-9-]*\s*-?\d+)?/.exec(h.text);
    if (m && m[0]) return h.text.replace(/(のご紹介|のご案内|について)$/, "").trim();
  }
  return null;
}

function pickTitle(blocks: ParsedBlock[]): string | null {
  return pickProductName(blocks);
}

function shortProductCode(name: string): string {
  const m = /([A-Za-z][A-Za-z0-9-]*-?\d*)/.exec(name);
  if (m) return m[1];
  return name;
}

function buildOpeningHook(
  ctx: Categorized,
  videoType: ResolvedVideoType,
): SlideDraft {
  const role: ChapterRole = "hook";
  const chapterTitle = chapterTitleFor(role);
  const firstProblem = ctx.problemSentences[0];
  const baseHookByType: Partial<Record<ResolvedVideoType, string>> = {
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
      "写真風のダーク背景に大きな見出し。または現場で困っている人物のシルエット。",
    accentText: ctx.productName ? `from ${ctx.productName}` : undefined,
    designInstruction: stripBannedTerms(
      [
        "写真風のダーク背景に、左寄せで大きな見出しを置く。",
        "右下に装飾円を控えめに配置。",
        "見出しは画面高の10〜13%サイズ。",
      ].join("\n"),
    ),
    editorNote: "オープニングは1メッセージに絞る。",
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
): SlideDraft {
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
    visualIdea: "課題を3カードで横並び。各カードに番号バッジ。",
    designInstruction: stripBannedTerms(
      [
        "カードは等幅 3 列。各カードはbgSoft色、左に primary色のアクセントバー。",
        "番号バッジは円形、accent 色背景に白文字。",
      ].join("\n"),
    ),
    editorNote: "3カードの語尾・粒度を揃える。",
    sourceBlockIds: ctx.problemBlocks.map((b) => b.blockId),
  };
}

function buildSolutionIntro(ctx: Categorized): SlideDraft {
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
      ? `右側に ${productCode} 本体写真を配置。`
      : "右側に解決策のキービジュアル。",
    designInstruction: stripBannedTerms(
      [
        "左50%にテキスト、右50%にビジュアル枠。",
        "見出しは画面高の8%相当(60pt前後)、太字。",
      ].join("\n"),
    ),
    editorNote: "1メッセージに絞り、訴求コピーを大きく。",
    sourceBlockIds: ctx.solutionBlocks.slice(0, 2).map((b) => b.blockId),
  };
}

function buildDataHighlight(
  ctx: Categorized,
  metricBlock: { block: ParsedBlock; metric: SlideMetric; sentence: string },
  index: number,
): SlideDraft {
  const { metric, sentence } = metricBlock;
  const headline = clampHeadline(extractMetricHeadline(metric, sentence));
  const supportText = trimSentence(sentence, 80);

  // 補助カードとして、関連する features を最大2つピック
  const supportPoints: SlideKeyPoint[] = ctx.featureBullets
    .slice(0, 2)
    .map((b) => {
      const { label, description } = splitBulletToLabel(b.text);
      return { label, description };
    });

  return {
    chapterId: "ch_004",
    chapterTitle: chapterTitleFor("evidence"),
    layoutType: "data-highlight",
    headline,
    supportText,
    metric,
    keyPoints: supportPoints,
    accentText: index === 0 ? "Key Metric" : undefined,
    visualIdea: "左に数値バッジ、右に補足カード。バランス重視。",
    designInstruction: stripBannedTerms(
      [
        "数値バッジは画面の25%程度に収める。",
        "右側に補足カード(チェック項目)を必ず配置。",
        "数値だけで画面を埋めない。",
      ].join("\n"),
    ),
    editorNote: `数値「${metric.value}${metric.unit ?? ""}」を見出しと併せて文脈で示す。`,
    sourceBlockIds: [metricBlock.block.blockId],
  };
}

function pickPrimaryNumber(numbers: string[], sentence: string): string {
  if (/急速|短時間|短縮|チャージ|時短/.test(sentence)) {
    const time = numbers.find((n) => /(分|時間|秒)/.test(n));
    if (time) return time;
  }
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
  if (/急速[充|チ]/.test(sentence) || /急速.{0,3}充電|急速.{0,3}チャージ/.test(sentence))
    return "急速チャージに対応";
  if (/連続稼働|連続使用|長時間/.test(sentence)) return "長時間稼働";
  if (/防塵|防滴|防水|耐水/.test(sentence)) return "タフな耐性";

  if (metric.label && /(化|アップ|改善|向上|削減|短縮|ダウン)$/.test(metric.label)) {
    if (/従来|比べて|比/.test(sentence)) return `従来比、${metric.label}`;
    return `圧倒的な${metric.label}`;
  }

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

function buildFeatureCards(ctx: Categorized): SlideDraft {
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
    visualIdea: "3カード均等配置。",
    designInstruction: stripBannedTerms(
      "3カードを等幅に配置。先頭カードを強調。",
    ),
    editorNote: "語尾を揃え、文字数も揃える。",
    sourceBlockIds: top.length
      ? ctx.featureBullets.slice(0, 3).map((b) => b.blockId)
      : [],
  };
}

function buildFeatureCardsFromSolutions(ctx: Categorized): SlideDraft {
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
    visualIdea: "3カード均等配置。",
    designInstruction: stripBannedTerms("白カード3枚均等。"),
    editorNote: "解決策の要素から特長を抽出。",
    sourceBlockIds: ctx.solutionBlocks.slice(0, 3).map((b) => b.blockId),
  };
}

function splitBulletToLabel(text: string): {
  label: string;
  description?: string;
} {
  const numMatch = /(\d[\d,.]*\s*(?:%|％|円|倍|人|件|万|億|時間|分|秒|日|kg|kWh|割))/.exec(
    text,
  );
  if (numMatch) {
    const value = numMatch[1].replace(/\s+/g, "");
    const without = text.replace(numMatch[0], "").replace(/[のは]\s*$/, "").trim();
    return { label: value, description: without || undefined };
  }
  const ipMatch = /(IP\d{2}|[A-Z]{2,}\d+)\s*(\S+)?/.exec(text);
  if (ipMatch) {
    const label = `${ipMatch[1]}${ipMatch[2] ? " " + ipMatch[2] : ""}`;
    const without = text.replace(ipMatch[0], "").replace(/[のは]\s*$/, "").trim();
    return { label, description: without || undefined };
  }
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

function hasExplicitBeforeAfter(blocks: ParsedBlock[]): boolean {
  const text = blocks.map((b) => b.text).join("\n");
  return /(従来比|従来モデル|Before|After|以前|これまで)/.test(text);
}

function buildBeforeAfter(ctx: Categorized): SlideDraft {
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
    visualIdea: "左Before、右After。",
    designInstruction: stripBannedTerms("左右で対比。"),
    editorNote: "BeforeとAfterの項目数を揃える。",
    sourceBlockIds: [
      ...ctx.problemBlocks.slice(0, 2).map((b) => b.blockId),
      ...ctx.featureBullets.slice(0, 3).map((b) => b.blockId),
    ],
  };
}

function buildCaseStudy(ctx: Categorized): SlideDraft {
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
    visualIdea: "引用カード + 成果数値。",
    accentText: "CASE STUDY",
    designInstruction: stripBannedTerms("引用カード + 成果数値。"),
    editorNote: "実名が出ない場合は『導入企業A社』など匿名表記を検討。",
    sourceBlockIds: [target.blockId],
  };
}

function extractQuote(text: string): string | null {
  const m = /[「『]([^」』]+)[」』]/.exec(text);
  if (m) return m[1];
  return null;
}

function buildCta(ctx: Categorized, request: GenerateRequest): SlideDraft {
  const ctaBlock = ctx.ctaBlock;
  const headline = ctaBlock
    ? extractCtaHeadline(ctaBlock.text)
    : `まずは、無料でご相談ください`;
  const ctaText =
    request.designTemplate === "lp_insert"
      ? "詳細ページへ"
      : request.designTemplate === "case_study"
        ? "資料をダウンロード"
        : request.designTemplate === "manual_video" ||
            request.designTemplate === "training_video" ||
            request.designTemplate === "faq_video"
          ? "サポートに問い合わせる"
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
    visualIdea: "中央に大きな見出し + CTAボタン。",
    designInstruction: stripBannedTerms(
      "中央寄せ。ダーク背景にハイライト色のボタン。",
    ),
    editorNote: "1スライド1CTA。問い合わせ先・URLは制作側で差し替え。",
    sourceBlockIds: ctaBlock ? [ctaBlock.blockId] : [],
  };
}

function extractCtaHeadline(text: string): string {
  const cleaned = text.replace(/[。.!?！？]$/, "").trim();
  if (/(お問い合わせ|フォーム|資料請求)/.test(cleaned)) return "まずは、無料でご相談ください";
  if (/(ご相談|無料相談)/.test(cleaned)) return "まずは、無料でご相談ください";
  if (/(エントリー|ご応募|応募)/.test(cleaned)) return "あなたの応募を、お待ちしています";
  if (/(資料|ダウンロード)/.test(cleaned)) return "詳しい資料を、無料でお届け";
  if (cleaned.length <= 24) return cleaned;
  return cleaned.slice(0, 24);
}

// ============================================================
// 解説/研修/FAQ/注意/比較 用の抽出ヘルパー
// ============================================================

function extractSteps(blocks: ParsedBlock[]): SlideStep[] {
  const steps: SlideStep[] = [];

  // パターン1: 明示的な STEP/手順N
  const STEP_RE = /^\s*(?:STEP\s*|ステップ\s*|手順\s*)(\d+)[.、:：)]?\s*(.*)$/i;
  for (const b of blocks) {
    const m = STEP_RE.exec(b.text);
    if (m) {
      const n = parseInt(m[1], 10);
      steps.push({
        number: n,
        title: shortLabel(m[2] || b.text),
        description: trimSentence(m[2] || b.text, 60),
      });
    }
  }
  if (steps.length >= 2) {
    return dedupeSteps(steps).sort((a, b) => a.number - b.number);
  }

  // パターン2: "1.", "2." 番号付き箇条書きの連続
  let counter = 0;
  for (const b of blocks) {
    const num = /^(\d+)[.、:：)]\s*(.+)$/.exec(b.text);
    if (b.kind === "bullet" || num) {
      const m = /^(\d+)[.、:：)]\s*(.+)$/.exec(b.text);
      if (m) {
        counter++;
        steps.push({
          number: parseInt(m[1], 10) || counter,
          title: shortLabel(m[2]),
          description: trimSentence(m[2], 60),
        });
      }
    }
  }
  if (steps.length >= 2) {
    return dedupeSteps(steps).sort((a, b) => a.number - b.number);
  }

  // パターン3: 「設定 / 操作 / 確認 / 入力 / クリック」が含まれる文を順に拾う
  const operativeRe = /(設定|操作|確認|入力|クリック|タップ|選択|登録|保存|送信)/;
  let n = 0;
  for (const b of blocks) {
    if (b.kind === "heading") continue;
    for (const s of splitSentences(b.text)) {
      if (operativeRe.test(s) && s.length >= 6 && s.length <= 80) {
        n++;
        steps.push({
          number: n,
          title: shortLabel(s),
          description: trimSentence(s, 60),
        });
        if (n >= 6) break;
      }
    }
    if (n >= 6) break;
  }
  return steps;
}

function dedupeSteps(steps: SlideStep[]): SlideStep[] {
  const seen = new Set<string>();
  const out: SlideStep[] = [];
  for (const s of steps) {
    const key = `${s.number}:${s.title}`;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(s);
  }
  return out;
}

function extractChecklist(blocks: ParsedBlock[]): ChecklistItem[] {
  const items: ChecklistItem[] = [];
  for (const b of blocks) {
    if (b.kind !== "bullet") continue;
    // 数値主体の bullet は feature 系に回す
    if (/^\d[\d,.]*\s*(%|％|円|倍|kg|分|時間|秒)/.test(b.text)) continue;
    const { label, description } = splitBulletToLabel(b.text);
    items.push({ label, description });
  }
  // チェックマーク表記
  for (const b of blocks) {
    if (b.kind === "bullet") continue;
    if (/^[☑☐✓✔]\s*/.test(b.text) || /^(確認|チェック)[:：]/.test(b.text)) {
      items.push({ label: shortLabel(b.text.replace(/^[☑☐✓✔\s]+/, "")) });
    }
  }
  return items.slice(0, 8);
}

function extractCautions(blocks: ParsedBlock[]): string[] {
  const cautions: string[] = [];
  for (const b of blocks) {
    if (b.kind === "heading") continue;
    if (/(注意|警告|危険|気をつけて|してはいけない|禁止|忘れずに|必ず)/.test(b.text)) {
      for (const s of splitSentences(b.text)) {
        if (
          /(注意|警告|危険|気をつけて|してはいけない|禁止|忘れずに|必ず)/.test(s) &&
          s.length >= 6
        ) {
          cautions.push(shortLabel(s));
          if (cautions.length >= 5) return cautions;
        }
      }
    }
  }
  return cautions;
}

function extractStumbles(blocks: ParsedBlock[]): string[] {
  const out: string[] = [];
  for (const b of blocks) {
    if (b.kind === "heading") continue;
    if (
      /(つまずき|よくある|間違|失敗|エラー|うまくいかない|できない時|不具合)/.test(b.text)
    ) {
      for (const s of splitSentences(b.text)) {
        if (s.length >= 6) out.push(shortLabel(s));
        if (out.length >= 5) return out;
      }
    }
  }
  return out;
}

function extractPrerequisites(blocks: ParsedBlock[]): ChecklistItem[] {
  const out: ChecklistItem[] = [];
  let inSection = false;
  for (const b of blocks) {
    if (b.kind === "heading" && /(前提|準備|必要なもの|事前)/.test(b.text)) {
      inSection = true;
      continue;
    }
    if (b.kind === "heading") {
      inSection = false;
      continue;
    }
    if (inSection && b.kind === "bullet") {
      const { label, description } = splitBulletToLabel(b.text);
      out.push({ label, description });
    }
  }
  return out.slice(0, 6);
}

function extractFaqPairs(blocks: ParsedBlock[]): FaqPair[] {
  const pairs: FaqPair[] = [];
  let lastQuestion: string | null = null;
  const Q_RE = /^\s*(?:Q[\d.:：]?|質問[\d.:：]?|【Q[\d.:：]?】?)\s*[.:：]?\s*(.+)$/;
  const A_RE = /^\s*(?:A[\d.:：]?|回答[\d.:：]?|【A[\d.:：]?】?)\s*[.:：]?\s*(.+)$/;
  for (const b of blocks) {
    const q = Q_RE.exec(b.text);
    if (q) {
      lastQuestion = q[1].trim();
      continue;
    }
    const a = A_RE.exec(b.text);
    if (a && lastQuestion) {
      pairs.push({ question: lastQuestion, answer: a[1].trim() });
      lastQuestion = null;
    }
  }
  // パターン2: 「？で終わる文 + 次の文」
  if (pairs.length === 0) {
    const flat = blocks.filter((b) => b.kind !== "heading");
    for (let i = 0; i < flat.length - 1; i++) {
      const cur = flat[i].text;
      const next = flat[i + 1].text;
      if (/[?？]$/.test(cur.trim()) && next.length > 0) {
        pairs.push({
          question: shortLabel(cur),
          answer: trimSentence(next, 120),
        });
      }
    }
  }
  return pairs;
}

function extractNgOk(blocks: ParsedBlock[]): ComparisonRow[] {
  const rows: ComparisonRow[] = [];
  for (const b of blocks) {
    if (b.kind === "heading") continue;
    // 「NG: ...」「OK: ...」のような対の行
    const ngM = /(NG|×|やってはいけない)[:：]\s*(.+)/.exec(b.text);
    const okM = /(OK|◯|○|推奨)[:：]\s*(.+)/.exec(b.text);
    if (ngM && okM) {
      rows.push({
        label: "ケース " + (rows.length + 1),
        optionA: ngM[2].trim(),
        optionB: okM[2].trim(),
      });
    }
  }
  return rows;
}

function extractComparisonPoints(blocks: ParsedBlock[]): string[] {
  const out: string[] = [];
  for (const b of blocks) {
    if (b.kind !== "bullet") continue;
    out.push(shortLabel(b.text));
    if (out.length >= 4) break;
  }
  return out;
}

function extractComparisonTable(blocks: ParsedBlock[]): ComparisonRow[] {
  const rows: ComparisonRow[] = [];
  for (const b of blocks) {
    if (b.kind === "heading") continue;
    // "コスト: A 100万円 / B 80万円" のようなパターン
    const m = /^([^:：]{1,16})[:：]\s*(.+?)\s*(?:[／/]|vs\.?)\s*(.+)$/i.exec(b.text);
    if (m) {
      rows.push({
        label: m[1].trim(),
        optionA: m[2].trim(),
        optionB: m[3].trim(),
      });
      if (rows.length >= 5) return rows;
    }
  }
  return rows;
}

function extractTopSentences(text: string, n: number): string[] {
  const sentences = splitSentences(text)
    .filter((s) => s.length >= 6 && s.length <= 80)
    .map(shortLabel);
  return sentences.slice(0, n);
}

function extractKeySentences(blocks: ParsedBlock[], n: number): string[] {
  const sentences: string[] = [];
  for (const b of blocks) {
    if (b.kind === "heading") continue;
    for (const s of splitSentences(b.text)) {
      if (s.length >= 6 && s.length <= 50) {
        sentences.push(shortLabel(s));
      }
      if (sentences.length >= n) return sentences;
    }
  }
  return sentences;
}

// ============================================================
// chapters
// ============================================================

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
    "step-guide": "step",
    checklist: "caution",
    "caution-note": "caution",
    "screen-explanation": "step",
    faq: "qa",
    "comparison-table": "comparison",
    "summary-points": "summary",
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
    prerequisite: "前提条件の整理",
    step: "手順の説明",
    caution: "注意点・チェック項目",
    qa: "よくある質問への回答",
    comparison: "選択肢の比較",
  };
  const SECONDS_BY_ROLE: Record<ChapterRole, number> = {
    hook: 15,
    problem: 25,
    solution: 25,
    feature: 25,
    evidence: 20,
    case: 25,
    summary: 15,
    cta: 15,
    prerequisite: 20,
    step: 25,
    caution: 20,
    qa: 20,
    comparison: 25,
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
      chapters[chapters.length - 1].estimatedSeconds = Math.max(
        SECONDS_BY_ROLE[chapters[chapters.length - 1].role],
        chapters[chapters.length - 1].slideIds.length *
          SECONDS_BY_ROLE[chapters[chapters.length - 1].role],
      );
    }
  }

  return chapters;
}

// ============================================================
// 基本ヘルパー
// ============================================================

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

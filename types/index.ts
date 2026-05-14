// ---------- Duration ----------
// 動画尺は秒で扱う（10〜1800秒の範囲をUI側で制限）。
export const DURATION_MIN_SEC = 10;
export const DURATION_MAX_SEC = 1800;

// 旧 DurationTarget 相当のプリセット
export type DurationPreset = {
  label: string;
  seconds: number;
};

export const DURATION_PRESETS: DurationPreset[] = [
  { label: "30秒", seconds: 30 },
  { label: "60秒", seconds: 60 },
  { label: "90秒", seconds: 90 },
  { label: "3分", seconds: 180 },
  { label: "5分", seconds: 300 },
  { label: "10分", seconds: 600 },
  { label: "15分", seconds: 900 },
  { label: "30分", seconds: 1800 },
];

export type InputTypeHint =
  | "auto"
  | "structured_script"
  | "rough_script"
  | "bullet_memo";

export type DetectedInputType =
  | "structured_script"
  | "prose_script"
  | "bullet_memo"
  | "rough_memo";

export type VideoType =
  | "problem_solving"
  | "case_study"
  | "product_intro"
  | "recruiting"
  | "manual"
  | "training"
  | "faq"
  | "awareness"
  | "comparison";

// auto が廃止されたため VideoType と同一
export type ResolvedVideoType = VideoType;

export type ToneKey = "trust" | "friendly" | "premium" | "cool" | "gentle";

export type DesignTemplate =
  | "btob_service"
  | "product"
  | "case_study"
  | "awareness"
  | "lp_insert"
  | "manual_video"
  | "training_video"
  | "faq_video"
  | "comparison_video";

export type Palette = {
  bg: string;
  bgSoft: string;
  bgMuted: string;
  text: string;
  textMuted: string;
  border: string;
  primary: string;
  accent: string;
  highlight: string;
};

export type Typography = {
  headline: { weight: string; lineHeight: number };
  body: { weight: string; lineHeight: number };
  minSizePt: number;
};

export type GenerateRequest = {
  rawText: string;
  durationSec: number;
  /** 必須。自動モード時は動画尺から算出した推定値を送る。1〜50枚。 */
  desiredSlideCount: number;
  inputType: InputTypeHint;
  videoType: VideoType;
  tone: ToneKey;
  designTemplate: DesignTemplate;
};

export type ChapterRole =
  | "hook"
  | "problem"
  | "solution"
  | "feature"
  | "evidence"
  | "case"
  | "summary"
  | "cta"
  | "prerequisite"
  | "step"
  | "caution"
  | "qa"
  | "comparison";

export type Chapter = {
  chapterId: string;
  title: string;
  role: ChapterRole;
  purpose: string;
  estimatedSeconds: number;
  slideIds: string[];
};

export type LayoutType =
  | "opening-hook"
  | "problem-detail"
  | "solution-intro"
  | "feature-cards"
  | "data-highlight"
  | "before-after"
  | "case-study"
  | "cta"
  | "step-guide"
  | "checklist"
  | "caution-note"
  | "screen-explanation"
  | "faq"
  | "comparison-table"
  | "summary-points";

export type SlideKeyPoint = {
  label: string;
  description?: string;
  icon?: string;
};

export type SlideMetric = {
  value: string;
  unit?: string;
  label?: string;
};

export type SlideComparison = {
  beforeLabel: string;
  afterLabel: string;
  beforeItems: string[];
  afterItems: string[];
};

// ---------- 新レイアウト用のペイロード ----------

export type SlideStep = {
  number: number;
  title: string;
  description?: string;
  caption?: string;
};

export type ChecklistItem = {
  label: string;
  description?: string;
};

export type FaqPair = {
  question: string;
  answer: string;
};

export type ComparisonRow = {
  label: string;
  optionA: string;
  optionB: string;
};

export type ComparisonHeaders = {
  optionA: string;
  optionB: string;
};

export type CautionLevel = "info" | "warning" | "danger";

export type Slide = {
  slideId: string;
  slideNumber: number;
  chapterId: string;
  chapterTitle: string;
  layoutType: LayoutType;
  headline: string;
  bodyText?: string;
  supportText?: string;
  keyPoints?: SlideKeyPoint[];
  metric?: SlideMetric;
  comparison?: SlideComparison;
  visualIdea?: string;
  accentText?: string;
  ctaText?: string;
  designInstruction: string;
  editorNote: string;
  sourceBlockIds: string[];

  // 新レイアウト用フィールド（任意）
  steps?: SlideStep[];
  checklist?: ChecklistItem[];
  cautionLevel?: CautionLevel;
  cautionItems?: string[];
  screenCaption?: string;
  faqPairs?: FaqPair[];
  comparisonRows?: ComparisonRow[];
  comparisonHeaders?: ComparisonHeaders;
  summaryPoints?: string[];
};

export type ParsedBlock = {
  blockId: string;
  kind: "heading" | "paragraph" | "bullet" | "caption" | "unknown";
  level: number | null;
  text: string;
  numbers: string[];
  tags: string[];
};

export type GenerationNotice = {
  level: "info" | "warning";
  message: string;
};

export type GenerationResult = {
  schemaVersion: string;
  scriptId: string;
  generatedAt: string;
  request: GenerateRequest;
  resolved: {
    inputType: DetectedInputType;
    videoType: ResolvedVideoType;
    tone: ToneKey;
    designTemplate: DesignTemplate;
    durationSec: number;
    desiredSlideCount: number;
  };
  videoTitle: string;
  audience: string;
  keyMessages: string[];
  chapters: Chapter[];
  slides: Slide[];
  theme: {
    tone: ToneKey;
    palette: Palette;
    typography: Typography;
  };
  blocks: ParsedBlock[];
  markdown: string;
  notices?: GenerationNotice[];
};

// ---------- ヘルパー ----------

export function formatDuration(sec: number): string {
  if (sec < 60) return `${sec}秒`;
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  if (s === 0) return `${m}分`;
  return `${m}分${String(s).padStart(2, "0")}秒`;
}

/** 動画尺（秒）から推奨スライド枚数を算出（1スライド = 16秒基準）。*/
export function autoSlideCount(durationSec: number): number {
  return Math.max(3, Math.min(50, Math.round(durationSec / 16)));
}

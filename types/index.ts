export type DurationTarget = "90s" | "3m" | "5m";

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
  | "auto"
  | "problem_solving"
  | "case_study"
  | "product_intro"
  | "recruiting";

export type ResolvedVideoType = Exclude<VideoType, "auto">;

export type ToneKey = "trust" | "friendly" | "premium" | "cool" | "gentle";

export type DesignTemplate =
  | "btob_service"
  | "product"
  | "case_study"
  | "awareness"
  | "recruiting";

export type Density = "simple" | "standard" | "detailed";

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
  durationTarget: DurationTarget;
  inputType: InputTypeHint;
  videoType: VideoType;
  tone: ToneKey;
  designTemplate: DesignTemplate;
  density: Density;
};

export type ChapterRole =
  | "hook"
  | "problem"
  | "solution"
  | "feature"
  | "evidence"
  | "case"
  | "summary"
  | "cta";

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
  | "cta";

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
};

export type ParsedBlock = {
  blockId: string;
  kind: "heading" | "paragraph" | "bullet" | "caption" | "unknown";
  level: number | null;
  text: string;
  numbers: string[];
  tags: string[];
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
    density: Density;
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
};

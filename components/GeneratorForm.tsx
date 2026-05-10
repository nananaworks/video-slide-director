"use client";

import { useState } from "react";
import type {
  Density,
  DesignTemplate,
  DurationTarget,
  GenerateRequest,
  InputTypeHint,
  ToneKey,
  VideoType,
} from "@/types";
import {
  TONE_DESCRIPTIONS,
  TONE_LABELS,
} from "@/lib/templates/tonePalettes";
import {
  DENSITY_DESCRIPTIONS,
  DENSITY_LABELS,
  DESIGN_TEMPLATE_DESCRIPTIONS,
  DESIGN_TEMPLATE_LABELS,
} from "@/lib/templates/designTemplates";

const DURATIONS: { value: DurationTarget; label: string }[] = [
  { value: "90s", label: "90秒" },
  { value: "3m", label: "3分" },
  { value: "5m", label: "5分" },
];

const INPUT_TYPES: { value: InputTypeHint; label: string }[] = [
  { value: "auto", label: "自動判定" },
  { value: "structured_script", label: "整理済み原稿" },
  { value: "rough_script", label: "ラフ原稿" },
  { value: "bullet_memo", label: "箇条書きメモ" },
];

const VIDEO_TYPES: { value: VideoType; label: string }[] = [
  { value: "auto", label: "自動判定" },
  { value: "problem_solving", label: "問題解決型" },
  { value: "case_study", label: "導入事例型" },
  { value: "product_intro", label: "商品説明型" },
  { value: "recruiting", label: "採用・会社紹介型" },
];

const DESIGN_TEMPLATES: DesignTemplate[] = [
  "btob_service",
  "product",
  "case_study",
  "awareness",
  "recruiting",
];

const DENSITIES: Density[] = ["simple", "standard", "detailed"];

const TONE_KEYS: ToneKey[] = ["trust", "friendly", "premium", "cool", "gentle"];

const SAMPLE_TEXT = `# 新型業務用バッテリー BX-2 のご紹介

毎日の現場で、こんなお悩みはありませんか?
バッテリーが重く、運搬作業で疲弊する。充電に時間がかかり作業が止まる。

新型 BX-2 は、従来モデルと比べて 30% 軽量化を実現しました。
急速充電に対応し、80% まで 25 分でチャージ可能です。

主な特長:
- 業界最軽量クラスの 4.2kg
- 連続稼働 8 時間
- 防塵・防滴 IP65 対応

導入企業様からは「作業効率が約 4 割改善した」との声をいただいています。

詳細はお問い合わせフォームよりご連絡ください。
`;

type Props = {
  loading: boolean;
  onSubmit: (req: GenerateRequest) => void | Promise<void>;
};

export function GeneratorForm({ loading, onSubmit }: Props) {
  const [rawText, setRawText] = useState("");
  const [duration, setDuration] = useState<DurationTarget>("3m");
  const [inputType, setInputType] = useState<InputTypeHint>("auto");
  const [videoType, setVideoType] = useState<VideoType>("auto");
  const [tone, setTone] = useState<ToneKey>("trust");
  const [designTemplate, setDesignTemplate] =
    useState<DesignTemplate>("btob_service");
  const [density, setDensity] = useState<Density>("standard");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!rawText.trim()) return;
    onSubmit({
      rawText,
      durationTarget: duration,
      inputType,
      videoType,
      tone,
      designTemplate,
      density,
    });
  }

  function fillSample() {
    setRawText(SAMPLE_TEXT);
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5">
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <label htmlFor="raw_text" className="text-sm font-semibold">
            動画原稿 / メモ
          </label>
          <button
            type="button"
            onClick={fillSample}
            className="text-xs text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 underline underline-offset-2"
          >
            サンプル原稿を入れる
          </button>
        </div>
        <textarea
          id="raw_text"
          value={rawText}
          onChange={(e) => setRawText(e.target.value)}
          placeholder={"動画の原稿、上司のメモ、商品メモなどを貼り付け\n#、■、- などの記号は自動で解釈されます"}
          rows={12}
          className="w-full resize-y rounded-md border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-3 py-2 text-sm font-mono leading-relaxed focus:outline-none focus:ring-2 focus:ring-blue-500"
          required
        />
      </div>

      <div className="grid grid-cols-1 gap-4">
        <Field label="動画尺">
          <Pills
            options={DURATIONS}
            value={duration}
            onChange={(v) => setDuration(v as DurationTarget)}
          />
        </Field>

        <Field label="スライド密度">
          <Pills
            options={DENSITIES.map((d) => ({ value: d, label: DENSITY_LABELS[d] }))}
            value={density}
            onChange={(v) => setDensity(v as Density)}
          />
          <Caption>{DENSITY_DESCRIPTIONS[density]}</Caption>
        </Field>

        <Field label="入力タイプ">
          <Select
            value={inputType}
            onChange={(v) => setInputType(v as InputTypeHint)}
            options={INPUT_TYPES}
          />
        </Field>

        <Field label="動画タイプ">
          <Select
            value={videoType}
            onChange={(v) => setVideoType(v as VideoType)}
            options={VIDEO_TYPES}
          />
        </Field>

        <Field label="デザインテンプレート">
          <Select
            value={designTemplate}
            onChange={(v) => setDesignTemplate(v as DesignTemplate)}
            options={DESIGN_TEMPLATES.map((t) => ({
              value: t,
              label: DESIGN_TEMPLATE_LABELS[t],
            }))}
          />
          <Caption>{DESIGN_TEMPLATE_DESCRIPTIONS[designTemplate]}</Caption>
        </Field>

        <Field label="トーン">
          <div className="grid grid-cols-5 gap-1">
            {TONE_KEYS.map((k) => (
              <button
                type="button"
                key={k}
                onClick={() => setTone(k)}
                title={TONE_DESCRIPTIONS[k]}
                className={`rounded-md border px-2 py-2 text-xs font-medium transition-colors ${
                  tone === k
                    ? "border-blue-500 bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-blue-200"
                    : "border-zinc-300 dark:border-zinc-700 hover:bg-zinc-50 dark:hover:bg-zinc-800"
                }`}
              >
                {TONE_LABELS[k]}
              </button>
            ))}
          </div>
          <Caption>{TONE_DESCRIPTIONS[tone]}</Caption>
        </Field>
      </div>

      <button
        type="submit"
        disabled={loading || !rawText.trim()}
        className="inline-flex items-center justify-center gap-2 rounded-md bg-zinc-900 dark:bg-zinc-100 px-4 py-3 text-sm font-semibold text-white dark:text-zinc-900 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-zinc-800 dark:hover:bg-white transition-colors"
      >
        {loading ? "生成中..." : "スライドを生成する"}
      </button>
    </form>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-sm font-semibold">{label}</span>
      {children}
    </div>
  );
}

function Caption({ children }: { children: React.ReactNode }) {
  return (
    <span className="text-[11px] text-zinc-500 leading-snug">{children}</span>
  );
}

function Pills<T extends string>({
  options,
  value,
  onChange,
}: {
  options: { value: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
}) {
  return (
    <div className="flex gap-1">
      {options.map((opt) => (
        <button
          type="button"
          key={opt.value}
          onClick={() => onChange(opt.value)}
          className={`flex-1 rounded-md border px-3 py-2 text-sm font-medium transition-colors ${
            value === opt.value
              ? "border-blue-500 bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-blue-200"
              : "border-zinc-300 dark:border-zinc-700 hover:bg-zinc-50 dark:hover:bg-zinc-800"
          }`}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
}

function Select<T extends string>({
  value,
  onChange,
  options,
}: {
  value: T;
  onChange: (v: T) => void;
  options: { value: T; label: string }[];
}) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value as T)}
      className="rounded-md border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
    >
      {options.map((opt) => (
        <option key={opt.value} value={opt.value}>
          {opt.label}
        </option>
      ))}
    </select>
  );
}

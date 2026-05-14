"use client";

import { useRef, useState } from "react";
import {
  DURATION_MAX_SEC,
  DURATION_MIN_SEC,
  DURATION_PRESETS,
  autoSlideCount,
  formatDuration,
} from "@/types";
import type {
  DesignTemplate,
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
  DESIGN_TEMPLATE_DESCRIPTIONS,
  DESIGN_TEMPLATE_LABELS,
} from "@/lib/templates/designTemplates";
import { readUploadedFile } from "@/lib/utils/fileReader";

const INPUT_TYPES: { value: InputTypeHint; label: string }[] = [
  { value: "auto", label: "自動判定" },
  { value: "structured_script", label: "整理済み原稿" },
  { value: "rough_script", label: "ラフ原稿" },
  { value: "bullet_memo", label: "箇条書きメモ" },
];

const VIDEO_TYPES: { value: VideoType; label: string }[] = [
  { value: "problem_solving", label: "問題解決型" },
  { value: "case_study", label: "導入事例型" },
  { value: "product_intro", label: "商品説明型" },
  { value: "recruiting", label: "採用・会社紹介型" },
  { value: "manual", label: "解説・マニュアル型" },
  { value: "training", label: "研修・教育型" },
  { value: "faq", label: "FAQ・よくある質問型" },
  { value: "awareness", label: "注意喚起・啓発型" },
  { value: "comparison", label: "比較検討型" },
];

const DESIGN_TEMPLATES: DesignTemplate[] = [
  "btob_service",
  "product",
  "case_study",
  "awareness",
  "lp_insert",
  "manual_video",
  "training_video",
  "faq_video",
  "comparison_video",
];

const TONE_KEYS: ToneKey[] = ["trust", "friendly", "premium", "cool", "gentle"];

const SLIDE_COUNT_MAX = 50;
const SLIDE_COUNT_MIN = 1;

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

const SAMPLE_MANUAL = `# 経費精算システムの初期設定マニュアル

この動画では、経費精算システムの初期設定を解説します。
所要時間は約 15 分です。

前提:
- 社員番号がわかること
- 上長の承認設定が完了していること
- メール受信が可能なこと

STEP 1. ログイン画面を開く
社内ポータルから「経費精算」をクリックしてログイン画面を開きます。

STEP 2. 社員番号と仮パスワードを入力
配布された仮パスワードを使って初回ログインします。

STEP 3. パスワードを変更する
8文字以上で、英数字を組み合わせて設定してください。

STEP 4. プロフィールを登録する
氏名・所属部署・経理担当者の情報を入力して保存します。

STEP 5. 承認者を設定する
上長を承認者に指定してください。

注意: 仮パスワードは初回ログイン後すぐに変更してください。
注意: 承認者が未設定のままだと精算申請ができません。

よくあるつまずき: メールが届かない場合は迷惑メールフォルダを確認してください。
よくあるつまずき: 上長の承認設定が未完了だと「承認者未設定」エラーが表示されます。

最後に確認:
- パスワードを変更したか
- プロフィールの保存が完了したか
- 承認者が表示されているか
- テスト申請が送信できたか

ご不明点はサポート窓口までお問い合わせください。
`;

type SlideCountMode = "auto" | "manual";

type Props = {
  loading: boolean;
  onSubmit: (req: GenerateRequest) => void | Promise<void>;
};

export function GeneratorForm({ loading, onSubmit }: Props) {
  const [rawText, setRawText] = useState("");
  const [durationSec, setDurationSec] = useState<number>(180);
  const [slideCountMode, setSlideCountMode] = useState<SlideCountMode>("auto");
  const [manualSlideCount, setManualSlideCount] = useState<number>(9);
  const [inputType, setInputType] = useState<InputTypeHint>("auto");
  const [videoType, setVideoType] = useState<VideoType>("problem_solving");
  const [tone, setTone] = useState<ToneKey>("trust");
  const [designTemplate, setDesignTemplate] =
    useState<DesignTemplate>("btob_service");

  // ファイルアップロード状態
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const [fileLoading, setFileLoading] = useState(false);

  /** 現在の desiredSlideCount: auto モードでは動画尺から自動算出 */
  const effectiveSlideCount =
    slideCountMode === "auto" ? autoSlideCount(durationSec) : manualSlideCount;

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!rawText.trim()) return;
    onSubmit({
      rawText,
      durationSec,
      desiredSlideCount: effectiveSlideCount,
      inputType,
      videoType,
      tone,
      designTemplate,
    });
  }

  function fillSample() {
    setRawText(SAMPLE_TEXT);
    setFileName(null);
    setFileError(null);
  }

  function fillManualSample() {
    setRawText(SAMPLE_MANUAL);
    setVideoType("manual");
    setDesignTemplate("manual_video");
    setDurationSec(900); // 15分
    setSlideCountMode("manual");
    setManualSlideCount(22);
    setFileName(null);
    setFileError(null);
  }

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setFileLoading(true);
    setFileError(null);
    const result = await readUploadedFile(file);
    setFileLoading(false);
    if (result.ok) {
      setRawText(result.text);
      setFileName(result.fileName);
      setFileError(null);
    } else {
      setFileError(result.error);
      setFileName(result.fileName);
    }
    // input をリセット（同じファイルを再選択できるように）
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5">
      {/* ① 原稿テキスト */}
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <label htmlFor="raw_text" className="text-sm font-semibold">
            動画原稿 / メモ
          </label>
          <div className="flex gap-3">
            <button
              type="button"
              onClick={fillSample}
              className="text-xs text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 underline underline-offset-2"
            >
              営業サンプル
            </button>
            <button
              type="button"
              onClick={fillManualSample}
              className="text-xs text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 underline underline-offset-2"
            >
              マニュアルサンプル
            </button>
          </div>
        </div>
        <textarea
          id="raw_text"
          value={rawText}
          onChange={(e) => {
            setRawText(e.target.value);
            setFileName(null);
          }}
          placeholder={"動画の原稿、上司のメモ、商品メモなどを貼り付け\n#、■、- などの記号は自動で解釈されます"}
          rows={10}
          className="w-full resize-y rounded-md border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-3 py-2 text-sm font-mono leading-relaxed focus:outline-none focus:ring-2 focus:ring-blue-500"
          required
        />
      </div>

      {/* ② ファイルアップロード */}
      <div className="flex flex-col gap-1.5">
        <span className="text-sm font-semibold">ファイルから読み込む</span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={fileLoading}
            className="rounded-md border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-3 py-1.5 text-xs font-medium hover:bg-zinc-50 dark:hover:bg-zinc-800 disabled:opacity-50 transition-colors"
          >
            {fileLoading ? "読み込み中…" : "ファイルを選択"}
          </button>
          {fileName && !fileError && (
            <span className="text-xs text-zinc-600 dark:text-zinc-400 truncate max-w-[160px]">
              ✓ {fileName}
            </span>
          )}
          {fileName && fileError && (
            <span className="text-xs text-red-600 dark:text-red-400 truncate max-w-[160px]">
              {fileName}
            </span>
          )}
        </div>
        <input
          ref={fileInputRef}
          type="file"
          accept=".txt,.md,.docx,.pdf,.png,.jpg,.jpeg"
          onChange={handleFileChange}
          className="hidden"
        />
        {fileError && (
          <p className="text-[11px] text-red-600 dark:text-red-400 leading-snug">
            {fileError}
          </p>
        )}
        <Caption>.txt / .md / .docx 対応。原稿欄に自動で貼り付けられます。</Caption>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {/* ③ 動画尺 */}
        <Field label={`動画尺  ·  ${formatDuration(durationSec)}`}>
          <div className="flex items-center gap-3">
            <input
              type="range"
              min={DURATION_MIN_SEC}
              max={DURATION_MAX_SEC}
              step={10}
              value={durationSec}
              onChange={(e) => setDurationSec(parseInt(e.target.value, 10))}
              className="flex-1 accent-blue-500"
            />
            <div className="flex items-center gap-1">
              <input
                type="number"
                min={DURATION_MIN_SEC}
                max={DURATION_MAX_SEC}
                step={10}
                value={durationSec}
                onChange={(e) => {
                  const v = parseInt(e.target.value, 10);
                  if (Number.isFinite(v)) {
                    setDurationSec(
                      Math.max(DURATION_MIN_SEC, Math.min(DURATION_MAX_SEC, v)),
                    );
                  }
                }}
                className="w-20 rounded-md border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-2 py-1 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <span className="text-xs text-zinc-500">秒</span>
            </div>
          </div>
          <div className="flex gap-1 flex-wrap">
            {DURATION_PRESETS.map((p) => (
              <button
                type="button"
                key={p.seconds}
                onClick={() => setDurationSec(p.seconds)}
                className={`rounded-md border px-2 py-1 text-[11px] font-medium transition-colors ${
                  durationSec === p.seconds
                    ? "border-blue-500 bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-blue-200"
                    : "border-zinc-300 dark:border-zinc-700 hover:bg-zinc-50 dark:hover:bg-zinc-800"
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
          <Caption>10秒〜30分。スライダーまたは数値入力で調整。</Caption>
        </Field>

        {/* ④ 希望スライド枚数 */}
        <Field
          label={`希望スライド枚数  ·  ${effectiveSlideCount}枚${slideCountMode === "auto" ? "（自動）" : ""}`}
        >
          <div className="flex gap-1">
            <button
              type="button"
              onClick={() => setSlideCountMode("auto")}
              className={`flex-1 rounded-md border px-3 py-2 text-sm font-medium transition-colors ${
                slideCountMode === "auto"
                  ? "border-blue-500 bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-blue-200"
                  : "border-zinc-300 dark:border-zinc-700 hover:bg-zinc-50 dark:hover:bg-zinc-800"
              }`}
            >
              自動
            </button>
            <button
              type="button"
              onClick={() => setSlideCountMode("manual")}
              className={`flex-1 rounded-md border px-3 py-2 text-sm font-medium transition-colors ${
                slideCountMode === "manual"
                  ? "border-blue-500 bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-blue-200"
                  : "border-zinc-300 dark:border-zinc-700 hover:bg-zinc-50 dark:hover:bg-zinc-800"
              }`}
            >
              指定する
            </button>
          </div>
          {slideCountMode === "manual" && (
            <div className="flex items-center gap-3 mt-1">
              <input
                type="range"
                min={SLIDE_COUNT_MIN}
                max={SLIDE_COUNT_MAX}
                step={1}
                value={manualSlideCount}
                onChange={(e) =>
                  setManualSlideCount(parseInt(e.target.value, 10))
                }
                className="flex-1 accent-blue-500"
              />
              <input
                type="number"
                min={SLIDE_COUNT_MIN}
                max={SLIDE_COUNT_MAX}
                step={1}
                value={manualSlideCount}
                onChange={(e) => {
                  const v = parseInt(e.target.value, 10);
                  if (Number.isFinite(v)) {
                    setManualSlideCount(
                      Math.max(SLIDE_COUNT_MIN, Math.min(SLIDE_COUNT_MAX, v)),
                    );
                  }
                }}
                className="w-16 rounded-md border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-2 py-1 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <span className="text-xs text-zinc-500">枚</span>
            </div>
          )}
          <Caption>
            {slideCountMode === "auto"
              ? `動画尺から自動算出（${effectiveSlideCount}枚）。`
              : `指定枚数±1〜2枚で生成します（1〜${SLIDE_COUNT_MAX}枚）。`}
          </Caption>
        </Field>

        {/* ⑤ 入力タイプ */}
        <Field label="入力タイプ">
          <Select
            value={inputType}
            onChange={(v) => setInputType(v as InputTypeHint)}
            options={INPUT_TYPES}
          />
        </Field>

        {/* ⑥ 動画タイプ */}
        <Field label="動画タイプ">
          <Select
            value={videoType}
            onChange={(v) => setVideoType(v as VideoType)}
            options={VIDEO_TYPES}
          />
        </Field>

        {/* ⑦ デザインテンプレート */}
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

        {/* ⑧ トーン */}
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

      {/* ⑨ 生成ボタン */}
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

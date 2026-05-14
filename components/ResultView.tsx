"use client";

import { useMemo, useState } from "react";
import { formatDuration } from "@/types";
import type { GenerationResult } from "@/types";
import { TONE_LABELS } from "@/lib/templates/tonePalettes";
import { DESIGN_TEMPLATE_LABELS } from "@/lib/templates/designTemplates";
import { renderJson } from "@/lib/exporters/json";
import { CopyButton } from "./CopyButton";
import { SlidePreviewWorkspace } from "./SlidePreviewWorkspace";

type Tab = "preview" | "overview" | "export";

const TAB_LABELS: Record<Tab, string> = {
  preview: "プレビュー",
  overview: "構成案",
  export: "Markdown / JSON",
};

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

const INPUT_TYPE_LABEL: Record<string, string> = {
  structured_script: "整理済み原稿",
  prose_script: "文章ベース原稿",
  bullet_memo: "箇条書きメモ",
  rough_memo: "ラフメモ",
};

type Props = {
  result: GenerationResult;
};

export function ResultView({ result }: Props) {
  const [tab, setTab] = useState<Tab>("preview");
  const jsonText = useMemo(() => renderJson(result), [result]);

  return (
    <div className="flex flex-col gap-4 min-w-0">
      <div className="flex items-center gap-1 border-b border-zinc-200 dark:border-zinc-800">
        {(Object.keys(TAB_LABELS) as Tab[]).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
              tab === t
                ? "border-blue-500 text-blue-700 dark:text-blue-200"
                : "border-transparent text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200"
            }`}
          >
            {TAB_LABELS[t]}
          </button>
        ))}
      </div>

      {tab === "preview" && <SlidePreviewWorkspace result={result} />}
      {tab === "overview" && <Overview result={result} />}
      {tab === "export" && (
        <div className="flex flex-col gap-6">
          <ExportBlock
            title="Markdown"
            text={result.markdown}
            getText={() => result.markdown}
          />
          <ExportBlock
            title="JSON (master)"
            text={jsonText}
            getText={() => jsonText}
          />
        </div>
      )}
    </div>
  );
}

function Overview({ result }: { result: GenerationResult }) {
  const total = result.slides.length;
  return (
    <div className="flex flex-col gap-5">
      <section className="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-5">
        <div className="flex items-baseline justify-between flex-wrap gap-2 mb-3">
          <h2 className="text-lg font-semibold">{result.videoTitle}</h2>
          <div className="flex flex-wrap gap-2 text-xs">
            <Pill>
              タイプ: {VIDEO_TYPE_LABEL[result.resolved.videoType] ?? result.resolved.videoType}
            </Pill>
            <Pill>尺: {formatDuration(result.request.durationSec)}</Pill>
            <Pill>希望: {result.request.desiredSlideCount}枚</Pill>
            <Pill>トーン: {TONE_LABELS[result.resolved.tone]}</Pill>
            <Pill>
              テンプレ: {DESIGN_TEMPLATE_LABELS[result.resolved.designTemplate]}
            </Pill>
            <Pill>
              入力: {INPUT_TYPE_LABEL[result.resolved.inputType] ?? result.resolved.inputType}
            </Pill>
          </div>
        </div>

        <dl className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
          <Stat label="チャプター数" value={`${result.chapters.length}`} />
          <Stat label="スライド数" value={`${total}`} />
          <Stat
            label="想定尺"
            value={`${result.chapters.reduce((s, c) => s + c.estimatedSeconds, 0)}秒`}
          />
        </dl>

        <div className="mt-4 flex flex-col gap-1">
          <Label>想定視聴者</Label>
          <p className="text-sm">{result.audience}</p>
        </div>

        {result.keyMessages.length > 0 && (
          <div className="mt-3 flex flex-col gap-1">
            <Label>主要メッセージ</Label>
            <ul className="list-disc pl-5 text-sm flex flex-col gap-0.5">
              {result.keyMessages.map((m, i) => (
                <li key={i}>{m}</li>
              ))}
            </ul>
          </div>
        )}
      </section>

      <section className="flex flex-col gap-3">
        <h3 className="text-sm font-semibold text-zinc-700 dark:text-zinc-300">
          チャプター一覧
        </h3>
        <ol className="flex flex-col gap-2">
          {result.chapters.map((c, i) => {
            const slidesInChapter = result.slides.filter(
              (s) => s.chapterId === c.chapterId,
            );
            return (
              <li
                key={c.chapterId}
                className="rounded-md border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-3"
              >
                <div className="flex items-baseline justify-between gap-2 flex-wrap">
                  <div className="flex items-baseline gap-2">
                    <span className="text-xs font-mono text-zinc-500">
                      {String(i + 1).padStart(2, "0")} · {c.chapterId}
                    </span>
                    <h4 className="text-sm font-semibold">{c.title}</h4>
                  </div>
                  <div className="flex gap-2 text-[10px] font-mono text-zinc-500">
                    <span>役割: {c.role}</span>
                    <span>~{c.estimatedSeconds}秒</span>
                    <span>{slidesInChapter.length}枚</span>
                  </div>
                </div>
                <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-400">
                  {c.purpose}
                </p>
                <div className="mt-2 flex flex-wrap gap-1">
                  {slidesInChapter.map((s) => (
                    <span
                      key={s.slideId}
                      className="inline-flex items-center rounded-full border border-zinc-300 dark:border-zinc-700 px-2 py-0.5 text-[10px] font-mono"
                    >
                      {String(s.slideNumber).padStart(2, "0")} ·{" "}
                      {s.headline.slice(0, 16)}
                      {s.headline.length > 16 ? "…" : ""}
                    </span>
                  ))}
                </div>
              </li>
            );
          })}
        </ol>
      </section>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md bg-zinc-50 dark:bg-zinc-900/40 border border-zinc-200 dark:border-zinc-800 px-3 py-2">
      <div className="text-[10px] font-semibold uppercase tracking-wide text-zinc-500">
        {label}
      </div>
      <div className="mt-0.5 text-base font-semibold">{value}</div>
    </div>
  );
}

function Label({ children }: { children: React.ReactNode }) {
  return (
    <span className="text-[10px] font-semibold uppercase tracking-wide text-zinc-500">
      {children}
    </span>
  );
}

function Pill({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center rounded-full border border-zinc-300 dark:border-zinc-700 px-2 py-0.5 text-[11px] font-medium">
      {children}
    </span>
  );
}

function ExportBlock({
  title,
  text,
  getText,
}: {
  title: string;
  text: string;
  getText: () => string;
}) {
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold">{title}</h3>
        <CopyButton getText={getText} label={`${title}をコピー`} />
      </div>
      <pre className="rounded-md border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 p-3 text-xs leading-relaxed font-mono whitespace-pre-wrap max-h-[60vh] overflow-auto">
        {text}
      </pre>
    </div>
  );
}

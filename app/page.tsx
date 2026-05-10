"use client";

import { useState } from "react";
import type { GenerateRequest, GenerationResult } from "@/types";
import { GeneratorForm } from "@/components/GeneratorForm";
import { ResultView } from "@/components/ResultView";

export default function Home() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<GenerationResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [formCollapsed, setFormCollapsed] = useState(false);

  async function handleGenerate(req: GenerateRequest) {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(req),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body?.error ?? `HTTP ${res.status}`);
      }
      const data = (await res.json()) as GenerationResult;
      setResult(data);
      setFormCollapsed(true);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "unknown_error";
      setError(msg);
    } finally {
      setLoading(false);
    }
  }

  const sidebarWidth = formCollapsed ? "minmax(0, 280px)" : "minmax(0, 380px)";

  return (
    <div className="min-h-full bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100">
      <header className="border-b border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950">
        <div className="mx-auto max-w-[1400px] px-6 py-4 flex items-baseline justify-between">
          <div>
            <h1 className="text-base font-semibold">video-slide-director</h1>
            <p className="text-xs text-zinc-500 mt-0.5">
              動画原稿・社内メモから、動画担当者向けのスライド構成・本文・デザイン指示を生成します。
            </p>
          </div>
          <span className="text-[10px] font-mono text-zinc-400">MVP / mock</span>
        </div>
      </header>

      <main
        className="mx-auto max-w-[1400px] px-6 py-6 grid grid-cols-1 gap-6"
        style={{ gridTemplateColumns: `${sidebarWidth} 1fr` }}
      >
        <section className="flex flex-col gap-3 min-w-0">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-zinc-700 dark:text-zinc-300">
              入力
            </h2>
            {result && (
              <button
                type="button"
                onClick={() => setFormCollapsed((v) => !v)}
                className="text-[11px] text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 underline underline-offset-2"
              >
                {formCollapsed ? "編集する" : "折りたたむ"}
              </button>
            )}
          </div>
          {!formCollapsed || !result ? (
            <GeneratorForm loading={loading} onSubmit={handleGenerate} />
          ) : (
            <CollapsedSummary result={result} />
          )}
          {error && (
            <div className="rounded-md border border-red-300 bg-red-50 dark:bg-red-950/40 dark:border-red-800 px-3 py-2 text-xs text-red-800 dark:text-red-200">
              生成に失敗しました: <code className="font-mono">{error}</code>
            </div>
          )}
        </section>

        <section className="flex flex-col gap-3 min-w-0">
          <h2 className="text-sm font-semibold text-zinc-700 dark:text-zinc-300">
            生成結果
          </h2>
          {!result && !loading && (
            <div className="rounded-lg border border-dashed border-zinc-300 dark:border-zinc-700 p-12 text-center text-sm text-zinc-500">
              左の入力フォームから「スライドを生成する」を押してください。
            </div>
          )}
          {loading && (
            <div className="rounded-lg border border-zinc-200 dark:border-zinc-800 p-12 text-center text-sm text-zinc-500">
              生成中…
            </div>
          )}
          {result && <ResultView result={result} />}
        </section>
      </main>

      <footer className="border-t border-zinc-200 dark:border-zinc-800 mt-10">
        <div className="mx-auto max-w-[1400px] px-6 py-4 text-[11px] text-zinc-500 flex flex-wrap gap-3 justify-between">
          <span>
            このSaaSはアニメ・トランジ・BGM・SE・編集ソフト操作の指示は生成しません。
          </span>
          <span className="font-mono">schema_version: 2</span>
        </div>
      </footer>
    </div>
  );
}

function CollapsedSummary({ result }: { result: GenerationResult }) {
  return (
    <div className="rounded-md border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-3 flex flex-col gap-2 text-xs">
      <div className="font-semibold text-sm leading-tight">{result.videoTitle}</div>
      <div className="flex flex-wrap gap-1.5 text-[10px] font-mono text-zinc-500">
        <span>{result.request.durationTarget}</span>
        <span>·</span>
        <span>{result.resolved.density}</span>
        <span>·</span>
        <span>{result.resolved.tone}</span>
        <span>·</span>
        <span>{result.slides.length}枚</span>
      </div>
    </div>
  );
}

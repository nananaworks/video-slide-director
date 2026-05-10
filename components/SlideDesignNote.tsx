"use client";

import type { Slide } from "@/types";
import { LAYOUT_LABEL } from "./slide-layouts";

type Props = {
  slide: Slide;
};

export function SlideDesignNote({ slide }: Props) {
  return (
    <div className="flex flex-col gap-4">
      <header className="flex flex-col gap-1">
        <div className="flex items-center gap-2 text-[11px] font-mono text-zinc-500">
          <span>{String(slide.slideNumber).padStart(2, "0")}</span>
          <span>·</span>
          <span>{slide.slideId}</span>
          <span>·</span>
          <span>{slide.chapterTitle}</span>
        </div>
        <h3 className="text-base font-semibold leading-snug">{slide.headline}</h3>
        <div className="flex flex-wrap gap-1.5 text-[10px]">
          <Badge tone="layout">{LAYOUT_LABEL[slide.layoutType]}</Badge>
          {slide.metric && (
            <Badge tone="metric">
              {slide.metric.value}
              {slide.metric.unit ?? ""}
            </Badge>
          )}
          {slide.ctaText && <Badge tone="cta">CTA</Badge>}
        </div>
      </header>

      {slide.bodyText && (
        <Section label="本文">
          <p className="text-sm leading-relaxed">{slide.bodyText}</p>
        </Section>
      )}

      {slide.supportText && (
        <Section label="補足テキスト">
          <p className="text-sm leading-relaxed text-zinc-700 dark:text-zinc-300">
            {slide.supportText}
          </p>
        </Section>
      )}

      {slide.keyPoints && slide.keyPoints.length > 0 && (
        <Section label="キーポイント">
          <ul className="flex flex-col gap-2">
            {slide.keyPoints.map((kp, i) => (
              <li key={i} className="flex items-start gap-2 text-sm">
                {kp.icon && (
                  <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-blue-50 text-blue-700 text-[11px] font-bold dark:bg-blue-950 dark:text-blue-200">
                    {kp.icon}
                  </span>
                )}
                <div className="flex-1 min-w-0">
                  <div className="font-semibold">{kp.label}</div>
                  {kp.description && (
                    <div className="text-zinc-600 dark:text-zinc-400 text-xs leading-snug mt-0.5">
                      {kp.description}
                    </div>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </Section>
      )}

      {slide.comparison && (
        <Section label="Before / After">
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="rounded-md border border-zinc-200 dark:border-zinc-800 p-2">
              <div className="font-semibold text-[11px] text-zinc-500 mb-1">
                {slide.comparison.beforeLabel}
              </div>
              <ul className="flex flex-col gap-0.5">
                {slide.comparison.beforeItems.map((it, i) => (
                  <li key={i}>・{it}</li>
                ))}
              </ul>
            </div>
            <div className="rounded-md border border-blue-200 dark:border-blue-800 p-2 bg-blue-50/30 dark:bg-blue-950/20">
              <div className="font-semibold text-[11px] text-blue-700 dark:text-blue-200 mb-1">
                {slide.comparison.afterLabel}
              </div>
              <ul className="flex flex-col gap-0.5">
                {slide.comparison.afterItems.map((it, i) => (
                  <li key={i}>・{it}</li>
                ))}
              </ul>
            </div>
          </div>
        </Section>
      )}

      {slide.visualIdea && (
        <Section label="ビジュアル案">
          <p className="text-sm leading-relaxed">{slide.visualIdea}</p>
        </Section>
      )}

      <Section label="デザイン指示">
        <pre className="whitespace-pre-wrap text-xs leading-relaxed font-sans bg-zinc-50 dark:bg-zinc-900 rounded-md border border-zinc-200 dark:border-zinc-800 p-2.5">
          {slide.designInstruction}
        </pre>
      </Section>

      <Section label="制作メモ">
        <p className="text-xs leading-relaxed">{slide.editorNote}</p>
      </Section>

      {slide.sourceBlockIds.length > 0 && (
        <Section label="原稿ブロック">
          <div className="flex flex-wrap gap-1">
            {slide.sourceBlockIds.map((id) => (
              <code
                key={id}
                className="inline-flex rounded-full border border-zinc-200 dark:border-zinc-700 px-2 py-0.5 text-[10px] font-mono text-zinc-600 dark:text-zinc-400"
              >
                {id}
              </code>
            ))}
          </div>
        </Section>
      )}
    </div>
  );
}

function Section({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-1">
      <div className="text-[10px] font-semibold uppercase tracking-wide text-zinc-500">
        {label}
      </div>
      {children}
    </section>
  );
}

function Badge({
  children,
  tone,
}: {
  children: React.ReactNode;
  tone: "layout" | "metric" | "cta";
}) {
  const cls =
    tone === "layout"
      ? "bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-200 border-zinc-200 dark:border-zinc-700"
      : tone === "metric"
        ? "bg-orange-50 text-orange-700 dark:bg-orange-950 dark:text-orange-200 border-orange-200 dark:border-orange-900"
        : "bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-200 border-blue-200 dark:border-blue-900";
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-mono ${cls}`}
    >
      {children}
    </span>
  );
}

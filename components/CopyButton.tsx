"use client";

import { useState } from "react";

type Props = {
  getText: () => string;
  label: string;
  className?: string;
};

export function CopyButton({ getText, label, className }: Props) {
  const [copied, setCopied] = useState(false);

  async function onClick() {
    try {
      await navigator.clipboard.writeText(getText());
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch (err) {
      console.error("clipboard write failed", err);
      alert("クリップボードへのコピーに失敗しました。");
    }
  }

  return (
    <button
      type="button"
      onClick={onClick}
      className={
        className ??
        "inline-flex items-center gap-2 rounded-md border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-1.5 text-sm font-medium hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors"
      }
    >
      {copied ? "✓ コピーしました" : label}
    </button>
  );
}

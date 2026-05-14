"use client";

/**
 * クライアントサイドのファイル読み込みユーティリティ。
 *
 * 対応形式:
 *   .txt / .md   — FileReader API でテキスト読み込み
 *   .docx        — mammoth でテキスト抽出
 *   .pdf / .png / .jpg / .jpeg — UI のみ（未対応。エラーを返す）
 */

export type FileReadResult =
  | { ok: true; text: string; fileName: string }
  | { ok: false; error: string; fileName: string };

export async function readUploadedFile(file: File): Promise<FileReadResult> {
  const name = file.name;
  const ext = name.split(".").pop()?.toLowerCase() ?? "";

  // ---------- .txt / .md ----------
  if (ext === "txt" || ext === "md") {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        resolve({
          ok: true,
          text: (e.target?.result as string) ?? "",
          fileName: name,
        });
      };
      reader.onerror = () => {
        resolve({
          ok: false,
          error: "ファイルの読み込みに失敗しました。",
          fileName: name,
        });
      };
      reader.readAsText(file, "utf-8");
    });
  }

  // ---------- .docx ----------
  if (ext === "docx") {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = async (e) => {
        try {
          const arrayBuffer = e.target?.result as ArrayBuffer;
          // mammoth はブラウザ向けに arrayBuffer API を提供している
          const mammoth = await import("mammoth");
          const result = await mammoth.extractRawText({ arrayBuffer });
          resolve({ ok: true, text: result.value, fileName: name });
        } catch (err) {
          console.error("[fileReader] docx parse error", err);
          resolve({
            ok: false,
            error: ".docx の読み込みに失敗しました。ファイルが壊れていないか確認してください。",
            fileName: name,
          });
        }
      };
      reader.onerror = () => {
        resolve({
          ok: false,
          error: "ファイルの読み込みに失敗しました。",
          fileName: name,
        });
      };
      reader.readAsArrayBuffer(file);
    });
  }

  // ---------- 未対応（UI 表示のみ） ----------
  if (ext === "pdf") {
    return {
      ok: false,
      error:
        "PDF は現在未対応です。テキストをコピーして原稿欄に貼り付けてください。",
      fileName: name,
    };
  }
  if (ext === "png" || ext === "jpg" || ext === "jpeg") {
    return {
      ok: false,
      error:
        "画像ファイルは現在未対応です。テキストをコピーして原稿欄に貼り付けてください。",
      fileName: name,
    };
  }

  return {
    ok: false,
    error: `未対応のファイル形式です（.txt / .md / .docx のみ対応）。`,
    fileName: name,
  };
}

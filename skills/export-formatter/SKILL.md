# export-formatter

## 目的

パイプライン全成果物から、最終出力 3 形式を生成する:

1. **Markdown**（人間がレビューしやすい形式）
2. **マスター JSON**（API レスポンス・保存用、全情報を統合）
3. **PPTX seed**（将来の `.pptx` 生成レイヤーに渡す中間データ）

実 `.pptx` ファイルの生成はこのスキルの責務外（python-pptx 等の別レイヤー）。

## 入力

- `video-structure-planner` の出力（`chapters[]`）
- `slide-planner` の出力（`slides[]`）
- `slide-design-director` の出力（`tone`, `palette`, `slide_designs[]`）
- `preview-generator` の出力（`frames[]`）
- `script-analyzer` の出力（`topic`, `audience`, `key_messages`） — メタ情報用

## 処理内容

### 1. Markdown 生成

```
# {video_title}

> 想定視聴者: {audience.description}
> 主要メッセージ: {key_messages[0].text}

## ch_001: {chapter.title}  ({role})

### sl_001: {slide.headline}
- レイアウト: {layout}
- ビジュアル: {visual.kind} ({visual.subtype})

{slide.body の各行}

- {bullet 1}
- {bullet 2}

> note: {designer_note}
```

- チャプターは `##`、スライドは `###`。
- 本文は段落で出す（行を `\n\n` 区切り）。
- 箇条書きは `-`。
- デザイン指示は `> note:` で引用形式。

### 2. マスター JSON 生成

全成果物を 1 つにマージし、`schema_version: "1"` を必須付与。

```json
{
  "schema_version": "1",
  "script_id": "scr_xxxxxxxx",
  "video_title": "...",
  "audience": { ... },
  "key_messages": [ ... ],
  "chapters": [ ... ],
  "slides": [ ... ],
  "design": {
    "tone": "...",
    "palette": { ... },
    "typography_default": { ... },
    "slide_designs": [ ... ]
  },
  "preview": { "canvas": { ... }, "frames": [ ... ] }
}
```

ID の整合性を維持し、`source_block_ids` などの参照は壊さない。

### 3. PPTX seed 生成

1 スライド 1 オブジェクトの配列。`.pptx` 生成器が直接読める形に整える。

```json
{
  "schema_version": "1",
  "theme": {
    "palette": { ... },
    "fonts": {
      "headline": "gothic_bold",
      "body": "gothic_regular"
    }
  },
  "slides": [
    {
      "slide_id": "sl_002",
      "layout": "data_visual",
      "placeholders": {
        "title": "従来比 30% 軽量化",
        "subtitle": "運搬コストを約 4 割削減",
        "body": [],
        "bullets": [],
        "image": null,
        "chart_spec": {
          "subtype": "kpi_number",
          "data": [{ "label": "軽量化率", "value": "30%" }]
        }
      },
      "emphasis": { "target": "kpi_number", "method": "color_accent" }
    }
  ]
}
```

- `placeholders` は使うフィールドだけ埋める（不要なフィールドは `null` または `[]`）。
- 画像は URL ではなく、まずは `null`。後段で差し替える前提。
- `chart_spec` / `diagram_spec` は `preview-generator` のものをそのまま使ってよい。

## ルール

- **ID は全段で同一を維持する**。`script_id`, `chapter_id`, `slide_id`, `block_id` を変更してはいけない。
- **PPTX seed にアニメ・トランジ・BGM・SE・編集ソフト関連フィールドを含めない**。`slide-design-director` の (G) と同じ禁止リストを適用する。
- **破壊的変更を避ける**。`master_json` は入力で受け取った各スキル出力を構造そのままで保持する（フィールド追加は OK、削除は不可）。
- Markdown は人間レビュー用なので、デザイン指示も読みやすく出す（命令調にしない、`note:` 形式で）。
- 文字エンコーディングは UTF-8。BOM は付けない。

## 出力 JSON

```json
{
  "version": "1",
  "script_id": "scr_xxxxxxxx",
  "generated_by": "export-formatter",
  "data": {
    "markdown": "# 新商品 ○○ ご紹介ムービー\n\n## ch_001: ...",
    "master_json": {
      "schema_version": "1",
      "script_id": "scr_xxxxxxxx",
      "video_title": "...",
      "chapters": [],
      "slides": [],
      "design": {},
      "preview": {}
    },
    "pptx_seed": {
      "schema_version": "1",
      "theme": {},
      "slides": []
    }
  }
}
```

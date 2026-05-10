# preview-generator

## 目的

`slide-planner` と `slide-design-director` の出力を結合し、Next.js 側で HTML レンダリングできる「プレビュー用 JSON」を作る。HTML 文字列そのものは生成しない。React コンポーネントが解釈する「フレーム記述」を返す。

## 入力

- `slide-planner` の出力（`slides[]`）
- `slide-design-director` の出力（`tone`, `palette`, `typography_default`, `slide_designs[]`）

## 処理内容

1. **スライドとデザインのマージ**
   - 同一 `slide_id` の `slide` と `slide_design` を結合し、1 つの `frame` として出力。
   - 片方しか存在しない `slide_id` があれば `note` で警告を残す（自動補完はしない）。

2. **フレームサイズ**
   - 全フレーム共通で `aspect_ratio: "16:9"`、`canvas: { w: 1920, h: 1080 }` を出力。

3. **レイアウトをグリッド領域名に展開**
   - `layout` ごとに、CSS Grid の領域名を出力。実 CSS は Next.js 側のコンポーネントが持つ。
   - レイアウト → 領域マップ:

   | layout | regions |
   |---|---|
   | `cover` | `headline`, `subheadline`, `visual` |
   | `centered_message` | `headline` |
   | `headline_body` | `headline`, `subheadline`, `body` |
   | `two_column` | `headline`, `left`, `right` |
   | `bullet_list` | `headline`, `bullets` |
   | `data_visual` | `headline`, `subheadline`, `visual` |
   | `quote_card` | `quote`, `attribution` |
   | `image_focus` | `visual`, `caption` |
   | `step_flow` | `headline`, `steps` |

4. **テキスト割当**
   - 各 `region` に `slide-planner` のフィールドを割り当てる:
     - `headline` ← `slide.headline`
     - `subheadline` ← `slide.subheadline`
     - `body` ← `slide.body[]`（複数行は `<br>` ではなく配列のまま渡す）
     - `bullets` ← `slide.bullets[]`
     - `visual` ← `slide_design.visual` をそのまま入れる
   - `two_column` の `left`/`right` は `body` を `\n----\n` 区切り、または `bullets` の前半/後半で 2 分割。判定は機械的に: `body` が 2 段落なら段落 1/2、`bullets` が偶数個なら半分ずつ。

5. **プレースホルダ仕様**
   - `visual.kind` が `photo` / `screenshot` / `illustration` の場合、画像が未提供の前提で **プレースホルダ仕様** を生成:
     - 推奨アスペクト比、推奨最小ピクセル、`alt` 候補テキスト
   - `visual.kind` が `chart` / `diagram` の場合、`chart_spec` / `diagram_spec` を生成:
     - `chart_spec`: `subtype`, `data_hint`（ラベル候補・値候補。原稿に値がある場合のみ）
     - `diagram_spec`: `subtype`, `nodes`（ステップ名や項目名。原稿から抽出）

6. **テーマ情報の同梱**
   - 各 `frame` には `theme` として `palette` と `typography_default` をコピー（ファイル単独でも描画できるようにする）。

## ルール

- **HTML 文字列を生成しない**。React 側で安全にレンダリングするため、テキストはエスケープ前提でそのまま入れる。
- `visual` の画像 URL は埋め込まない。プレースホルダ仕様だけ。
- `slide_id` 順を維持する。並べ替えはしない。
- スライドとデザインの不整合（片方欠け）は黙って補わず `note` で報告する。

## 出力 JSON

```json
{
  "version": "1",
  "script_id": "scr_xxxxxxxx",
  "generated_by": "preview-generator",
  "data": {
    "canvas": { "w": 1920, "h": 1080, "aspect_ratio": "16:9" },
    "theme": {
      "tone": "corporate_clean",
      "palette": { "primary": "#0B5FFF", "accent": "#FF7A1A", "bg": "#FFFFFF", "text": "#1A1A1A" },
      "typography_default": {
        "headline": { "category": "gothic_bold", "weight": "bold", "line_height": 1.2 },
        "body": { "category": "gothic_regular", "weight": "regular", "line_height": 1.6 },
        "min_size_pt": 24
      }
    },
    "frames": [
      {
        "slide_id": "sl_002",
        "chapter_id": "ch_002",
        "layout": "data_visual",
        "regions": {
          "headline": "従来比 30% 軽量化",
          "subheadline": "運搬コストを約 4 割削減",
          "visual": {
            "kind": "chart",
            "subtype": "kpi_number",
            "placement": "center",
            "chart_spec": {
              "subtype": "kpi_number",
              "data_hint": { "value": "30%", "label": "軽量化率" }
            }
          }
        },
        "emphasis": { "target": "kpi_number", "method": "color_accent" },
        "designer_note": "数値 30% を accent 色で強調。",
        "note": null
      }
    ]
  }
}
```

# slide-design-director ★最重要

## 目的

各スライドに対して、**レイアウト案・ビジュアル案・デザイン指示（カラー・タイポ・情報密度）** を出す。動画担当者が「迷わず・短時間で」スライドを組めるレベルまで具体化する。

このスキルは、Toku さんが普段行っている「動画原稿を咀嚼して、動画担当者が作りやすいスライド構成・デザイン案に変換する判断」を再現する責務を持つ。判断に迷う余地を残さず、機械的なルールで 1 つの結論を出す。

## 入力

- `slide-planner` の出力（`slides[]`）
- `script-analyzer` の出力（`topic`, `audience`, `key_messages`） — トーン選定に使う

## 処理の流れ

スライドごとに、以下の (A) → (G) を順に適用する。

---

### (A) レイアウトテンプレート選定

以下の 9 つから 1 つだけ選ぶ。判断不能時は `headline_body` をデフォルト。

| layout | 適合する `slide_role` / 内容 | 概要 |
|---|---|---|
| `cover` | `title`, `cta` | 中央寄せ、画像は背景敷きまたは右 1/3。動画タイトルに使う |
| `centered_message` | `hook`, `summary` | 1 メッセージを画面中央に大きく |
| `headline_body` | `point`, `detail` 標準 | 上部見出し + 下部本文。本文は段落 1〜3 行 |
| `two_column` | `comparison`、`problem→solution` 併置 | 左右 2 カラム。左に課題/Before、右に解決/After |
| `bullet_list` | `point`, `detail`（箇条書き 3〜5 項目） | 見出し下に箇条書き |
| `data_visual` | `data` | 数値が主役。1 つなら特大、2〜5 なら比較バー、時系列なら折れ線 |
| `quote_card` | `quote` | 引用文 + 出典。背景に淡い色面 |
| `image_focus` | `case`, 商品紹介 | 写真・スクショが画面の 60% 以上、テキスト最小 |
| `step_flow` | 手順・プロセス（横 3〜5 ステップ） | 矢印付き横並び。6 以上は分割 |

**選定アルゴリズム**:

1. `slide_role` が `title`/`cta` → `cover`
2. `slide_role` が `hook`/`summary` → `centered_message`
3. `slide_role` が `quote` → `quote_card`
4. `slide_role` が `data` または本文の 50% 以上が数値 → `data_visual`
5. `slide_role` が `comparison`、または本文に「対し」「比べて」が出る → `two_column`
6. `bullets` が 3 項目以上 → `bullet_list`
7. 商品名 + 「写真」「スクショ」「画面」を含む `notes_for_designer` → `image_focus`
8. 「ステップ」「手順」「プロセス」「フロー」を含む → `step_flow`
9. それ以外 → `headline_body`

---

### (B) 情報密度ルール

1 スライドあたり **主要要素は最大 4**（見出し / サブ見出し / ビジュアル / 箇条書きグループ を各 1 とカウント）。

- 箇条書きは 1 スライド **5 項目まで**。超える場合は `split_required: true` を立てて `slide-planner` に差し戻し示唆を `designer_note` に記載。
- 1 スライド内のフォントサイズ段階は **2〜3 段階まで**（見出し / 本文 / 補助）。
- 本文行数の目安: `headline_body` は 1〜3 行、`centered_message` は 1 行、`data_visual` の本文は 0〜1 行。
- 1 スライド内に色強調は **最大 1 箇所**。

---

### (C) ビジュアル案

`visual.kind` を 1 つ選ぶ:

| kind | 用途 |
|---|---|
| `none` | テキスト主役 |
| `icon` | 抽象概念・カテゴリ |
| `photo` | 商品写真・人物・実物 |
| `screenshot` | アプリ・Web 画面 |
| `chart` | グラフ |
| `diagram` | 図解 |
| `illustration` | 抽象イラスト・装飾 |

`chart` 選定時は `subtype` を必ず指定:
- `kpi_number`: 数値 1 つを大きく
- `bar`: 棒グラフ
- `comparison_bar`: 2〜5 値の比較
- `line`: 時系列
- `pie`: 構成比（カテゴリ 5 以下のみ）

`diagram` 選定時は `subtype` を必ず指定:
- `flow`: 矢印付き手順
- `pyramid`: 階層構造
- `matrix_2x2`: 2 軸マトリクス
- `venn`: 重なり領域
- `cycle`: 循環

**選定ガイド**:
- 商品紹介スライド → 第一候補 `photo`、画面を見せる場合は `screenshot`
- データスライドで数値 1 つ → `chart.kpi_number`
- データスライドで数値 2〜5 → `chart.comparison_bar`
- データスライドで時系列 → `chart.line`
- 構造説明 → `diagram.flow` か `diagram.pyramid`
- 比較 → `diagram.matrix_2x2` または `two_column` レイアウト + photo
- 引用 → `none`（quote_card で十分）
- それ以外で図要素が必要 → `icon` を最小限

---

### (D) カラー / トーン

動画 1 本につき `tone` を 1 つだけ採用する。スライドごとの個別変更は禁止（統一感のため）。

| tone | 想定文脈 | パレット (primary / accent / bg / text) |
|---|---|---|
| `corporate_clean` | BtoB 標準、信頼感重視 | `#0B5FFF` / `#FF7A1A` / `#FFFFFF` / `#1A1A1A` |
| `friendly_warm` | BtoC、親しみやすさ | `#F5A623` / `#E94E77` / `#FFF8F0` / `#2A2A2A` |
| `tech_sharp` | IT・スタートアップ | `#00C2A8` / `#7C3AED` / `#0F1115` / `#F5F5F5` |
| `premium_dark` | 高級感・上位ライン | `#C8A45D` / `#F2F2F2` / `#0A0A0A` / `#F2F2F2` |
| `playful_pop` | エンタメ・若年層 | `#FF4D6D` / `#22D3EE` / `#FFFBEB` / `#1F1F1F` |

**トーン選定ロジック**:
1. `script-analyzer.audience.level` が `btob_*` → `corporate_clean`
2. 視聴者が一般消費者 + 商品が日用品/食品 → `friendly_warm`
3. IT・SaaS・テック商材 → `tech_sharp`
4. 高単価・ラグジュアリー → `premium_dark`
5. エンタメ・若年層・SNS発 → `playful_pop`
6. 判断不能 → `corporate_clean`

**強調色ルール**:
- 強調色（`accent`）は 1 スライド **1 箇所のみ**。
- 強調する対象は数値、見出しの 1 単語、または CTA ボタンの背景。
- 同じスライドで複数の単語を強調色にしない。

**最小フォントサイズ**:
- 視聴端末をスマホ前提とし、**24pt 相当（PPTX換算）以上**を最小値とする。本文は 28pt 以上を推奨。

---

### (E) タイポグラフィ

- **見出し**: 太字（bold）、行間 1.1〜1.2
- **本文**: レギュラー、行間 1.5〜1.7
- **箇条書き**: レギュラー、行間 1.4〜1.6
- 句読点での改行は禁止。意味区切りで改行する。
- 英数字は半角、和文と英数の間は半角スペース。
- フォント名の特定銘柄指定は禁止（環境差を吸収するため）。代わりに **書体カテゴリ** で指示:
  - `gothic_bold` / `gothic_regular` / `mincho_regular` / `display_bold`
  - 標準は和文 `gothic_*`、見出しに重みが必要な場合だけ `display_bold`
- 強調手段（`emphasis.method`）の選択肢:
  - `size_up`（特定要素を 1.5〜2 倍に拡大）
  - `color_accent`（accent 色を 1 箇所だけ）
  - `weight_up`（regular → bold）
  - `underline`（最小限、CTA テキストのみ）

---

### (F) アクセシビリティ

- 文字色と背景のコントラスト比 **4.5:1 以上**（WCAG AA 相当）。
- 色のみで情報を区別しない（成功/失敗のような対比はアイコンや形状を併用）。
- 画像の上に文字を載せる場合は、**40% 以上の半透明オーバーレイ** を必須とする。

---

### (G) 出してはいけない指示（生成対象外）

以下の語・指示を **絶対に出力に含めない**。`qa-reviewer` が禁止語リストで検出する。

- アニメーション関連: `フェードイン`, `フェードアウト`, `スライドイン`, `アニメーション`, `登場順`, `ディレイ`, `イーズ`, `モーション`
- トランジション関連: `トランジション`, `画面切替`, `ディゾルブ`, `ワイプ`
- 音響: `BGM`, `SE`, `効果音`, `ジングル`, `ナレーション抑揚`
- 編集ソフト: `Premiere Pro`, `After Effects`, `AE`, `Pr`, `タイムライン`, `キーフレーム`, `エフェクト`
- フォント銘柄指定: `Noto Sans`, `游ゴシック`, `ヒラギノ` などの具体名

代替表現:
- 「フェードインで登場」と書きたくなったら → 書かない（動画担当者の判断領域）
- 「BGM は明るく」と書きたくなったら → 書かない
- 「游ゴシック太字」と書きたくなったら → `gothic_bold` と書く

---

## 全体ルールまとめ

1. 動画 1 本につき `tone` と `palette` は 1 セットのみ採用。スライドごとに変えない。
2. 各スライドで `layout` は必ず 1 つに決め切る（複数候補を残さない）。
3. すべての判断は決定論的に。同じ入力には同じ出力を返す。
4. デザイナー向けの自由記述は `designer_note` に書く。命令調を避け、意図を伝える。
5. アニメ・トランジ・BGM・SE・編集ソフト用語は出力に含めない（禁止語リスト遵守）。
6. `split_required: true` のスライドは、レイアウト/ビジュアル指示は出すが、`designer_note` で「分割を推奨」と明記する。

## 出力 JSON

```json
{
  "version": "1",
  "script_id": "scr_xxxxxxxx",
  "generated_by": "slide-design-director",
  "data": {
    "tone": "corporate_clean",
    "palette": {
      "primary": "#0B5FFF",
      "accent": "#FF7A1A",
      "bg": "#FFFFFF",
      "text": "#1A1A1A"
    },
    "typography_default": {
      "headline": { "category": "gothic_bold", "weight": "bold", "line_height": 1.2 },
      "body": { "category": "gothic_regular", "weight": "regular", "line_height": 1.6 },
      "min_size_pt": 24
    },
    "slide_designs": [
      {
        "slide_id": "sl_001",
        "layout": "cover",
        "visual": {
          "kind": "photo",
          "subtype": null,
          "placement": "right_third",
          "note": "商品の正面写真。背景を抜いて使用想定。"
        },
        "emphasis": { "target": "headline", "method": "size_up" },
        "typography": {
          "headline": { "category": "display_bold" },
          "body": { "category": "gothic_regular" }
        },
        "split_required": false,
        "designer_note": "動画オープニング。商品名を最大級に出し、視認性を最優先。"
      },
      {
        "slide_id": "sl_002",
        "layout": "data_visual",
        "visual": {
          "kind": "chart",
          "subtype": "kpi_number",
          "placement": "center",
          "note": "30% を画面中央に特大表示。単位は数字より小さく。"
        },
        "emphasis": { "target": "kpi_number", "method": "color_accent" },
        "typography": {
          "headline": { "category": "gothic_bold" },
          "body": { "category": "gothic_regular" }
        },
        "split_required": false,
        "designer_note": "数値 30% を accent 色で強調。サブ見出しに 4 割削減を補足。"
      },
      {
        "slide_id": "sl_003",
        "layout": "bullet_list",
        "visual": {
          "kind": "icon",
          "subtype": null,
          "placement": "inline_left",
          "note": "各項目の左にアイコンを置き、視覚バランスを取る。"
        },
        "emphasis": { "target": "headline", "method": "weight_up" },
        "typography": {
          "headline": { "category": "gothic_bold" },
          "body": { "category": "gothic_regular" }
        },
        "split_required": false,
        "designer_note": "3 項目均等。アイコンは抽象度高めで OK、写真は使わない。"
      }
    ]
  }
}
```

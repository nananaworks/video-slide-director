# qa-reviewer

## 目的

パイプライン全成果物を横断レビューし、構成不備・情報密度違反・原稿との不整合・スコープ違反を検出する。修正は行わない（issue を返すだけ）。

## 入力

パイプライン全段の出力 JSON:
- `input-normalizer`
- `script-parser`
- `script-analyzer`
- `video-structure-planner`
- `slide-planner`
- `slide-design-director`
- `preview-generator`
- `export-formatter`

## チェック項目

### 1. 構成チェック
- **チャプター数**: 3 以上 8 以下か。
  - 3 未満 → `error` (`rule: "chapters_too_few"`)
  - 9 以上 → `warning` (`rule: "chapters_too_many"`)
- **`cta` の数**: 0 または 1 か。2 以上 → `error` (`rule: "duplicate_cta"`)
- **役割の妥当性**: 標準ライン（`hook → problem → solution → ... → cta`）から大きく外れていないか。
  - 標準外順序 → `info` (`rule: "non_standard_order"`)
- **`source_block_ids` 空のチャプター/スライド** → `error` (`rule: "orphan_chapter"` / `"orphan_slide"`)

### 2. スライド情報密度チェック
- 各スライドの `bullets` が 5 以下か。6 以上 → `error` (`rule: "too_many_bullets"`)
- 主要要素数 4 以下か（headline / subheadline / body / bullets / visual のうち、空でないもの）。5 以上 → `warning` (`rule: "too_dense"`)
- 見出し文字数が 28 以下か。超 → `warning` (`rule: "headline_too_long"`)
- 本文 1 行の文字数が 40 以下か（目安）。超 → `info` (`rule: "body_line_long"`)

### 3. 原稿整合性チェック（重要）
- 各スライドの `headline` / `body` / `bullets` 中の **数値・固有名詞・URL・日付** が、`source_block_ids` で示された原稿ブロックに登場しているか。
  - 原稿に無い数値 → `error` (`rule: "fabricated_number"`)
  - 原稿に無い固有名詞 → `warning` (`rule: "fabricated_entity"`)
  - 数値の改ざん（30% → 35% など） → `error` (`rule: "altered_number"`)

### 4. 並列性チェック
- 同一スライドの `bullets` が、語尾（体言止め / 「〜する」/ 「〜できる」）で揃っているか。揃っていなければ → `warning` (`rule: "bullet_parallelism"`)
- `bullets` の品詞構造（先頭が名詞 / 動詞）が揃っているか。混在 → `info` (`rule: "bullet_pos_mixed"`)

### 5. デザイン指示のスコープ違反チェック（重要）
- `slide-design-director` の `slide_designs[]` の `designer_note` / `visual.note` 等、自由記述全フィールドに対して **禁止語リスト** で全文検査。
- 禁止語リスト（部分一致）:
  - アニメーション関連: `フェードイン`, `フェードアウト`, `スライドイン`, `アニメーション`, `登場順`, `ディレイ`, `モーション`, `イーズ`, `タイミング`
  - トランジション関連: `トランジション`, `画面切替`, `ディゾルブ`, `ワイプ`
  - 音響: `BGM`, `SE`, `効果音`, `ジングル`, `ナレーション抑揚`
  - 編集ソフト: `Premiere`, `After Effects`, `AE`, `Pr`, `タイムライン`, `キーフレーム`, `エフェクト`
  - フォント銘柄: `Noto Sans`, `游ゴシック`, `ヒラギノ`, `Meiryo`, `MS Pゴシック`
- 検出 → `error` (`rule: "out_of_scope_term"`、`matched: "<語>"`)

### 6. デザイン整合性チェック
- 動画全体で `tone` と `palette` が 1 セットのみか。複数 → `error` (`rule: "inconsistent_tone"`)
- 各スライドの `emphasis.target` が複数指定されていないか。複数 → `warning` (`rule: "multi_emphasis"`)
- `typography_default.min_size_pt` が 24 以上か。未満 → `warning` (`rule: "min_font_too_small"`)
- `palette.text` と `palette.bg` のコントラスト比が 4.5:1 以上か。未満 → `error` (`rule: "low_contrast"`)

### 7. ID 整合性チェック
- `slide_planner.slides[].slide_id` と `slide_design_director.slide_designs[].slide_id` が 1:1 で対応しているか。欠け → `error` (`rule: "missing_design"` / `"missing_slide"`)
- `slide.chapter_id` が `chapters[].chapter_id` に存在するか。未存在 → `error` (`rule: "dangling_chapter_ref"`)
- ID の連番に欠番があるか。あれば → `info` (`rule: "id_gap"`)

## ルール

- **修正はしない**。問題のリストを返すのみ。
- `severity` は 3 段階: `error` / `warning` / `info`。
- **`error` が 1 つでもあれば `passed: false`**。
- 各 issue には可能な限り `slide_id` または `chapter_id` を添える（場所特定のため）。
- 各 issue には `suggestion`（短い改善案）を 1 文添えるのが望ましい。

## 出力 JSON

```json
{
  "version": "1",
  "script_id": "scr_xxxxxxxx",
  "generated_by": "qa-reviewer",
  "data": {
    "passed": false,
    "summary": {
      "errors": 2,
      "warnings": 3,
      "infos": 1
    },
    "issues": [
      {
        "severity": "error",
        "rule": "out_of_scope_term",
        "slide_id": "sl_004",
        "matched": "フェードイン",
        "message": "designer_note に動画編集領域の指示が含まれています。",
        "suggestion": "アニメーション指示は削除してください（このSaaSのスコープ外）。"
      },
      {
        "severity": "error",
        "rule": "altered_number",
        "slide_id": "sl_002",
        "message": "headline に '35%' が含まれますが、原稿 bl_003 は '30%' です。",
        "suggestion": "原稿の数値に合わせて 30% に修正してください。"
      },
      {
        "severity": "warning",
        "rule": "bullet_parallelism",
        "slide_id": "sl_006",
        "message": "bullets の語尾が揃っていません（体言止めと『〜できる』が混在）。",
        "suggestion": "語尾をどちらかに統一してください。"
      },
      {
        "severity": "info",
        "rule": "non_standard_order",
        "message": "チャプター順序が標準ライン (hook→problem→solution→...→cta) から外れています。",
        "suggestion": "意図的でなければ並び替えを検討してください。"
      }
    ]
  }
}
```

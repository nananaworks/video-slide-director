# video-slide-director

動画原稿・社内メモを入力に、動画担当者向けの「スライド構成案・スライド本文・スライドデザイン指示・HTMLプレビュー・PPTX出力用データ」を生成する SaaS。

## このプロジェクトの目的

動画担当者は動画編集に習熟している一方で、**スライドの構成・情報整理・デザイン**に苦手意識を持つ。本 SaaS は、Toku さん（プロダクトオーナー）が普段行っている「動画原稿を咀嚼して、動画担当者が作りやすいスライドへ落とし込む判断」を再現し、以下を支援する。

- 入力原稿の整理
- チャプター抽出 / 自動生成
- 動画全体の構成案
- 各チャプターの役割整理
- 各スライドの見出し・本文の作成
- 各スライドのビジュアル案
- 各スライドのレイアウト案
- 各スライドのデザイン指示
- HTML プレビュー用データ
- Markdown / JSON 出力
- 将来の PPTX 出力用データ

## 生成対象 / 生成対象外

### 生成する
- スライドの構成・分割
- スライドの見出し・本文・箇条書き
- レイアウト指示、ビジュアル案、デザイン指示（カラー・タイポ・情報密度）
- HTML プレビュー用 JSON
- Markdown / JSON / PPTX seed データ

### 生成しない（厳格に禁止）
- アニメーション指示（フェード・スライドイン・タイミング等）
- トランジション指示
- BGM 指示
- SE（効果音）指示
- ナレーション抑揚・読み上げ指示
- 動画編集ソフトの操作指示
- Premiere Pro / After Effects の具体的な操作手順

これらは動画担当者が自身で判断する領域。**スキルが提案として混ぜてもいけない**。`qa-reviewer` が禁止語リストで検出する。

## 入力タイプ（4種を吸収）

入力は以下のいずれにも対応する。タイプ判定と正規化は `input-normalizer` の責務。

1. **structured_script**: Genspark AI などで作成されたチャプター付きの整理済み原稿
2. **prose_script**: 上司が書いた文章ベースの動画原稿（章立てが曖昧、口語混在）
3. **bullet_memo**: 箇条書きベースの社内メモ
4. **rough_memo**: 商品情報や訴求ポイントだけのラフメモ（要補完）

後段スキルは「正規化済みの素材集合」だけを扱えるように設計。入力タイプによる分岐は `input-normalizer` で吸収する。

## パイプライン

```
[原稿 / メモ]
  → input-normalizer        … 入力タイプ判定 + 正規化
  → script-parser           … 段落 / 箇条 / 見出し / 数値 抽出 → blocks
  → script-analyzer         … トピック・訴求点・対象視聴者の抽出
  → video-structure-planner … 動画全体の章立てと流れ
  → slide-planner           … チャプター → スライド分割・見出し・本文
  → slide-design-director   … レイアウト・ビジュアル・デザイン指示（最重要）
  → preview-generator       … HTML プレビュー用 JSON
  → export-formatter        … Markdown / JSON / PPTX seed
  → qa-reviewer             … 構成・情報密度・スコープ違反のレビュー
```

各スキルの I/O は JSON。次スキルが前スキルの出力をそのまま入力にできるよう、フィールド名・ID 体系を揃える。

## スキル一覧

- [input-normalizer](skills/input-normalizer/SKILL.md)
- [script-parser](skills/script-parser/SKILL.md)
- [script-analyzer](skills/script-analyzer/SKILL.md)
- [video-structure-planner](skills/video-structure-planner/SKILL.md)
- [slide-planner](skills/slide-planner/SKILL.md)
- [slide-design-director](skills/slide-design-director/SKILL.md) ★最重要
- [preview-generator](skills/preview-generator/SKILL.md)
- [export-formatter](skills/export-formatter/SKILL.md)
- [qa-reviewer](skills/qa-reviewer/SKILL.md)

## 共通 ID / データ規約

すべてのスキルは下記の規約に従う。

| フィールド | 形式 | 説明 |
|---|---|---|
| `script_id` | UUID または `scr_xxxxx` | 1原稿に1つ |
| `chapter_id` | `ch_001` 形式 | 動画通しの連番 |
| `slide_id` | `sl_001` 形式 | 動画通しの連番 |
| `block_id` | `bl_001` 形式 | 正規化ブロックの連番 |
| `version` | string | 出力スキーマ版数 |
| `generated_by` | スキル名 | どのスキルが出力したか |
| `data` | object | 各スキル固有のペイロード |

- 自由記述の補足は **`note`** フィールドに統一（`instruction` ではなく `note`）。動画担当者の判断余地を残すため、命令調を避ける。
- スキル間の参照には ID を必ず使う（`source_block_ids`, `chapter_id` 等）。テキストの重複コピーは避ける。

## 言語ポリシー

- 出力テキストは入力言語に合わせる（日本語入力 → 日本語出力）。
- 数値・固有名詞・URL は原文のまま転記する（改ざん禁止）。
- 英数字は半角、和文と英数の間に半角スペースを入れる。

## 開発上の注意（Next.js）

@AGENTS.md

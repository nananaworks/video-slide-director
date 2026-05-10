# slide-planner

## 目的

各チャプターをスライド単位に分割し、見出し・サブ見出し・本文・箇条書きを起こす。動画担当者がそのまま画面に置けるレベルのテキストにまで具体化する。デザイン指示は出さない（`slide-design-director` の責務）。

## 入力

- `video-structure-planner` の出力（`chapters[]`）
- `script-parser` の出力（`parsed_blocks`, `bullet_groups`）

## 処理内容

1. **チャプターからスライドへの分割**
   - 1 チャプターを 1〜複数スライドに分割。
   - 分割ガイド:
     - 主題が変わる箇所
     - 数値や図解が入る箇所
     - 箇条書きが 6 項目以上ある場合 → 5 以下になるよう分割
     - 文字量が「見出し1 + 本文3行 + 箇条5」を超える場合
   - 各スライドに `chapter_id` を保持。

2. **`slide_role` の付与**
   - 以下のいずれか 1 つを必ず付ける:

   | slide_role | 用途 |
   |---|---|
   | `title` | 動画冒頭・チャプター冒頭のタイトル |
   | `agenda` | 目次・流れの提示 |
   | `point` | 主張・要点 1 つ |
   | `detail` | 補足・詳細説明 |
   | `comparison` | 対比・Before/After |
   | `quote` | 引用・お客様の声 |
   | `data` | 数値・統計・KPI |
   | `case` | 事例 |
   | `summary` | まとめ |
   | `cta` | 行動喚起 |

3. **見出し（headline）の作成**
   - **20 文字目安、最大 28 文字**。28 を超えるなら `subheadline` に分割。
   - 句点で終えない。
   - 数値や固有名詞は原稿のまま（改ざん禁止）。
   - チャプター `title` をそのまま使うのは title スライドのみ。他のスライドはチャプター内容から個別に切り出す。

4. **本文（body）の作成**
   - 1〜3 行、各行 40 字以内目安。
   - 口語を書き言葉に整える（「〜なんですよ」→「〜です」）。
   - 原稿語彙はできるだけ温存する（言い換え過ぎない）。

5. **箇条書き（bullets）の作成**
   - 1 スライド最大 5 項目。
   - **並列性チェック**: 同一スライド内の箇条書きは語尾・粒度・品詞を揃える（全部体言止め、または全部「〜する」など）。
   - 元の `bullet_groups` を尊重しつつ、必要に応じてリネーム。

6. **`source_block_ids` の維持**
   - 各スライドが原稿のどのブロックから来たかを必ず記録。
   - これを使って `qa-reviewer` が数値・固有名詞の改ざんチェックを行う。

7. **デザイナー向けメモ**
   - `notes_for_designer` には、後段 `slide-design-director` のヒントを書く。
     - 例: 「数値 30% を強調したい」「比較構図がふさわしい」「お客様の声を引用する想定」
   - **アニメ・トランジ・編集ソフト用語は書かない**。

## ルール

- 数値・固有名詞・URL は原稿のまま転記する（改ざん禁止）。
- 見出しは句点で終えない。本文は句点で終える。
- 1 スライドの主張は 1 つに絞る（複数主張があれば分割）。
- `slide_id` は動画通しの連番（チャプターをまたいでも `sl_001 → sl_002 → ...`）。
- スライド数の目安: 1 チャプターあたり 1〜5 枚、動画全体で 8〜30 枚。30 を超えたら情報過多として `note` に警告。

## 出力 JSON

```json
{
  "version": "1",
  "script_id": "scr_xxxxxxxx",
  "generated_by": "slide-planner",
  "data": {
    "slides": [
      {
        "slide_id": "sl_001",
        "chapter_id": "ch_001",
        "slide_role": "title",
        "headline": "新商品 ○○ のご紹介",
        "subheadline": null,
        "body": [],
        "bullets": [],
        "source_block_ids": ["bl_001"],
        "notes_for_designer": "動画タイトル。商品名を最大級に。",
        "note": null
      },
      {
        "slide_id": "sl_002",
        "chapter_id": "ch_002",
        "slide_role": "data",
        "headline": "従来比 30% 軽量化",
        "subheadline": "運搬コストを約 4 割削減",
        "body": ["素材を見直し、強度を保ったまま大幅な軽量化を実現しました。"],
        "bullets": [],
        "source_block_ids": ["bl_003", "bl_007"],
        "notes_for_designer": "30% を KPI 数字として最大級に強調したい。",
        "note": null
      },
      {
        "slide_id": "sl_003",
        "chapter_id": "ch_002",
        "slide_role": "point",
        "headline": "選ばれる 3 つの理由",
        "subheadline": null,
        "body": [],
        "bullets": [
          "圧倒的な軽さ",
          "高い耐久性",
          "シンプルな運用"
        ],
        "source_block_ids": ["bl_010", "bl_011", "bl_012"],
        "notes_for_designer": "3 項目を均等な視覚バランスで。",
        "note": null
      }
    ]
  }
}
```

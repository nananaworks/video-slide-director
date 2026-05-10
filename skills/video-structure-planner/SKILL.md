# video-structure-planner

## 目的

動画全体の章立てと流れを決める。チャプターが既にあれば尊重し、無ければ生成する。各チャプターには動画上の役割（hook / problem / solution / …）を割り当て、視聴者を最後まで連れて行く順序に並べる。

## 入力

- `script-analyzer` の出力（`topic`, `audience`, `key_messages`, `selling_points`, `gaps`）
- `script-parser` の出力（`parsed_blocks`, `bullet_groups`）

## 処理内容

1. **既存チャプター検出**
   - `parsed_blocks` の `kind: "heading"` のうち `level <= 2` をチャプター候補に。
   - 候補が 3 つ未満なら自動生成モードに切り替え。
   - チャプター候補がそろっていれば、各候補のテキストをそのまま `title` に採用。

2. **チャプター生成（自動モード）**
   - `script-analyzer.subtopics` と `key_messages` をベースに、3〜8 個のチャプター案を作る。
   - 各チャプターには `source_block_ids` で原稿の該当ブロック群を紐付ける。
   - 紐付けがないチャプターは作らない（原稿に無い章は生成しない）。

3. **役割の割当**
   - 以下のいずれか 1 つを `role` に割り当てる:

   | role | 用途 |
   |---|---|
   | `hook` | 掴み・問いかけ・意外な事実 |
   | `problem` | 課題提示・現状の不満 |
   | `solution` | 解決策・コンセプト紹介 |
   | `feature` | 機能・スペック |
   | `evidence` | 数値・実績・第三者評価 |
   | `case` | 導入事例・お客様の声 |
   | `summary` | まとめ |
   | `cta` | 行動喚起 |

   - `selling_points.category` が `feature` 多めなら該当チャプターは `feature`、`evidence` 多めなら `evidence` に。
   - `tags: ["cta"]` が密集するチャプターは `cta`。

4. **順序整形**
   - 標準ライン: `hook → problem → solution → feature → evidence → case → summary → cta`。
   - 既存チャプター順を尊重しつつ、明らかに逆順（例: `cta` が冒頭に来ている）は入れ替える。
   - 入れ替えた場合は `note: "reordered_from_original"` を残す。

5. **想定尺の割当**（任意）
   - 役割ごとの推奨尺をベースに `estimated_seconds` を粗く割当（hook: 15–30, problem: 30–60, solution: 30–90, feature: 60–120, evidence: 30–60, case: 30–60, summary: 15–30, cta: 10–20）。
   - 強い根拠がない場合は省略してよい。

## ルール

- **チャプター数は 3〜8 を目安**。9 以上になりそうなら、近接するチャプターをマージして 8 以下に収め、マージ理由を `note` に残す。
- **`cta` は最大 1 つ**。複数候補ある場合は最後の 1 つだけ残し、他は `summary` に降格。
- **原稿に無い章を作らない**。`source_block_ids` が空のチャプターを出力してはいけない。
- 役割割当に迷う場合のフォールバック: 内容が機能・スペックなら `feature`、それ以外は `solution`。

## 出力 JSON

```json
{
  "version": "1",
  "script_id": "scr_xxxxxxxx",
  "generated_by": "video-structure-planner",
  "data": {
    "video_title": "新商品 ○○ ご紹介ムービー",
    "chapters": [
      {
        "chapter_id": "ch_001",
        "title": "こんなお悩みありませんか?",
        "role": "hook",
        "purpose": "視聴者の自分事化を促す",
        "source_block_ids": ["bl_001", "bl_002"],
        "estimated_seconds": 20,
        "note": null
      },
      {
        "chapter_id": "ch_002",
        "title": "○○ なら従来比 30% 軽量化",
        "role": "solution",
        "purpose": "解決策と核となる訴求を提示",
        "source_block_ids": ["bl_003", "bl_004", "bl_005"],
        "estimated_seconds": 60,
        "note": null
      },
      {
        "chapter_id": "ch_003",
        "title": "お問い合わせはこちら",
        "role": "cta",
        "purpose": "行動喚起",
        "source_block_ids": ["bl_020"],
        "estimated_seconds": 15,
        "note": null
      }
    ]
  }
}
```

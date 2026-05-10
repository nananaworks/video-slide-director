# script-parser

## 目的

`input-normalizer` が出した正規化ブロック列に対して、構造的な意味を確定する。見出し階層の補正、箇条書きクラスタの検出、数値・固有名詞・URL・日付のタグ付けを行う。テキストそのものは書き換えない。

## 入力

`input-normalizer` の出力 JSON（`data.raw_blocks[]` を持つもの）。

## 処理内容

1. **見出し階層の補正**
   - H1 が複数ある場合、最初の 1 つだけ H1 のまま残し、以降は H2 に降格（元の `level` は `note: "demoted_from_h1"` に記録）。
   - レベル飛び（H1 → H3 など）は中間レベルに繰り上げて連続化。
   - 見出し記号がついていないが文脈的に見出しに見える行（次の行から段落が続き、句点で終わらない 30 字以下の行など）は `kind: "heading"` に昇格できる。昇格時は `note: "promoted_heading"` を残す。

2. **箇条書きクラスタの検出**
   - 連続する `bullet` ブロックを 1 つの `bullet_group` としてグループ化。
   - 元の `block_id` は保持しつつ、グループ ID `bg_001` を付与。
   - グループに先行する見出しまたはパラグラフがあれば、その `block_id` を `lead_block_id` として記録。

3. **エンティティ・タグ付け**
   - 各 `paragraph` / `bullet` ブロックに対して以下を抽出:
     - `numbers`: 数値表現（`30%`, `1,200円`, `3.5倍`, `2026-05-10` 等）
     - `entities`: 固有名詞らしき語（カタカナ語、英大文字始まり、`「」` 内の語、商品名候補）
     - `urls`: URL
     - `dates`: 日付・期間
   - 抽出は機械的な手がかりベース。確信が持てない場合は `entities` に入れず無視（false positive を出さない）。

4. **タグ付け**
   - 各ブロックに `tags[]` を付ける:
     - `quote`: かぎカッコや「と語っています」「とのこと」など引用文
     - `data`: 数値が 1 つ以上含まれるブロック
     - `comparison`: 「対し」「比べて」「一方」「対照的に」を含む
     - `cta`: 「お申し込み」「ご相談」「クリック」「下記から」等の行動喚起表現
     - `feature`: 「機能」「できる」「対応」など機能説明的表現
     - `benefit`: 「楽になる」「短縮」「向上」「削減」「快適」などベネフィット表現

## ルール

- **チャプター化はしない**。チャプター生成は `video-structure-planner` の責務。ここでは見出し階層を整えるだけ。
- **テキストの書き換え禁止**。タグ付けと階層補正のみ。
- 不明な記号・分類不能ブロックは破棄せず `kind: "unknown"` のまま残す。
- 抽出した `entities` は重複排除しない（出現位置が意味を持つため）。

## 出力 JSON

```json
{
  "version": "1",
  "script_id": "scr_xxxxxxxx",
  "generated_by": "script-parser",
  "data": {
    "parsed_blocks": [
      {
        "block_id": "bl_001",
        "kind": "heading",
        "level": 1,
        "text": "新商品「○○」のご紹介",
        "tags": [],
        "entities": ["○○"],
        "numbers": [],
        "urls": [],
        "dates": [],
        "note": null
      },
      {
        "block_id": "bl_003",
        "kind": "bullet",
        "level": null,
        "text": "従来比 30% 軽量化",
        "tags": ["data", "comparison", "benefit"],
        "entities": [],
        "numbers": ["30%"],
        "urls": [],
        "dates": [],
        "note": null
      }
    ],
    "bullet_groups": [
      {
        "group_id": "bg_001",
        "lead_block_id": "bl_002",
        "member_block_ids": ["bl_003", "bl_004", "bl_005"]
      }
    ]
  }
}
```

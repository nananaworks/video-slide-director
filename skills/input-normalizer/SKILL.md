# input-normalizer

## 目的

4タイプ（structured_script / prose_script / bullet_memo / rough_memo）の入力を、後段スキルが共通で扱える「正規化ブロック列」に揃える。原文の語彙は変えない。

## 入力

```json
{
  "script_id": "scr_xxxxxxxx",
  "raw_text": "原稿または社内メモの本文。改行コード混在・全角半角混在を含み得る。",
  "hint": {
    "input_type": null,
    "product_name": null,
    "audience": null,
    "language": "ja"
  }
}
```

- `raw_text` は必須。
- `hint.input_type` が指定されていればそれを優先採用。なければ自動判定。
- `hint` の他項目はメタ情報として後段に転送するだけ（このスキルの判定には使わない）。

## 処理内容

1. **入力タイプ自動判定**（`hint.input_type` が無い場合）
   - チャプター記号（`#`, `##`, `■`, `【】`, `第N章`, `Chapter N`）の出現密度が高い → `structured_script`
   - 箇条書き記号（`- `, `* `, `・`, `1. `）の比率が全行の 50% 以上 → `bullet_memo`
   - 1段落あたり平均文字数が 60 文字以上、改行が少ない → `prose_script`
   - 全体の長さが 300 文字未満、または「商品名・特徴・価格」だけのような短い列挙 → `rough_memo`
   - 判定に迷う場合は `prose_script` をデフォルト。

2. **テキスト正規化**
   - 改行コードを `\n` に統一。
   - 連続する空行は 1 行に圧縮。
   - 全角英数字 → 半角、全角スペース → 半角スペース（ただし日本語の文中の全角句読点 `、。「」` は保持）。
   - 行頭・行末の不要な空白を除去。

3. **ブロック分解**
   - 改行と装飾記号を手がかりに、行を `block` に分解する。
   - `kind` を以下のいずれかに分類:
     - `heading`（見出し記号や明確な章節タイトル）
     - `paragraph`（通常の文）
     - `bullet`（箇条書き 1 項目）
     - `caption`（短い注釈・キャプション風の 1 行）
     - `unknown`（分類不能、捨てずに残す）
   - 装飾記号（`#`, `■`, `- ` 等）は剥離するが、見出しレベルは `level` フィールドに退避（H1=1, H2=2 …）。
   - 連続する `bullet` はそのまま個別ブロックで保持（クラスタ化は `script-parser` の責務）。

4. **異常検出**
   - 完全重複行があれば、両方を残し `note: "duplicate_with: bl_xxx"` を付ける。自動削除はしない。
   - 1 行に同じ語が 4 回以上連続するなど、コピペ事故を疑う行は `note: "suspect_copypaste"`。

5. **enrichment_required の判定**
   - `input_type` が `rough_memo`、または全 `block` のテキスト総文字数が 300 未満なら `enrichment_required: true`。
   - 後段（`script-analyzer` 等）はこのフラグを見て、不足情報の指摘を強める。

## ルール

- **原文の語彙を勝手に書き換えない**。表記揺れ・誤字も保持。リライトは後段の責務。
- **情報を捨てない**。装飾記号は剥離するが、行そのものは残す。
- 入力が極端に短くても処理を続行する（`enrichment_required: true` を立てるだけ）。
- `block_id` は `bl_001` から動画通しで連番。歯抜けにしない。

## 出力 JSON

```json
{
  "version": "1",
  "script_id": "scr_xxxxxxxx",
  "generated_by": "input-normalizer",
  "data": {
    "input_type": "structured_script",
    "language": "ja",
    "enrichment_required": false,
    "raw_blocks": [
      {
        "block_id": "bl_001",
        "kind": "heading",
        "level": 1,
        "text": "新商品「○○」のご紹介",
        "note": null
      },
      {
        "block_id": "bl_002",
        "kind": "paragraph",
        "level": null,
        "text": "本日は弊社の新商品についてお話しします。",
        "note": null
      },
      {
        "block_id": "bl_003",
        "kind": "bullet",
        "level": null,
        "text": "従来比 30% 軽量化",
        "note": null
      }
    ]
  }
}
```

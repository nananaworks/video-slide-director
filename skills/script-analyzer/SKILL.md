# script-analyzer

## 目的

`script-parser` の出力をもとに、原稿の意味を解析する。「何の動画か」「誰向けか」「訴求点は何か」を構造化し、ラフメモ入力時には不足情報を指摘する。

## 入力

`script-parser` の出力 JSON（`data.parsed_blocks[]`, `data.bullet_groups[]`）。  
`input-normalizer` の `enrichment_required` フラグも参照する（メタとして上流から伝搬されている前提）。

## 処理内容

1. **トピック抽出**
   - H1 / 最初の `heading` / 冒頭 3 段落を主に参照。
   - 商品名・サービス名らしき固有名詞（`entities` から）を `topic.title` の候補に。
   - サブトピックは H2 群、または上位タグ（`feature`, `benefit`, `data`）が密集するブロック群から抽出。

2. **想定視聴者（ペルソナ）推定**
   - 「〜の方へ」「〜でお悩みの」「〜担当者」など対象表現から推定。
   - BtoB / BtoC、初心者 / 専門家 のレベル感を `audience.level` として粗く分類。
   - 推定根拠は `audience.evidence_block_ids` に記録。
   - 根拠が薄い場合は `confidence` を低く（< 0.5）。

3. **訴求点（key_messages / selling_points）抽出**
   - `key_messages`: 動画全体の主張になりうる文。`tags: ["benefit"]` を含み、原稿で繰り返し出てくる主張を上位に。
   - `selling_points`: 個別の訴求要素。それぞれを `category` で分類:
     - `usp`（独自性）
     - `benefit`（顧客便益）
     - `feature`（機能）
     - `evidence`（数値・実績・第三者評価）
     - `case`（導入事例・お客様の声）

4. **キーワード抽出**
   - 名詞句の出現頻度上位を `keywords[]` に。
   - 各キーワードに `weight`（0.0–1.0）を付与。`weight` は頻度 + タイトル/見出しでの出現有無で重み付け。

5. **不足情報（gaps）の指摘**
   - `enrichment_required: true` の場合、または特定要素が欠けている場合に `gaps[]` を出す:
     - `audience_unclear`: 想定視聴者が抽出できなかった
     - `evidence_missing`: 数値・実績の記述が見当たらない
     - `cta_missing`: 行動喚起の手がかりがない
     - `benefit_thin`: 機能説明はあるがベネフィットが薄い
   - 各 `gap` には対処サジェスチョンを 1 行（`note`）添える。

## ルール

- **すべての推定値に `confidence: 0.0–1.0` を付ける**。
- **原稿に書かれていない事実を断定しない**。推測値を入れる場合は `note: "推測"` を添える。
- 後段スキル（`video-structure-planner` 以降）はこの出力の `key_messages` / `selling_points` をスライド配置の手がかりに使う。
- 抽出根拠は必ず `evidence_block_ids` で原稿に紐づける。

## 出力 JSON

```json
{
  "version": "1",
  "script_id": "scr_xxxxxxxx",
  "generated_by": "script-analyzer",
  "data": {
    "topic": {
      "title": "新商品 ○○ の紹介",
      "subtopics": ["軽量化", "省エネ性能", "価格"],
      "evidence_block_ids": ["bl_001", "bl_002"],
      "confidence": 0.82
    },
    "audience": {
      "description": "○○の導入を検討中の中小企業の担当者",
      "level": "btob_decision_maker",
      "evidence_block_ids": ["bl_004"],
      "confidence": 0.6
    },
    "key_messages": [
      {
        "text": "従来比 30% 軽量化で運搬コストを削減できる",
        "evidence_block_ids": ["bl_003"],
        "confidence": 0.9
      }
    ],
    "selling_points": [
      {
        "category": "evidence",
        "text": "30% 軽量化",
        "evidence_block_ids": ["bl_003"],
        "confidence": 0.95
      },
      {
        "category": "benefit",
        "text": "運搬コストを削減",
        "evidence_block_ids": ["bl_007"],
        "confidence": 0.7
      }
    ],
    "keywords": [
      { "term": "軽量化", "weight": 0.9 },
      { "term": "省エネ", "weight": 0.6 }
    ],
    "gaps": [
      {
        "kind": "cta_missing",
        "note": "問い合わせ先や導入手順への誘導が原稿に無い。CTA スライド用に追記候補を検討。"
      }
    ]
  }
}
```

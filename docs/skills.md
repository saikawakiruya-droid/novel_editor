# 利用可能な skill 一覧(調査・分析・改修向け)

作成: 2026-10-01 / 各 SKILL.md を読んで整理。**skill 本体は複製せず、置き場の参照のみ**を記す(`~/.claude/skills/synced/` は手動編集禁止のため)。

---

## 置き場

| 場所 | 性質 | 備考 |
|---|---|---|
| `~/.claude/skills/` | 自作(編集可) | `youtube-report`, `discord-remote` |
| `~/.claude/skills/synced/<id>/` | クラウド同期(編集不可) | 下表の同期 skill |
| `./.agents/skills/` | このプロジェクト専用 | `supabase-postgres-best-practices`(`skills-lock.json` で管理) |

## 調査・分析に使えるもの

| skill | 用途 | 改修での使いどころ |
|---|---|---|
| youtube-report | YouTube URL → フレーム抽出+文字起こし → 日本語レポート(`reports/` に出力)。掘り下げ(`drill.py`)、文章整形(yomiyasu)付き | 参考アプリ・類似ツールの紹介動画の分析 |
| supabase-postgres-best-practices | Postgres/Supabase の性能・RLS・接続・スキーマの規則集(8分類、`references/` に個別ルール) | 同期の遅さ・RLS・GRANT漏れ・N+1の見直し |
| code-review / simplify / security-review | 差分のレビュー・整理・セキュリティ確認 | 改修差分のレビュー |
| run | アプリを起動して動作確認 | 実機での再現確認 |

## 出力・資料化に使えるもの

| skill | 用途 |
|---|---|
| docs | 共有・コメント用のドキュメント(コネクタ経由) |
| docx / pptx / xlsx / pdf | 各形式の作成・編集・抽出(PDFは入力の抽出にも使える) |
| google-workspace | Google Docs/Sheets/Slides の作成・編集 |
| skill-creator | 新しい skill の作成・改善・評価 |

## 運用系(改修と直接関係しない)

| skill | 用途 |
|---|---|
| discord-remote | セッションを Discord スレッドから操作 |
| morning | 朝のブリーフ生成 |
| import-memory | 他AIの記憶エクスポートの取り込み |
| loop / schedule | 定期実行 |

## 未確認事項

- **archify**: 手元に見つからない(`~/.claude`、cc_space 配下を検索済み)。入手元か内容を教えてもらえれば追加する。
- 「youtube-… みたいなもの」: 既存の `youtube-report` を指すのか、別の skill を指すのか未確認。

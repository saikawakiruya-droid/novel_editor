# novel_editor 引き継ぎ文

新しい会話の冒頭にこのファイルの内容を貼り付けることで、前回までの文脈を共有できます。

---

## 現在地（2026-11-26）: novel_desk へ移行

- 本リポジトリ（novel_editor、現行 Supabase 版）は**流用元として凍結**
- 2026-11-09 に「ローカル個人用ツールとして全面作り直し」を決定。開発は新リポジトリ `novel_desk`（開発用ドライブ）で行う
- **次の会話は `docs/decisions.md` と novel_desk 側の docs（progress.md / workflow.md / docs/handoff.md など）を読むこと**
- 以下の内容は現行 Supabase 版の経緯として残している

---

## プロジェクト概要

小説・物語制作Webアプリ「novel_editor」を開発中。
React + TypeScript + Vite + TailwindCSS + Zustand + Supabase 構成。
Vercel（フロント）+ Supabase（BaaS）でデプロイ済み。

---

## これまでの成果（完了済み）

### 設計・環境
- 要件定義・UI設計・データ構造設計・ワークフロー確定
- Vite + React + TypeScript + TailwindCSS + Zustand 環境構築
- Git初期化・Vercelデプロイ設定

### ダッシュボード（Phase 2）
- 付箋の作成・編集・削除・自由配置（ドラッグ）
- 付箋のグループ化・階層構造
- プロジェクトへの昇格

### プロジェクト管理（Phase 3）
- プロジェクト一覧・作成・編集・削除
- タイトル・あらすじ・テーマ・締め切り・作者の管理
- 共有リソース（世界観・登場人物・ストーリーライン）

### 本文ブロックエディタ（Phase 4）
- ブロック単位の作成・編集・削除・ドラッグ並び替え
- ストーリー順表示・シーンフィルタ・統合表示
- ローカル自動保存

### プロットブロック・対応付け（Phase 5）
- プロットブロックの作成・編集
- プロット↔本文の対応付け・絞り込み表示
- 時系列順の設定・ストーリー順 vs 時系列 比較表示
- ※ P5-3（プロット分割→本文区切り連動）は保留。手動再紐付けで対応

### 草稿・バージョン管理（Phase 6）
- 本文の範囲選択・草稿ブロックとして切り出し
- 草稿と書き直し案の並列保持
- バージョン履歴の保存・復元・採用
- 編集中箇所への 📝 アイコン表示

### キャラクター・会話文（Phase 7）
- キャラクター登録・管理
- 会話文へのキャラクター紐付け（田中）形式
- キャラクターごとのハイライト表示・フィルタ

### 画像・アイコン（Phase 8）
- 画像アップロード機能
- カテゴリ別サムネイル形状（人物・景色・建造物）
- プロット要素・編集中ブロックへのアイコン表示

### Supabase連携（Phase 9）
- Supabaseプロジェクト作成・テーブル作成
- メール＋パスワード認証
- データ永続化（CRUD接続）
- 画像ストレージ（Supabase Storage）
- リアルタイム同期（複数端末対応）

### UI最適化（Phase 10）
- スマホレイアウト調整
- 操作性・レスポンス改善
- UIの整理・統一

---

## 全フェーズ完了済み

Phase 1〜15 すべて実装済み（Phase 11〜15 含む）。

---

## 🔴 未解決：本番環境（Vercel）白画面問題

### 状況
- 開発環境（`https://localhost:5173`）は正常動作
- Vercel本番環境でページが白画面になる
- ブラウザ: Firefox

### 原因の特定
`src/lib/supabase.ts` の以下コードが throw している可能性が高い：
```ts
if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Supabase環境変数が設定されていません。.envを確認してください。')
}
```
→ Vercel に環境変数が渡っていないとアプリ全体がクラッシュして白画面になる。

### 試したこと
- Vercel の Environment Variables に `VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY` を設定 → **効果なし**
- Redeploy 実施 → **効果なし**

### 次に確認すべきチェックリスト

**Vercel側**
- [ ] 環境変数の `Environment` が `Production` にチェックされているか（`Preview` のみになっていないか）
- [ ] Redeploy後のビルドログにエラーがないか

**Supabase側**
- [ ] Auth → URL Configuration の `Site URL` に Vercel 本番URL を設定済みか
- [ ] `Redirect URLs` に Vercel 本番URL を追加済みか
- [ ] テーブルの RLS ポリシーが設定済みか
- [ ] Storage バケットのポリシーが設定済みか

---

## 参照ドキュメント

| ファイル | 内容 |
|---|---|
| `CLAUDE.md` | プロジェクト全体方針・技術スタック・コーディング方針 |
| `workflow.md` | 全フェーズ・タスク一覧 |
| `progress.md` | 現在の進捗・ネクストアクション |
| `ui_design.md` | 画面構成・遷移設計 |
| `data_design.md` | データ構造・型定義 |

# 2026-11-09 セッション01: ワークフロー図的な操作感に向けた現状確認

開始: 2026-11-09

## 依頼
- 「ワークフロー図を操作する感覚で使いたいので、まず中身確認」

## 作業の要点
- CLAUDE.md / progress.md / workflow.md / docs/vision.md / docs/skills.md を確認
- src 構成を確認(約7,200行、プロジェクト内タブ11個)
- 既存の「図っぽい」部分:
  - ダッシュボード: 付箋の自由配置(dnd-kit)
  - PlotTimeline: プロットを横一列のカード+矢印で表示(表示のみ、線の編集不可)
  - CharacterRelationGraph: セリフ共起から自動生成する関係図(表示のみ)
- プロット↔本文の対応(BlockPlotLink)は、データ上は既に「ノードとエッジ」の構造

## 未決事項
- 「ワークフロー図を操作する感覚」の具体像(何をノードにするか、どの画面を置き換えるか)
- vision.md §7 の未決(使い物にならない症状、利用端末、残す周辺機能)

## 作成・変更ファイル
- docs/conversation_log/2026-11-09/01_workflow_canvas_review.md(本ファイル)

## 追記: Miro風キャンバス → ローカル個人用ツールへ全面作り直し
- ユーザー: Miroがいい。プロットと本文を両方ノードに、付箋は関連付けと包含(枠)を行いたい
- ユーザー: 機能は残しつつ、ローカル完全個人用ツールとして全面的に作り変えてほしい
- たたき台: `_tmp/canvas_design.md`(§9に作り直し方針)
- 確認中: 保存方式、作り直しの場所(ブランチ)、React Flow導入の承認

## 決定(docs/decisions.md に記録)
- Tauriデスクトップアプリ / 新リポジトリ / React Flow導入OK / 比較は残しスマホは後回し

## 環境確認の結果(着手前のブロッカー)
- Rust(rustup/cargo)未インストール → Tauriに必須。グローバルなインストールのためユーザー確認待ち
- VS Build Tools 18 あり(C++ワークロードの有無は未確認)、WebView2 あり、Node v24 あり
- D:ドライブ(外付けSSD)が未接続 → 新リポジトリの置き場所が未決

## 追記: 新リポジトリ novel_desk で Phase 1 を実装
- D: 接続・Rust 導入後、Tauri 雛形を作成 → Rust ビルドが Smart App Control にブロック → ローカルWebアプリへ変更(ユーザー選択)
- Phase 1(キャンバス: ノード・線・付箋の包含・編集パネル・自動保存)を実装し、ブラウザで操作確認
- 以降の記録は novel_desk 側(`docs/decisions.md`、`docs/conversation_log/`、`progress.md`、`workflow.md`)
- `_tmp/canvas_design.md` の内容は novel_desk の decisions/workflow に反映済み(削除はユーザー確認後)

# 2026-11-26 セッション01: 決定不要の準備作業をサブエージェントで並列実行

開始: 2026-11-26

## 依頼
- 前の会話の把握(会話ログと decisions.md から復元)
- 「ユーザーの決定なしにできる作業をまとめて、モデルを分けたサブエージェントで実行」

## 状況
- D: ドライブ(開発用SSD)が未接続のため、novel_desk 側は触れない。旧リポジトリ内で完結する作業のみ実施

## 作業の要点(4並列)
| 作業 | モデル | 成果物 | コミット |
|---|---|---|---|
| 管理ファイルへの移行注記 | haiku | progress.md / workflow.md / docs/handoff.md | c697567 |
| 履歴・作業ツリーの個人情報点検 | haiku | docs/research/2026-11-26_history_audit.md | cba0dcf |
| src の流用可否の棚卸し(52ファイル) | sonnet | docs/research/2026-11-26_reuse_inventory.md | 8bd11c1 |
| ローカル保存データモデルのたたき台 | opus | _tmp/local_data_model.md(使い捨て領域のためコミットしない) | — |

## 結果の要点
- 点検: 過去コミットの author/committer に個人名・メール、履歴に Supabase anon key とプロジェクトURL、`docs/my_guide.md:30` にローカルパス。セッションURL・トークン・Windowsパスは無し
- 棚卸し: 流用可9 / 依存除去12 / 捨てる8 / UI作り直し23。循環依存は実質なし
- データモデル案: 1プロジェクト=1フォルダ、JSONは種別ごと、原子的書き込み+.bak+スナップショット、会話文タグ・インラインメモは本文ブロック内に保持、付箋はキャンバスノード(is_frame で枠)

## 未決事項(ユーザー判断待ち)
- 履歴を渡す場合の方法(git archive / 別リポジトリ)、Supabase anon key のローテーション、my_guide.md のパス修正、debug_log.txt の追跡除外、GitHubユーザー名の扱い、`git config --local` の noreply 設定
- データモデル案 U0〜U13(U0: novel_desk Phase 1 の保存形式とのすり合わせ。U1 書き出し手段、U2 本文を .md に分けるか、U3 データ置き場、U5 命名、U6 時系列の並べ替えキー、U7 草稿の全文コピー、U8 プロット間・本文間の線)
- アーカイブの扱い、単一/複数作品の方針

## 作成・変更ファイル
- progress.md, workflow.md, docs/handoff.md(更新)
- docs/research/2026-11-26_history_audit.md, docs/research/2026-11-26_reuse_inventory.md(新規)
- _tmp/local_data_model.md(新規・未コミット)
- docs/conversation_log/2026-11-26/01_parallel_prep_tasks.md(本ファイル)

## 追記: 構成を issue 化(novel_desk の private リポジトリを新規作成)
- novel_desk は GitHub に無く、D: も未接続のため、先に構成を決めて issue にすることにした
- 起票先: 新規 private リポジトリ `novel_desk`(空)。ユーザーが選択
- 起票内容: 子 issue 40件(#1〜#40)+ Phase 0〜10 の親 epic 11件(#41〜#51)。Phase 1(実装済み)の5件は closed で記録
- ユーザー判断待ちの項目は `decision` ラベル(U0、個人情報の整理方針、U1〜U13、アーカイブ方針、U8、U7)
- 下書き: `_tmp/issues_draft.md`(使い捨て領域のまま。昇格・削除はユーザー確認後)
- 未実施: D: 上の novel_desk の初回 push(issue 起票済み・実行はユーザー判断)

## 2026-11-28(日付変更)
- 機能要件・設計の状況を整理(設計は下書き段階、機能要件は未整理)。要件の聞き取りから始めることを提案
- 開発用 SSD が接続されたが、ドライブ文字が D: ではなく E: になっていた(中身は同じ)
- E: 上の novel_desk を読み取りで確認: ブランチ develop、5コミット、リモートなし、Phase 1 完了(動作確認済み)
- novel_desk の workflow.md(N2-1〜N3-9)と、GitHub に起票した issue の Phase 分けがずれている
- CLAUDE.md の許可ドライブは D: のまま。E: は現状「参照のみ」の扱い(ユーザーの判断待ち)
- ユーザーが E: の使用を許可。メモリに記録(ラベル Dev で判断)。CLAUDE.md は未変更
- novel_desk の実装を確認: ストアは useDocStore 1本、保存は 1作品=1 JSON(server/api.mjs)。データモデル案(複数ファイル分割・ストア別)とは前提が違う
- GitHub の issue を修正: 子 issue に novel_desk の workflow ID(N1-1〜N3-9)を付与、ストア移植の issue(#14〜#21)を「useDocStore / types.ts への追加」に改題して理由をコメント、不足していた N2-2 を #52 として追加。#25(U8)には、N1-4 で「同種=流れ」が実装済みである旨をコメント
- 作業を止めて確認待ちにしたもの: GitHub への初回 push、機能要件の聞き取り、Phase 2 の着手

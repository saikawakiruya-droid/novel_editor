-- =============================================
-- Phase 12-15 テーブルへのアクセス権限を再付与
-- 002_grant_permissions.sql 実行後に追加されたテーブルに
-- GRANT が当たっていないため、ここで明示的に付与する
-- =============================================

grant all privileges on table project_tasks   to anon, authenticated;
grant all privileges on table block_memos     to anon, authenticated;
grant all privileges on table glossary_terms  to anon, authenticated;
grant all privileges on table project_members to anon, authenticated;
grant all privileges on table block_comments  to anon, authenticated;

-- 今後テーブルを追加したときも自動で権限が付与されるようにする
alter default privileges in schema public grant all on tables    to anon, authenticated;
alter default privileges in schema public grant all on sequences to anon, authenticated;
alter default privileges in schema public grant all on functions to anon, authenticated;

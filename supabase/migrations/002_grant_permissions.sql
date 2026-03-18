-- =============================================
-- テーブルへのアクセス権限付与
-- RLSポリシーだけでは不十分なため、
-- authenticated ロールへ明示的に権限を付与する
-- =============================================

grant usage on schema public to anon, authenticated;

grant all privileges on all tables    in schema public to anon, authenticated;
grant all privileges on all sequences in schema public to anon, authenticated;
grant all privileges on all functions in schema public to anon, authenticated;

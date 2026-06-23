-- Удаление собственного аккаунта.
-- 1) Выполните этот скрипт целиком: Supabase → SQL Editor → Run.
-- 2) Затем выполните в SQL Editor (обновление API после новой функции):
--    NOTIFY pgrst, 'reload schema';
-- Обычно хватает шага 1; шаг 2 — если приложение пишет, что функция не найдена.
--
-- Удаляет запись из auth.users; контракты (projects) удаляются каскадом
-- (см. supabase_schema.sql: user_id REFERENCES auth.users ON DELETE CASCADE).

CREATE OR REPLACE FUNCTION public.delete_own_account()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  uid uuid;
BEGIN
  uid := auth.uid();
  IF uid IS NULL THEN
    RAISE EXCEPTION 'Not authenticated';
  END IF;

  DELETE FROM public.projects WHERE user_id = uid;

  DELETE FROM auth.users WHERE id = uid;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'User not found in auth.users';
  END IF;
END;
$$;

REVOKE ALL ON FUNCTION public.delete_own_account() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.delete_own_account() TO authenticated;

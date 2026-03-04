-- Исправление CHECK constraint projects_status_check
-- Выполните в Supabase SQL Editor, если при смене статуса возникает ошибка:
-- "new row for relation "projects" violates check constraint "projects_status_check""

-- Удалить ограничение — колонка status будет принимать любое текстовое значение
ALTER TABLE projects DROP CONSTRAINT IF EXISTS projects_status_check;

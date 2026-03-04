# Troubleshooting Guide - Решение проблем

## 🔴 Проблема: После авторизации пустая страница / данные не подгружаются

### 🔍 Шаг 1: Проверьте консоль браузера

1. Откройте приложение в браузере
2. Нажмите **F12** для открытия Developer Tools
3. Перейдите на вкладку **Console**
4. Авторизуйтесь заново
5. Посмотрите, есть ли красные ошибки

### 🔍 Шаг 2: Проверьте переменные окружения

```bash
cd /Users/user/my-web-app
cat .env.local
```

Должно быть заполнено:
```
NEXT_PUBLIC_SUPABASE_URL=https://xxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
```

Если пусто или имеет `placeholder` - **ЗАПОЛНИТЕ ПРАВИЛЬНЫМИ ЗНАЧЕНИЯМИ**

### 🔍 Шаг 3: Проверьте таблицы в Supabase

1. Откройте https://supabase.com и зайдите в ваш проект
2. Перейдите в **SQL Editor**
3. Выполните эту команду:

```sql
SELECT table_name FROM information_schema.tables 
WHERE table_schema = 'public';
```

Вы должны увидеть таблицы:
- ✅ `projects`
- ✅ `expenses`
- ✅ `income`
- ✅ `categories`
- ✅ `tags`

**Если таблиц нет** → выполните SQL из SETUP.md

### 🔍 Шаг 4: Проверьте RLS политики

1. В Supabase откройте таблицу **projects**
2. Нажмите **RLS** (Row Level Security)
3. Проверьте, что политики включены

Если красный крест ❌ - **политики выключены!**

Решение:

```sql
-- Включите RLS для projects
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;

-- Создайте политику для SELECT
CREATE POLICY "Users can view their own projects" ON projects
  FOR SELECT USING (auth.uid() = user_id);

-- Создайте политику для INSERT
CREATE POLICY "Users can insert their own projects" ON projects
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Создайте политику для UPDATE
CREATE POLICY "Users can update their own projects" ON projects
  FOR UPDATE USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Создайте политику для DELETE
CREATE POLICY "Users can delete their own projects" ON projects
  FOR DELETE USING (auth.uid() = user_id);
```

### 🔍 Шаг 5: Проверьте Auth

1. В Supabase откройте **Authentication** → **Users**
2. Должен быть ваш пользователь с email
3. Статус должен быть ✅ **Confirmed**

### 🔍 Шаг 6: Перезагрузите dev сервер

```bash
# Остановите сервер (Ctrl+C)
# Заново запустите:
npm run dev
```

Иногда Node кэширует старые переменные окружения

---

## 📋 Частые ошибки и решения

### ❌ Ошибка: "PGRST116: The tables/views do not exist"

**Причина:** Таблицы не созданы

**Решение:** Выполните SQL из SETUP.md

```sql
-- Скопируйте ВСЕ запросы из SETUP.md и выполните их
-- в SQL Editor в Supabase
```

### ❌ Ошибка: "Forbidden" или "Access Denied"

**Причина:** RLS политики выключены или неправильно настроены

**Решение:** 

1. Откройте таблицу в Supabase
2. Нажмите RLS
3. Включите политики (нажмите на переключатель)
4. Добавьте все 4 политики (SELECT, INSERT, UPDATE, DELETE)

### ❌ Ошибка: "Row-level security (RLS) conflict"

**Причина:** Конфликт в RLS политиках

**Решение:** Удалите все политики и создайте заново

```sql
-- Удалите все политики
DROP POLICY IF EXISTS "Users can view their own projects" ON projects;
DROP POLICY IF EXISTS "Users can insert their own projects" ON projects;
DROP POLICY IF EXISTS "Users can update their own projects" ON projects;
DROP POLICY IF EXISTS "Users can delete their own projects" ON projects;

-- Потом создайте новые (скопируйте из SETUP.md)
```

### ❌ Ошибка: "Invalid JWT"

**Причина:** Неправильный ANON_KEY

**Решение:**

1. В Supabase откройте **Project Settings** → **API**
2. Скопируйте новый **anon public key**
3. Обновите `.env.local`:

```bash
NEXT_PUBLIC_SUPABASE_ANON_KEY=<скопированное значение>
```

4. Перезагрузите dev сервер

### ❌ Ошибка: "Project not found"

**Причина:** Неправильный SUPABASE_URL

**Решение:**

1. В Supabase откройте **Project Settings** → **API**
2. Скопируйте **Project URL** (выглядит как `https://xxx.supabase.co`)
3. Обновите `.env.local`:

```bash
NEXT_PUBLIC_SUPABASE_URL=<скопированное значение>
```

4. Перезагрузите dev сервер

---

## 🧪 Как проверить соединение программно

### Способ 1: Через консоль браузера

1. Откройте Dev Tools (F12)
2. Перейдите на Console
3. Запустите:

```javascript
// Проверьте, что переменные загружены
console.log('URL:', process.env.NEXT_PUBLIC_SUPABASE_URL)
console.log('KEY:', process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY)

// Импортируйте функцию для отладки
import { debugSupabase } from '/Users/user/my-web-app/lib/debug.ts'
await debugSupabase()
```

### Способ 2: Логи в Network вкладке

1. F12 → Network
2. Авторизуйтесь
3. Ищите запросы к `supabase.co`
4. Если видите красные 40x/50x ошибки - проблема в БД

---

## ✅ Чек-лист решения проблемы

- [ ] Проверены ошибки в Console (F12)
- [ ] Переменные окружения заполнены в .env.local
- [ ] Таблицы созданы в Supabase
- [ ] RLS политики включены
- [ ] RLS политики правильно настроены
- [ ] Пользователь подтвержден в Auth
- [ ] Dev сервер перезагружен
- [ ] Кэш браузера очищен (Ctrl+Shift+Del)

---

## 🆘 Если ничего не помогает

1. **Очистите кэш:**
   ```bash
   rm -rf .next
   npm run dev
   ```

2. **Переустановите зависимости:**
   ```bash
   rm -rf node_modules package-lock.json
   npm install
   npm run dev
   ```

3. **Проверьте логи Supabase:**
   - В Supabase откройте **Logs** → **API Logs**
   - Посмотрите последние ошибки

4. **Создайте новый проект Supabase:**
   - Иногда помогает полностью заново создать проект
   - Следуйте инструкциям из SETUP.md

---

**Нужна помощь?** Проверьте все пункты выше и откройте Issue с описанием ошибки из Console.

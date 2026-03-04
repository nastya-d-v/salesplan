# ✅ Чек-лист Supabase Setup

## Убедитесь, что вы выполнили все шаги:

### 1️⃣ Переменные окружения

```bash
# Проверьте файл .env.local
cat /Users/user/my-web-app/.env.local

# Должно быть заполнено:
NEXT_PUBLIC_SUPABASE_URL=https://xxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
```

**Если пусто или placeholder:**
1. Откройте https://supabase.com
2. Зайдите в ваш проект
3. Project Settings → API
4. Скопируйте **Project URL** и **anon public key**
5. Обновите `.env.local`

---

### 2️⃣ Таблицы в базе данных

**Проверка через Supabase UI:**

1. Откройте Supabase проект
2. Левое меню → **Table Editor**
3. Должны быть таблицы:
   - [ ] `projects`
   - [ ] `expenses`
   - [ ] `income`
   - [ ] `categories`
   - [ ] `tags`

**Если таблиц нет:**
1. Откройте **SQL Editor**
2. Нажмите **New Query**
3. Скопируйте SQL из **SETUP.md** и выполните по частям

---

### 3️⃣ RLS (Row Level Security) Политики

**Для таблицы `projects`:**

1. Откройте **Table Editor**
2. Нажмите на таблицу **projects**
3. Нажмите вкладку **RLS**
4. Проверьте, что там 4 политики:
   - [ ] "Users can view their own projects" (SELECT)
   - [ ] "Users can insert their own projects" (INSERT)
   - [ ] "Users can update their own projects" (UPDATE)
   - [ ] "Users can delete their own projects" (DELETE)

**Если ничего нет:**
1. Откройте **SQL Editor**
2. Выполните код для создания RLS политик из **SETUP.md**

**Политики должны быть:**

```sql
-- SELECT
CREATE POLICY "Users can view their own projects" ON projects
  FOR SELECT USING (auth.uid() = user_id);

-- INSERT
CREATE POLICY "Users can insert their own projects" ON projects
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- UPDATE
CREATE POLICY "Users can update their own projects" ON projects
  FOR UPDATE USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- DELETE
CREATE POLICY "Users can delete their own projects" ON projects
  FOR DELETE USING (auth.uid() = user_id);
```

**То же самое для других таблиц** (categories, tags, expenses, income)

---

### 4️⃣ Аутентификация

**Проверка:**

1. Откройте Supabase → **Authentication**
2. Перейдите на вкладку **Users**
3. Должны быть ваши пользователи
4. Статус должен быть ✅ **Confirmed**

---

### 5️⃣ Запуск приложения

```bash
cd /Users/user/my-web-app

# Очистите старые данные
rm -rf .next node_modules

# Переустановите зависимости
npm install

# Запустите dev сервер
npm run dev

# Откройте http://localhost:3000
```

---

### 6️⃣ Тестирование

1. Откройте http://localhost:3000
2. **Авторизуйтесь** или создайте аккаунт
3. Перейдите на **Dashboard**
4. Если видите:
   - ✅ Меню навигации
   - ✅ Карточки с метриками (даже если нули)
   - ✅ Таблица проектов
   - **Значит всё работает!**

---

### 7️⃣ Если не работает

Откройте **Developer Tools** (F12) → **Console** и посмотрите ошибки

**Частые ошибки:**

| Ошибка | Решение |
|--------|---------|
| PGRST116 | Таблицы не созданы - выполните SQL из SETUP.md |
| "Forbidden" | RLS политики выключены или неправильны |
| Invalid JWT | Неправильный ANON_KEY в .env.local |
| "not found" | Неправильный SUPABASE_URL в .env.local |

---

## 🚀 Проверка по шагам:

```bash
# 1. Проверьте переменные
echo "SUPABASE_URL: $NEXT_PUBLIC_SUPABASE_URL"
echo "SUPABASE_KEY: $NEXT_PUBLIC_SUPABASE_ANON_KEY"

# 2. Проверьте build
npm run build

# 3. Запустите dev
npm run dev

# 4. Откройте http://localhost:3000 и авторизуйтесь
```

---

## ✅ Результат

Если всё настроено правильно:
- ✅ Приложение загружается без ошибок
- ✅ После авторизации видна Dashboard
- ✅ Можно создавать проекты
- ✅ Можно просматривать Analytics

---

**Готово!** Теперь приложение полностью работает с вашей БД Supabase 🎉

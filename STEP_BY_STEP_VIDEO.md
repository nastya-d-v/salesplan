# 📺 Пошаговая инструкция (Как видеоурок)

## 🎬 Сцена 1: Настройка переменных окружения (2 мин)

### ШАГ 1: Откройте Supabase проект

1. Перейдите на https://supabase.com
2. Зайдите в свой проект
3. Нажмите на иконку ⚙️ **Project Settings** внизу слева

### ШАГ 2: Скопируйте Project URL

1. В Project Settings перейдите на вкладку **API**
2. Найдите **Project URL** (выглядит как `https://xxx.supabase.co`)
3. Нажмите кнопку копирования рядом

### ШАГ 3: Скопируйте Anonymous Key

1. На той же странице найдите **anon public key**
2. Нажмите кнопку копирования рядом

### ШАГ 4: Обновите .env.local

1. Откройте файл: `/Users/user/my-web-app/.env.local`
2. Замените значения:

```bash
# Было:
NEXT_PUBLIC_SUPABASE_URL=https://placeholder.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=placeholder_anon_key

# Стало (вставьте ваши значения):
NEXT_PUBLIC_SUPABASE_URL=https://xxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
```

3. Сохраните файл (Ctrl+S)

---

## 🎬 Сцена 2: Создание таблиц (5 мин)

### ШАГ 1: Откройте SQL Editor

1. В Supabase нажмите **SQL Editor** (левое меню)
2. Нажмите **New Query**

### ШАГ 2: Создание таблицы Projects

Скопируйте и выполните этот SQL код:

```sql
CREATE TABLE projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  contract_name TEXT NOT NULL,
  customer_name TEXT NOT NULL,
  customer_id UUID,
  amount DECIMAL(15, 2) NOT NULL,
  probability DECIMAL(3, 1) DEFAULT 100,
  contractor_costs DECIMAL(15, 2) DEFAULT 0,
  notes TEXT,
  status TEXT DEFAULT 'lead',
  is_active BOOLEAN DEFAULT TRUE,
  created_date TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

Нажмите **Run** ↗️

### ШАГ 3: Создание таблицы Categories

```sql
CREATE TABLE categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  color TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

### ШАГ 4: Создание таблицы Tags

```sql
CREATE TABLE tags (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

### ШАГ 5: Создание таблицы Expenses

```sql
CREATE TABLE expenses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  amount DECIMAL(15, 2) NOT NULL,
  category_id UUID NOT NULL REFERENCES categories(id),
  date TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

### ШАГ 6: Создание таблицы Income

```sql
CREATE TABLE income (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  amount DECIMAL(15, 2) NOT NULL,
  category_id UUID REFERENCES categories(id),
  date TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

---

## 🎬 Сцена 3: Включение RLS (Row Level Security) (3 мин)

### ШАГ 1: Включите RLS для всех таблиц

Скопируйте и выполните:

```sql
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE tags ENABLE ROW LEVEL SECURITY;
ALTER TABLE expenses ENABLE ROW LEVEL SECURITY;
ALTER TABLE income ENABLE ROW LEVEL SECURITY;
```

### ШАГ 2: Создайте политики для Projects

Выполните эти 4 запроса (один за другим):

**Политика 1: SELECT (Просмотр)**
```sql
CREATE POLICY "Users can view their own projects" ON projects
  FOR SELECT USING (auth.uid() = user_id);
```

**Политика 2: INSERT (Создание)**
```sql
CREATE POLICY "Users can insert their own projects" ON projects
  FOR INSERT WITH CHECK (auth.uid() = user_id);
```

**Политика 3: UPDATE (Редактирование)**
```sql
CREATE POLICY "Users can update their own projects" ON projects
  FOR UPDATE USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);
```

**Политика 4: DELETE (Удаление)**
```sql
CREATE POLICY "Users can delete their own projects" ON projects
  FOR DELETE USING (auth.uid() = user_id);
```

### ШАГ 3: Создайте политики для Categories

**SELECT:**
```sql
CREATE POLICY "Users can view their own categories" ON categories
  FOR SELECT USING (auth.uid() = user_id);
```

**INSERT:**
```sql
CREATE POLICY "Users can insert their own categories" ON categories
  FOR INSERT WITH CHECK (auth.uid() = user_id);
```

**UPDATE:**
```sql
CREATE POLICY "Users can update their own categories" ON categories
  FOR UPDATE USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);
```

**DELETE:**
```sql
CREATE POLICY "Users can delete their own categories" ON categories
  FOR DELETE USING (auth.uid() = user_id);
```

### ШАГ 4: Создайте политики для Tags, Expenses, Income

**Повторите тот же процесс для tags, expenses и income таблиц**

(Замените в коде выше `categories` на имя таблицы)

---

## 🎬 Сцена 4: Запуск приложения (2 мин)

### ШАГ 1: Откройте терминал

```bash
cd /Users/user/my-web-app
```

### ШАГ 2: Остановите старый сервер

Если он запущен, нажмите **Ctrl+C**

### ШАГ 3: Очистите кэш

```bash
rm -rf .next
```

### ШАГ 4: Запустите dev сервер

```bash
npm run dev
```

Вы увидите:
```
  ▲ Next.js 16.1.6
  - Local: http://localhost:3000
```

### ШАГ 5: Откройте приложение

Откройте в браузере: http://localhost:3000

---

## 🎬 Сцена 5: Тестирование (3 мин)

### ШАГ 1: Авторизуйтесь

1. Нажмите **Sign up** или **Sign in**
2. Введите email и пароль
3. Подтвердите email (если требуется)

### ШАГ 2: Проверьте Dashboard

1. Если видите главную страницу с метриками ✅
2. Если видите таблицу проектов ✅
3. **Поздравляем! Всё работает! 🎉**

### ШАГ 3: Создайте тестовый проект

1. Нажмите **+ Add Project**
2. Заполните форму:
   - Название: "Test Project"
   - Клиент: "Test Customer"
   - Сумма: "50000"
   - Статус: "Lead"
3. Нажмите **Save**

### ШАГ 4: Проверьте Analytics

1. Перейдите в **Analytics**
2. Вы должны увидеть графики

---

## 🔍 Если что-то не работает:

### Проверка 1: Откройте Console браузера (F12)

Нажмите F12 → Console

Вы должны увидеть логи вроде:
```
📊 Загружаем данные Dashboard...
✅ Пользователь авторизован: xxx-xxx-xxx
📥 Загружаем проекты...
✅ Проекты загружены: 0
✅ Метрики рассчитаны
```

Если видите красные ошибки - скопируйте их и посмотрите в TROUBLESHOOTING.md

### Проверка 2: Проверьте таблицы

1. В Supabase откройте **Table Editor**
2. Вы должны увидеть 5 таблиц:
   - projects ✓
   - categories ✓
   - tags ✓
   - expenses ✓
   - income ✓

### Проверка 3: Проверьте RLS

1. Нажмите на таблицу **projects**
2. Нажмите вкладку **RLS**
3. Вы должны увидеть 4 политики

---

## ✅ Готово!

Теперь у вас есть полностью рабочее приложение Sales Plan Web! 🚀

Вы можете:
- ✅ Создавать проекты
- ✅ Редактировать проекты
- ✅ Удалять проекты
- ✅ Просматривать аналитику
- ✅ Менять язык и тему

Наслаждайтесь! 😊

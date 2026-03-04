# Sales Plan Web - Setup Guide

Добро пожаловать в веб-версию Sales Plan! Это руководство поможет вам настроить приложение.

## Предварительные требования

- Node.js 18+
- npm или yarn
- Аккаунт Supabase

## 1. Клонирование и установка

```bash
# Установка зависимостей
npm install

# или используя yarn
yarn install
```

## 2. Настройка Supabase

### 2.1 Создайте проект на Supabase

1. Перейдите на https://supabase.com
2. Создайте новый проект
3. Получите `SUPABASE_URL` и `SUPABASE_ANON_KEY` из настроек проекта

### 2.2 Создайте таблицы в Supabase

**ВАЖНО:** Выполняйте SQL запросы **по одному**, т.е. копируйте по одному блоку и нажимайте Run.

1. В Supabase откройте **SQL Editor** (левое меню)
2. Нажмите **New Query**
3. Копируйте код ниже и нажимайте **Run** для каждого раздела

**Этап 1: Создание таблиц**

```sql
-- Users (автоматически создаётся Supabase Auth)

-- Projects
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

-- Categories
CREATE TABLE categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  color TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tags
CREATE TABLE tags (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Expenses
CREATE TABLE expenses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  amount DECIMAL(15, 2) NOT NULL,
  category_id UUID NOT NULL REFERENCES categories(id),
  date TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Income
CREATE TABLE income (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  amount DECIMAL(15, 2) NOT NULL,
  category_id UUID REFERENCES categories(id),
  date TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS (Row Level Security) - ВАЖНО! Это необходимо для безопасности
-- Выполните эти команды одну за другой
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE tags ENABLE ROW LEVEL SECURITY;
ALTER TABLE expenses ENABLE ROW LEVEL SECURITY;
ALTER TABLE income ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for projects
CREATE POLICY "Users can view their own projects" ON projects
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own projects" ON projects
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own projects" ON projects
  FOR UPDATE USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their own projects" ON projects
  FOR DELETE USING (auth.uid() = user_id);

-- Similar policies for other tables...
CREATE POLICY "Users can view their own categories" ON categories
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own categories" ON categories
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own categories" ON categories
  FOR UPDATE USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their own categories" ON categories
  FOR DELETE USING (auth.uid() = user_id);

-- Repeat for tags and expenses...
```

## 3. Создайте .env.local файл

```bash
cp .env.example .env.local
```

Отредактируйте `.env.local` и добавьте ваши Supabase credentials:

```
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

## 4. Запуск приложения

```bash
# Разработка
npm run dev

# Продакшн
npm run build
npm run start
```

Приложение будет доступно на http://localhost:3000

## 5. Первые шаги

1. Перейдите на http://localhost:3000
2. Создайте новый аккаунт или войдите
3. Начните создавать проекты!

## Функции

- ✅ Аутентификация с Supabase
- ✅ Управление проектами (Create, Read, Update, Delete)
- ✅ Отслеживание расходов и доходов
- ✅ Визуализация данных (диаграммы)
- ✅ Многоязычность (Русский, Английский)
- ✅ Темы оформления
- 🔄 Экспорт в PDF/Excel (в разработке)

## Структура проекта

```
├── app/
│   ├── auth/                 # Страницы аутентификации
│   ├── dashboard/            # Главная страница
│   ├── projects/             # Управление проектами
│   ├── analytics/            # Аналитика
│   ├── settings/             # Параметры
│   └── layout.tsx            # Основной layout
├── components/
│   ├── ui/                   # UI компоненты
│   └── Navigation.tsx        # Навигация
├── lib/
│   ├── types.ts              # TypeScript типы
│   ├── supabase.ts           # Конфиг Supabase
│   ├── store.ts              # Zustand store
│   ├── i18n.ts               # Переводы
│   ├── utils.ts              # Утилиты
│   └── services/             # Сервисы
└── public/                   # Статические файлы
```

## Поддержка

Если у вас есть вопросы или проблемы, создайте issue в репозитории.

Happy coding! 🚀

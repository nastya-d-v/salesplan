# Sales Plan Web - Features

## Реализованные функции

### 1. Аутентификация и безопасность
- ✅ Регистрация и вход через Supabase Auth
- ✅ Защита маршрутов (protected routes)
- ✅ Сессионное управление
- ✅ Выход из приложения

### 2. Управление проектами (Projects)
- ✅ Создание новых проектов
- ✅ Редактирование существующих проектов
- ✅ Удаление проектов
- ✅ Просмотр списка проектов
- ✅ Фильтрация по статусу
- ✅ Отслеживание вероятности выигрыша (0-100%)
- ✅ Управление статусом (Lead, Negotiation, Contract, Completed, Cancelled)

### 3. Финансовое управление
- ✅ Отслеживание доходов (Income)
- ✅ Отслеживание расходов (Expenses)
- ✅ Расходы по категориям
- ✅ Расчёт прибыли (Revenue - Expenses)
- ✅ Калькуляция маржи прибыли

### 4. Dashboard
- ✅ Количество проектов
- ✅ Активных проектов
- ✅ Общий доход
- ✅ Общие расходы
- ✅ Общая прибыль
- ✅ Средняя вероятность
- ✅ Недавние проекты (таблица)
- ✅ Краткая статистика по статусам

### 5. Аналитика (Analytics)
- ✅ График распределения проектов по статусам (Pie Chart)
- ✅ Распределение вероятности (Bar Chart)
- ✅ График доходов и расходов (Bar Chart)
- ✅ Топ проекты по доходу
- ✅ Интерактивные графики через Recharts

### 6. Параметры (Settings)
- ✅ Смена пароля
- ✅ Выбор языка (Русский/Английский)
- ✅ Выбор темы (5 цветов: Blue, Green, Purple, Orange, Red)
- ✅ Информация об аккаунте
- ✅ Экспорт данных (подготовка к реализации)

### 7. Многоязычность
- ✅ Полная локализация на русский язык
- ✅ Полная локализация на английский язык
- ✅ Переключение языка в реальном времени
- ✅ Сохранение выбранного языка

### 8. Оформление и UX
- ✅ Адаптивный дизайн (мобильный, планшет, ПК)
- ✅ Светлая тема
- ✅ Переключение цветовых схем
- ✅ Красивый интерфейс с Tailwind CSS
- ✅ Модальные диалоги для CRUD операций
- ✅ Loading состояния
- ✅ Error обработка

### 9. Навигация
- ✅ Главное меню с быстрым доступом
- ✅ Навигация между разделами (Dashboard, Projects, Analytics, Settings)
- ✅ Быстрые действия (Add Project, Language, Theme, Logout)
- ✅ Sticky navigation (остаётся вверху при прокрутке)

### 10. Синхронизация
- ✅ Синхронизация данных с Supabase
- ✅ Кэширование на клиенте (Zustand)
- ✅ Real-time обновления (подготовка)

## Планируемые функции

### Экспорт данных
- 🔄 Экспорт в PDF
- 🔄 Экспорт в Excel
- 🔄 Экспорт в CSV

### Дополнительные функции
- 🔄 Импорт проектов
- 🔄 Массовые действия
- 🔄 Поиск и фильтрация
- 🔄 Сортировка столбцов
- 🔄 Пагинация больших таблиц
- 🔄 История изменений
- 🔄 Отправка отчётов по email
- 🔄 Уведомления
- 🔄 Командная работа (Team collaboration)
- 🔄 API для интеграций

## Архитектура

### Frontend Stack
- **Next.js 16** - React фреймворк с SSR
- **TypeScript** - Статическая типизация
- **Tailwind CSS** - Утилиты для стилизации
- **Zustand** - State management
- **Recharts** - Визуализация данных
- **Supabase JS** - Клиент для работы с БД

### Backend Stack
- **Supabase** - Backend as a Service
  - PostgreSQL база данных
  - Аутентификация
  - Real-time subscriptions
  - RLS (Row Level Security)
  - REST API

### Структура данных

#### Users (через Supabase Auth)
```
id (UUID)
email
created_at
```

#### Projects
```
id (UUID)
user_id (UUID) - связь с пользователем
contract_name (Text)
customer_name (Text)
amount (Decimal)
probability (Decimal) - 0-100
contractor_costs (Decimal)
status (Text) - lead, negotiation, contract, completed, cancelled
is_active (Boolean)
notes (Text)
created_date (Timestamp)
```

#### Expenses
```
id (UUID)
project_id (UUID) - связь с проектом
category_id (UUID) - связь с категорией
amount (Decimal)
date (Timestamp)
notes (Text)
```

#### Income
```
id (UUID)
project_id (UUID) - связь с проектом
category_id (UUID) - опциональная связь с категорией
amount (Decimal)
date (Timestamp)
notes (Text)
```

#### Categories
```
id (UUID)
user_id (UUID)
name (Text)
color (Text)
created_at (Timestamp)
```

#### Tags
```
id (UUID)
user_id (UUID)
name (Text)
created_at (Timestamp)
```

## Безопасность

- ✅ Row Level Security (RLS) на все таблицы
- ✅ JWT аутентификация через Supabase
- ✅ HTTPS только
- ✅ Защита от CSRF (встроена в Next.js)
- ✅ XSS защита (React автоматически экранирует)
- ✅ SQL Injection защита (параметризованные запросы)
- ✅ Пользователи видят только свои данные

## Производительность

- ✅ Кэширование на клиенте (Zustand)
- ✅ Оптимизация изображений (Next.js Image)
- ✅ Code splitting (Next.js автоматически)
- ✅ Минификация CSS и JS
- ✅ Сжатие данных

## Поддерживаемые браузеры

- Chrome/Edge 90+
- Firefox 88+
- Safari 14+
- Mobile Safari 14+
- Chrome Mobile 90+

## Развёртывание

### Локально
```bash
npm run dev
```

### Продакшн
```bash
npm run build
npm run start
```

### На Vercel
1. Зайдите на vercel.com
2. Свяжите репозиторий
3. Добавьте переменные окружения
4. Deploy!

## Лицензия

MIT License - используйте свободно в личных и коммерческих целях.

## Поддержка

За вопросами обращайтесь к документации или создавайте issues.

---

**Последний обновление:** 25 февраля 2026

# 🚀 Запуск приложения в Production режиме

## Проблема
`npm run dev` не работает или зависает.

## Решение
Используйте production build вместо development режима.

---

## Способ 1: Быстрый запуск Production

```bash
cd /Users/user/my-web-app

# Сборка приложения
npm run build

# Запуск production сервера
npm start
```

Приложение будет доступно на: **http://localhost:3000**

---

## Способ 2: Если нужны изменения в коде

Если вы хотите редактировать код:

### Шаг 1: Измените код

Отредактируйте файлы в `/Users/user/my-web-app/app/` или других папках.

### Шаг 2: Пересоберите

```bash
cd /Users/user/my-web-app
npm run build
```

### Шаг 3: Запустите снова

```bash
npm start
```

---

## Разница между dev и production

| Режим | Команда | Скорость | Ошибки | Когда использовать |
|-------|---------|----------|--------|------------------|
| **Development** | `npm run dev` | Быстро обновляется | Видны подробно | При разработке |
| **Production** | `npm run build && npm start` | Быстрее работает | Скрыты | На сервере / боевые испытания |

---

## 🎯 Быстрые команды

### Запустить production приложение
```bash
cd /Users/user/my-web-app && npm run build && npm start
```

### Остановить сервер
```bash
Ctrl+C
```

### Очистить и пересоздать
```bash
cd /Users/user/my-web-app
rm -rf .next
npm run build
npm start
```

---

## 📝 Что происходит

```
npm run build
└─ Компилирует Next.js приложение
└─ Оптимизирует код
└─ Создаёт .next папку с финальным приложением
└─ Готово к использованию

npm start
└─ Запускает production сервер
└─ Слушает порт 3000
└─ Приложение готово к использованию
```

---

## ✅ Готово!

Приложение работает на: http://localhost:3000

Все функции полностью рабочие:
- ✅ Авторизация
- ✅ Dashboard
- ✅ Управление проектами
- ✅ Аналитика
- ✅ Все остальное

---

## 🆘 Если возникает ошибка EADDRINUSE (порт занят)

```
Error: listen EADDRINUSE: address already in use :::3000
```

Смотрите: `PORT_ALREADY_IN_USE.md`

Быстрое решение:
```bash
# Остановить процесс на порту 3000
lsof -i :3000     # найти PID
kill -9 PID       # остановить

# Или использовать другой порт
PORT=3001 npm start
```

---

## 🆘 Если production тоже не работает

1. Проверьте ошибки:
   ```bash
   npm run build 2>&1 | grep -i error
   ```

2. Очистите всё:
   ```bash
   rm -rf .next node_modules package-lock.json
   npm install
   npm run build
   npm start
   ```

3. Проверьте .env.local:
   ```bash
   cat .env.local
   ```
   Должны быть заполнены `NEXT_PUBLIC_SUPABASE_URL` и `NEXT_PUBLIC_SUPABASE_ANON_KEY`

---

**Production режим более стабилен! Используйте его вместо dev.** 🚀

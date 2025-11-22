# TONemons Frontend

Frontend приложение для проекта TONemons.

## Технологии

- React 18
- TypeScript
- Tailwind CSS
- React Router
- i18next (интернационализация)

## Установка и запуск

### Локальная разработка

1. Установите зависимости:
```bash
npm install
```

2. Создайте файл `.env` на основе `env.example`

3. Запустите сервер разработки:
```bash
npm start
```

Приложение будет доступно по адресу http://localhost:3000

### Docker

```bash
docker-compose up
```

## Структура проекта

- `src/components/` - React компоненты
- `src/pages/` - страницы приложения
- `src/contexts/` - React контексты
- `src/hooks/` - кастомные хуки
- `src/services/` - API сервисы
- `src/i18n/` - файлы локализации
- `src/utils/` - утилиты

## Доступные языки

- Русский (ru)
- Английский (en)
- Немецкий (de)
- Французский (fr)
- Испанский (es)
- Португальский (pt)

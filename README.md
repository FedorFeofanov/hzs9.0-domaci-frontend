# Frontend

React + TypeScript + Vite. API-хуки и типы генерируются из OpenAPI бэка (orval).

## Первый запуск

```bash
npm i
cp .env.example .env
# запустить бэк на порту 8000 или задать VITE_API_URL в .env
npm run gen:api
npm run dev
```

## Команды

| Команда | Что делает                                                             |
|---|------------------------------------------------------------------------|
| `npm run dev` | Запускает фронт (запросы на `/api` проксируются на бэк `:8000`)        |
| `npm run gen:api` | Генерирует `src/api/generated.ts` из юрла что вписан в `orval.config.ts` |
| `npm run build` | Продакшн-сборка                                                        |

## Если поменялся бэк

Запустить бэк и выполнить `npm run gen:api`. Файл `generated.ts` лежит в git,
руками его не править. Если TS стал ругаться, значит API изменился.

## Как работать с API

Никаких `fetch`/`axios` в компонентах. Использовать сгенерированные хуки:

```tsx
import { useGetUsers, useCreateUser } from '../api/generated'

const { data, isLoading } = useGetUsers()
const create = useCreateUser()
create.mutate({ data: { ... } })
```

Ошибки с бэка (`detail`) показываются тостом автоматически, обрабатывать их не нужно.

## Структура

```
src/
  api/          client.ts (axios+токен), errors.ts, generated.ts (не трогать)
  utils/token.ts  единственное место, где работаем с токеном
  constants/    routes.ts, все пути тут
  components/   общая разметка и компоненты
  pages/        страницы
  App.tsx       подключение роутера
```

Маршруты объявлены в `src/constants/routes.ts`. Гости могут открывать события и QR-карточки.
Вход, регистрация и синхронизация гостевых ответов находятся в профиле.

Для входа через Google задай `VITE_GOOGLE_CLIENT_ID` и такой же `GOOGLE_CLIENT_ID` на бэкенде.
По умолчанию карта использует тайлы OpenStreetMap. При необходимости задай шаблон
`VITE_MAP_TILE_URL` для своего сервера тайлов на основе OpenStreetMap.

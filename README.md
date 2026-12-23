# Зимняя Академия

Игра, созданная в [Google Playground](https://playground.google) и перенесённая в самостоятельный проект на React + Vite + Tailwind CSS.

## Запуск локально

Нужен Node.js 18+.

```bash
npm install
npm run dev      # режим разработки
npm run build    # сборка в папку dist/
npm run preview  # просмотр собранной версии
```

## Структура

- `src/` — исходный код игры (React/TypeScript), как его экспортировал Playground
- `public/assets/` — картинки и музыка
- `index.html` — точка входа
- `playground_config.json` — настройки игры из Playground

## Отличия от версии в Playground

Вне Playground нет SDK платформы (общие таблицы рекордов, мультиплеер). Поэтому в `index.html` включён
`window.__PLAYGROUND_PREVIEW__ = true`, и игра использует встроенный локальный заменитель SDK
(`src/utils/playground-fake.ts`). Прогресс сохраняется в `localStorage` браузера.

## Публикация

При пуше в ветку `main` GitHub Actions собирает игру и публикует её на GitHub Pages
(в настройках репозитория: Settings → Pages → Source: **GitHub Actions**).

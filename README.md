# Crimson Echo — SPA-портал музыкальной группы

Клиентское SPA-приложение на TypeScript с Hash-роутингом (`#/home`, `#/login`, `#/register`, `#/profile`) и интеграцией с REST API (`https://inai-col3.fishrungames.com/api/`) с JWT аутентификацией (access/refresh токены).

## Структура проекта

```text
musicboard/
├── .github/
│   └── workflows/
│       └── deploy.yml          # GitHub Actions workflow для сборки и деплоя на GitHub Pages
├── src/
│   ├── api/
│   │   └── client.ts           # API клиент с JWT (access/refresh), авто-обновлением токена и перехватчиком 401
│   ├── components/
│   │   ├── Button.ts           # UI-компонент кнопки
│   │   ├── Input.ts            # UI-компонент поля ввода и select
│   │   ├── Form.ts             # UI-компонент обёртки формы и вывода ошибок
│   │   ├── Modal.ts            # UI-компонент модального окна / уведомлений
│   │   └── Header.ts           # Навигационная шапка (динамическая по статусу авторизации)
│   ├── pages/
│   │   ├── HomePage.ts         # Главная страница (#/home)
│   │   ├── LoginPage.ts        # Страница входа (#/login) — username + password
│   │   ├── RegisterPage.ts     # Страница регистрации (#/register) — username + password
│   │   └── ProfilePage.ts      # Защищённая страница профиля и редактирования (#/profile)
│   ├── router/
│   │   └── router.ts           # Hash-роутер (#/login, #/register, #/profile, #/home) с Auth Guard
│   ├── types/
│   │   └── index.ts            # TypeScript интерфейсы по схемам Swagger
│   ├── utils/
│   │   ├── validation.ts       # Валидация username, пароля и совпадения паролей
│   │   └── storage.ts          # Хранение JWT токенов, профиля и флага "Запомнить меня"
│   ├── styles/
│   │   └── main.css            # Простой адаптивный дизайн в тёмной рок-стилистике
│   ├── main.ts                 # Точка входа приложения
│   └── index.html              # Главный HTML-файл
├── package.json                # Зависимости и скрипты сборки (Node.js / TypeScript)
├── tsconfig.json               # Конфигурация компилятора TypeScript
└── README.md                   # Инструкция по запуску и деплою
```

## Локальный запуск

1. Установите зависимости:
   ```bash
   npm install
   ```
2. Соберите проект (`tsc` + копирование статики в `dist/`):
   ```bash
   npm run build
   ```
3. Запустите локальный сервер:
   ```bash
   npm start
   ```

## Деплой на GitHub Pages

1. В настройках репозитория перейдите в **Settings → Pages**.
2. В разделе **Build and deployment → Source** выберите **GitHub Actions**.
3. Сделайте `git push` в ветку `main` — workflow `.github/workflows/deploy.yml` автоматически соберёт проект (`npm run build`) и опубликует содержимое папки `dist/` на GitHub Pages.

## Аутентификация (JWT)

Приложение использует JWT аутентификацию с access и refresh токенами:

- **Access token** — хранится в `sessionStorage` или `localStorage` (в зависимости от "Запомнить меня"), передается в заголовке `Authorization: Bearer <token>`
- **Refresh token** — хранится в HttpOnly cookie на сервере, автоматически отправляется при запросе `/api/token/refresh/`
- При получении 401 ошибки на защищенных эндпоинтах приложение автоматически пытается обновить access token через refresh endpoint
- При неудачном обновлении токена пользователь перенаправляется на страницу входа

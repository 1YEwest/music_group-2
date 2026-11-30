# Crimson Echo — SPA-портал музыкальной группы

Клиентское SPA-приложение на TypeScript с Hash-роутингом (`#/home`, `#/login`, `#/register`, `#/profile`) и интеграцией с REST API (`https://inai-col2.fishrungames.com/api/`).

## Структура проекта

```text
musicboard/
├── .github/
│   └── workflows/
│       └── deploy.yml          # GitHub Actions workflow для сборки и деплоя на GitHub Pages
├── src/
│   ├── api/
│   │   └── client.ts           # API клиент с credentials: 'include' и перехватчиком 401
│   ├── components/
│   │   ├── Button.ts           # UI-компонент кнопки
│   │   ├── Input.ts            # UI-компонент поля ввода и select
│   │   ├── Form.ts             # UI-компонент обёртки формы и вывода ошибок
│   │   ├── Modal.ts            # UI-компонент модального окна / уведомлений
│   │   └── Header.ts           # Навигационная шапка (динамическая по статусу авторизации)
│   ├── pages/
│   │   ├── HomePage.ts         # Главная страница (#/home)
│   │   ├── LoginPage.ts        # Страница входа (#/login)
│   │   ├── RegisterPage.ts     # Страница регистрации (#/register)
│   │   └── ProfilePage.ts      # Защищённая страница профиля и редактирования (#/profile)
│   ├── router/
│   │   └── router.ts           # Hash-роутер (#/login, #/register, #/profile, #/home) с Auth Guard
│   ├── types/
│   │   └── index.ts            # TypeScript интерфейсы по схемам Swagger
│   ├── utils/
│   │   ├── validation.ts       # Валидация email, пароля и совпадения паролей
│   │   └── storage.ts          # Хранение состояния сессии и флага "Запомнить меня"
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

# Корпоративная система управления проектами (КСУП)

Веб-приложение для компании ООО "Чиж" на стеке React + Node.js/Express + SQL Server 2017.

## Структура проекта

```
/ksup_cursor
├── /client                 # React frontend
│   ├── /src
│   │   ├── /components     # UI компоненты
│   │   ├── /pages          # Страницы
│   │   ├── /services       # API вызовы
│   │   ├── /context        # AuthContext
│   │   └── /utils          # Утилиты
├── /server                 # Node.js backend
│   ├── /config             # Конфигурация БД
│   ├── /controllers        # Контроллеры
│   ├── /middleware         # Auth middleware
│   ├── /routes             # API роуты
│   └── /services           # Бизнес-логика
├── /database               # SQL скрипты
│   ├── schema.sql          # Создание таблиц
│   └── seed.sql            # Тестовые данные
└── README.md               # Инструкция по запуску
```

## Требования

- Node.js (версия 14 или выше)
- SQL Server 2017 или выше
- npm или yarn

## Установка и настройка

### 1. Установка зависимостей

#### Backend
```bash
cd server
npm install
```

#### Frontend
```bash
cd client
npm install
```

### 2. Настройка базы данных

1. Откройте SQL Server Management Studio (SSMS)
2. Подключитесь к вашему SQL Server
3. Выполните скрипт создания базы данных:
   ```sql
   -- Выполните файл database/schema.sql
   ```
4. Выполните скрипт заполнения тестовыми данными:
   ```sql
   -- Выполните файл database/seed.sql
   ```

### 3. Настройка подключения к базе данных

Откройте файл `server/config/database.js` и измените параметры подключения:

```javascript
const config = {
    server: 'localhost',           // Имя сервера SQL Server
    database: 'KSUP_DB',           // Имя базы данных
    user: 'sa',                    // Имя пользователя
    password: 'YOUR_PASSWORD',      // Пароль
    options: {
        encrypt: false,
        trustServerCertificate: true,
        enableArithAbort: true
    },
    port: 1433                     // Порт SQL Server
};
```

### 4. Настройка переменных окружения (опционально)

Создайте файл `server/.env`:

```
PORT=5000
JWT_SECRET=your-secret-key-change-in-production
```

Для frontend создайте файл `client/.env`:

```
REACT_APP_API_URL=http://localhost:5000/api
```

## Запуск приложения

### Вариант 1: Запуск обоих серверов одновременно (рекомендуется)

Из корневой директории проекта:

```bash
# Установка зависимостей для обоих проектов
npm run install-all

# Запуск обоих серверов одновременно
npm run dev
```

Это запустит backend на порту 5000 и frontend на порту 3000.

### Вариант 2: Запуск серверов отдельно

#### Запуск backend сервера

```bash
cd server
npm install
npm start
```

Для разработки с автоматической перезагрузкой:

```bash
cd server
npm run dev
```

Сервер запустится на порту 5000 (или порту, указанному в переменной окружения PORT).

#### Запуск frontend приложения

В отдельном терминале:

```bash
cd client
npm install
npm start
```

Приложение откроется в браузере по адресу `http://localhost:3000`.

## Тестовые данные

После выполнения скрипта `seed.sql` будут созданы следующие тестовые пользователи:

| Роль | Email | Пароль |
|------|-------|--------|
| Руководитель | director@chizh.ru | 123456 |
| PM | pm@chizh.ru | 123456 |
| Исполнитель | employee@chizh.ru | 123456 |

## Функциональность

### Роли пользователей и права доступа

1. **Руководитель** — полный доступ ко всем функциям
2. **PM (Проектный менеджер)** — создание/редактирование проектов и задач, назначение исполнителей, просмотр отчётов
3. **Исполнитель** — просмотр назначенных задач, списание трудозатрат, изменение статуса своих задач

### Основные функции

1. **Авторизация**
   - Форма входа с email и паролем
   - JWT токен для сессии
   - Редирект на соответствующий дашборд

2. **Управление сотрудниками** (Руководитель/PM)
   - Список сотрудников с поиском
   - Добавление/редактирование сотрудников
   - Деактивация сотрудников

3. **Управление проектами** (Руководитель/PM)
   - Список проектов с фильтрацией
   - Создание/редактирование проектов
   - Архивация проектов
   - Запрет удаления проектов с задачами

4. **Управление задачами**
   - Канбан-доска по статусам
   - Создание/редактирование задач
   - Изменение статуса задач
   - Назначение исполнителей

5. **Учёт трудозатрат**
   - Списание времени на задачи
   - Валидация: не более 24 часов, не более 7 дней назад
   - Просмотр истории списаний

6. **Отчёты** (Руководитель/PM)
   - Отчёт по проекту
   - Отчёт по загрузке сотрудников

## API Endpoints

### Авторизация
- `POST /api/auth/login` - Вход в систему

### Сотрудники
- `GET /api/employees` - Список сотрудников
- `GET /api/employees/:id` - Получить сотрудника
- `POST /api/employees` - Создать сотрудника
- `PUT /api/employees/:id` - Обновить сотрудника
- `DELETE /api/employees/:id` - Деактивировать сотрудника

### Проекты
- `GET /api/projects` - Список проектов
- `GET /api/projects/:id` - Получить проект
- `POST /api/projects` - Создать проект
- `PUT /api/projects/:id` - Обновить проект
- `POST /api/projects/:id/archive` - Архивировать проект
- `DELETE /api/projects/:id` - Удалить проект

### Задачи
- `GET /api/tasks` - Список всех задач
- `GET /api/tasks/project/:projectId` - Задачи проекта
- `GET /api/tasks/:id` - Получить задачу
- `POST /api/tasks` - Создать задачу
- `PUT /api/tasks/:id` - Обновить задачу
- `PATCH /api/tasks/:id/status` - Изменить статус задачи
- `DELETE /api/tasks/:id` - Удалить задачу

### Статусы
- `GET /api/statuses` - Список статусов

### Назначения
- `GET /api/assignments/task/:taskId` - Назначения по задаче
- `GET /api/assignments/employee/:employeeId` - Назначения по сотруднику
- `POST /api/assignments` - Создать назначение
- `DELETE /api/assignments/:id` - Удалить назначение

### Трудозатраты
- `GET /api/time-entries/assignment/:assignmentId` - Трудозатраты по назначению
- `GET /api/time-entries/employee/:employeeId` - Трудозатраты по сотруднику
- `POST /api/time-entries` - Создать запись трудозатрат
- `DELETE /api/time-entries/:id` - Удалить запись

### Отчёты
- `GET /api/reports/project/:projectId` - Отчёт по проекту
- `GET /api/reports/employee-load` - Отчёт по загрузке сотрудников

## Технологии

### Backend
- Node.js
- Express.js
- mssql (драйвер для SQL Server)
- bcryptjs (хеширование паролей)
- jsonwebtoken (JWT токены)
- express-validator (валидация данных)

### Frontend
- React 18
- React Router DOM
- Material-UI (MUI)
- Axios
- React Toastify
- date-fns

## Примечания

- Для продакшена обязательно измените JWT_SECRET на безопасный ключ
- Настройте правильное хеширование паролей в продакшене (сейчас для тестирования используется упрощённая проверка)
- Рекомендуется использовать HTTPS в продакшене
- Настройте CORS для вашего домена в продакшене

## Поддержка

При возникновении проблем проверьте:
1. Правильность настроек подключения к SQL Server
2. Запущены ли оба сервера (backend и frontend)
3. Правильность выполнения SQL скриптов
4. Логи в консоли браузера и сервера


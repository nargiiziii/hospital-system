# 🏥 Система регистрации пациентов в больнице

Полнофункциональное веб-приложение для хранения и поиска данных о пациентах, медицинских картах и истории лечения.

## 🛠 Технологии

| Слой | Технология | Версия |
|------|-----------|--------|
| Frontend | React + Vite | 18.x / 5.x |
| Стили | Tailwind CSS | 3.x |
| Роутинг | React Router DOM | 6.x |
| HTTP | Axios | 1.x |
| Backend | Node.js + Express | 20.x / 4.x |
| База данных | PostgreSQL | 16 |
| Аутентификация | JWT | — |
| Безопасность | Helmet, express-rate-limit | — |

## 📁 Структура проекта

```
hospital-system/
├── backend/
│   ├── src/
│   │   ├── controllers/     # Логика обработки запросов
│   │   ├── routes/          # Маршруты API
│   │   ├── middleware/       # Аутентификация, авторизация
│   │   └── db/              # SQL схема, seed данные, пул соединений
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── api/             # Клиент для работы с API
│   │   ├── context/         # React Context (Auth)
│   │   ├── components/      # Переиспользуемые компоненты
│   │   └── pages/           # Страницы приложения
│   └── package.json
└── docker-compose.yml
```

## 🚀 Быстрый старт

### Требования
- Node.js >= 20
- PostgreSQL >= 16
- npm >= 10

### 1. Клонирование и настройка

```bash
# Перейти в папку backend
cd hospital-system/backend

# Скопировать .env файл
cp .env.example .env

# Отредактировать .env — укажи свои данные PostgreSQL:
# DATABASE_URL=postgresql://postgres:your_password@localhost:5432/hospital_db
# JWT_SECRET=придумай_длинный_секретный_ключ
```

### 2. Создание базы данных

```bash
# Подключиться к PostgreSQL и создать БД:
psql -U postgres -c "CREATE DATABASE hospital_db;"
```

### 3. Запуск Backend

```bash
cd backend

# Установка зависимостей
npm install

# Инициализация БД и загрузка тестовых данных
npm run seed

# Запуск сервера разработки
npm run dev
# Сервер запустится на http://localhost:5000
```

### 4. Запуск Frontend

```bash
cd frontend

# Установка зависимостей
npm install

# Запуск dev-сервера
npm run dev
# Откроется на http://localhost:5173
```

## 🐳 Запуск через Docker

```bash
# В корневой папке проекта:
docker-compose up --build

# Приложение будет доступно на http://localhost
# API на http://localhost:5000/api
```

> ⚠️ После первого запуска Docker нужно выполнить seed:
> ```bash
> docker exec -it hospital_backend node src/db/seed.js
> ```

## 🔑 Тестовые аккаунты

| Роль | Email | Пароль | Права |
|------|-------|--------|-------|
| Администратор | admin@hospital.com | admin123 | Полный доступ |
| Врач | john.smith@hospital.com | doctor123 | Просмотр/редактирование записей |
| Регистратор | anna.peterson@hospital.com | reg123 | Регистрация пациентов |

## 📖 API Документация

### Аутентификация
| Метод | Путь | Описание |
|-------|------|----------|
| POST | /api/auth/login | Вход в систему |
| GET | /api/auth/me | Текущий пользователь |

### Пациенты
| Метод | Путь | Описание |
|-------|------|----------|
| GET | /api/patients | Список (поиск, фильтрация, пагинация) |
| GET | /api/patients/:id | Данные пациента |
| POST | /api/patients | Создание пациента |
| PUT | /api/patients/:id | Обновление данных |
| DELETE | /api/patients/:id | Удаление (только admin) |
| GET | /api/patients/:id/stats | Статистика пациента |

### Медицинские карты
| Метод | Путь | Описание |
|-------|------|----------|
| GET | /api/patients/:id/records | Записи пациента |
| GET | /api/records/:id | Подробная запись с назначениями |
| POST | /api/records | Создание записи |
| PUT | /api/records/:id | Обновление записи |
| DELETE | /api/records/:id | Удаление (только admin) |

### Назначения/Лечение
| Метод | Путь | Описание |
|-------|------|----------|
| GET | /api/patients/:id/treatments | Все назначения пациента |
| POST | /api/treatments | Добавление назначения |
| PATCH | /api/treatments/:id/status | Изменение статуса |
| DELETE | /api/treatments/:id | Удаление |

### Дополнительно
| Метод | Путь | Описание |
|-------|------|----------|
| GET | /api/dashboard | Статистика для главной панели |
| GET | /api/doctors | Список врачей |

## 🔒 Роли и права

| Действие | admin | doctor | registrar |
|----------|-------|--------|-----------|
| Просмотр пациентов | ✅ | ✅ | ✅ |
| Создание пациента | ✅ | ✅ | ✅ |
| Редактирование пациента | ✅ | ✅ | ✅ |
| Удаление пациента | ✅ | ❌ | ❌ |
| Создание мед. записи | ✅ | ✅ | ❌ |
| Добавление назначений | ✅ | ✅ | ❌ |
| Регистрация пользователей | ✅ | ❌ | ❌ |

## 🗄 Схема базы данных

```
users          — пользователи системы
patients       — пациенты
doctors        — врачи
medical_records — медицинские карты (визиты)
treatments     — назначения и история лечения
audit_logs     — аудит действий
```

## ✨ Функционал

- 🔐 JWT-аутентификация с ролевой моделью
- 👥 Регистрация и поиск пациентов (по ФИО, полису, телефону)
- 📋 Ведение медицинских карт с диагнозами (МКБ-10)
- 💊 История лечения с назначениями и их статусами
- 📊 Главная панель со статистикой
- 🔍 Поиск с debounce и фильтрами
- 📑 Пагинация
- 🛡 Защита от брутфорса (rate limiting)
- 🪖 Безопасные HTTP заголовки (helmet)
- 📱 Адаптивный дизайн

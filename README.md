# Сервіс скорочення посилань

Веб-сервіс на Express.js 5 і PostgreSQL (лабораторна робота №6).

## Вимоги
- Docker Desktop (з Docker Compose)

## Запуск
1. Скопіювати файл налаштувань і вписати свої значення (зокрема DB_PASSWORD):
   ```
   copy .env.sample .env      (Windows)
   cp .env.sample .env        (Linux/macOS)
   ```
   Приклад значень: DB_HOST=db, DB_PORT=5432, DB_USER=postgres,
   DB_NAME=shortener, NODE_DOCKER_PORT=8080, BASE_URL=http://localhost:8080
2. Запустити: `docker compose up --build`
3. Документація Swagger UI: http://localhost:8080/docs
4. Перевірка стану: http://localhost:8080/health

## Зупинка
- `docker compose down` зберігає дані
- `docker compose down --volumes` видаляє і дані
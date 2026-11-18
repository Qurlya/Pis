# Сервер ЛР6 — ТЦ «Галерея» (вариант 03)

Express + PostgreSQL. Два независимых объекта: **магазины** (`/shops`) и **акции** (`/promotions`).

## Запуск (Windows)

1. Установить PostgreSQL с postgresql.org (порт 5432, запомнить пароль пользователя `postgres`).
2. В `server.js` в объекте `Pool` вписать свой пароль в поле `password`.
3. Создать базу и таблицы (из этой папки):
   ```
   createdb -U postgres galereya
   psql -U postgres -d galereya -f db.sql
   ```
   (или открыть `db.sql` в pgAdmin / SQL Shell и выполнить).
4. Установить зависимости и запустить сервер:
   ```
   npm install
   npx nodemon server.js
   ```
5. Во втором терминале, в папке `lab6-react`: `npm run dev` → http://localhost:5173/shops и /promotions.

## Маршруты

| Метод  | Магазины      | Акции              |
|--------|---------------|--------------------|
| GET    | /shops        | /promotions        |
| POST   | /shops        | /promotions        |
| PUT    | /shops/:id    | /promotions/:id    |
| DELETE | /shops/:id    | /promotions/:id    |

## Проверка через curl

```
curl http://localhost:3000/shops
curl -X POST http://localhost:3000/shops -H "Content-Type: application/json" -d "{\"name\":\"Pizza Napoli\",\"category\":\"Еда\",\"floor\":3,\"opening_hours\":\"10:00–22:00\"}"
curl -X PUT http://localhost:3000/shops/1 -H "Content-Type: application/json" -d "{\"name\":\"UrbanStyle\",\"category\":\"Одежда\",\"floor\":2,\"opening_hours\":\"10:00–22:00\"}"
curl -X DELETE http://localhost:3000/shops/1
```

Проверка в базе: `psql -U postgres -d galereya`, затем `SELECT * FROM shops;` и `SELECT * FROM promotions;`.

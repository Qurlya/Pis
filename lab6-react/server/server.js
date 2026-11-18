// server.js — сервер ЛР6 для ТЦ «Галерея» (вариант 03).
// Два независимых объекта: магазины (/shops) и акции (/promotions).
// Каждый хранится в своей таблице локальной базы PostgreSQL galereya.

const express = require("express"); // подключаем библиотеку Express
const cors = require("cors"); // разрешаем запросы с сайта на другом порту (5173)
const { Pool } = require("pg"); // клиент PostgreSQL

const app = express(); // создаём приложение — наш сервер
const PORT = 3000; // порт, на котором сервер слушает запросы

// Пул соединений с базой galereya. Создаётся один раз на весь сервер.
const pool = new Pool({
  user: "postgres", // Windows: пользователь, созданный установщиком PostgreSQL
  host: "localhost",
  database: "galereya",
  password: "postgres", // ← впишите пароль, указанный при установке PostgreSQL
  port: 5432,
});

// middleware: подключаются до всех маршрутов
app.use(cors()); // разрешаем браузеру принимать ответы с другого происхождения
app.use(express.json()); // разбираем JSON из тела POST/PUT в req.body

// Проверка «поле не заполнено»: undefined, null или строка из одних пробелов.
// Обычное !value не подходит — оно отбросило бы и число 0.
function isEmpty(value) {
  return value === undefined || value === null || String(value).trim() === "";
}

// Проверка, что значение — целое число (из формы оно приходит строкой "2")
function isInteger(value) {
  return Number.isInteger(Number(value));
}

// Простейший маршрут — проверить, что сервер запущен
app.get("/", function (req, res) {
  res.send("Сервер ТЦ «Галерея» работает!");
});

// ============================================================
// Объект 1: МАГАЗИНЫ (таблица shops)
// ============================================================

// Проверка данных магазина из тела запроса (общая для POST и PUT).
// Возвращает текст ошибки или null, если всё в порядке.
function validateShop(body) {
  if (
    isEmpty(body.name) ||
    isEmpty(body.category) ||
    isEmpty(body.floor) ||
    isEmpty(body.opening_hours)
  ) {
    return "Нужно указать name, category, floor и opening_hours";
  }
  if (!isInteger(body.floor)) {
    return "Этаж (floor) должен быть целым числом";
  }
  return null;
}

// GET /shops — список всех магазинов из базы
app.get("/shops", async function (req, res) {
  // ORDER BY id — без него после UPDATE строки могут вернуться в другом порядке
  const result = await pool.query("SELECT * FROM shops ORDER BY id");
  res.json(result.rows); // result.rows — массив строк таблицы
});

// POST /shops — создать новый магазин
app.post("/shops", async function (req, res) {
  const error = validateShop(req.body);
  if (error) {
    res.status(400).json({ error: error });
    return;
  }

  const { name, category, floor, opening_hours, phone, description } = req.body;

  // параметризованный запрос: значения передаются отдельно, массивом
  const result = await pool.query(
    "INSERT INTO shops (name, category, floor, opening_hours, phone, description)" +
      " VALUES ($1, $2, $3, $4, $5, $6) RETURNING *",
    [name, category, floor, opening_hours, phone, description]
  );

  // 201 — создано; RETURNING * вернул строку вместе с новым id
  res.status(201).json(result.rows[0]);
});

// PUT /shops/:id — изменить существующий магазин
app.put("/shops/:id", async function (req, res) {
  const id = Number(req.params.id); // id из адреса запроса

  const error = validateShop(req.body);
  if (error) {
    res.status(400).json({ error: error });
    return;
  }

  const { name, category, floor, opening_hours, phone, description } = req.body;

  const result = await pool.query(
    "UPDATE shops SET name = $1, category = $2, floor = $3," +
      " opening_hours = $4, phone = $5, description = $6" +
      " WHERE id = $7 RETURNING *",
    [name, category, floor, opening_hours, phone, description, id]
  );

  // пустой rows — магазина с таким id нет
  if (result.rows.length === 0) {
    res.status(404).json({ error: "Магазин не найден" });
    return;
  }

  res.json(result.rows[0]); // отдаём обновлённую запись
});

// DELETE /shops/:id — удалить магазин
app.delete("/shops/:id", async function (req, res) {
  const id = Number(req.params.id);

  const result = await pool.query(
    "DELETE FROM shops WHERE id = $1 RETURNING *",
    [id]
  );

  if (result.rows.length === 0) {
    res.status(404).json({ error: "Магазин не найден" });
    return;
  }

  res.status(204).send(); // 204 — успешно, тела ответа нет
});

// ============================================================
// Объект 2: АКЦИИ (таблица promotions)
// ============================================================

function validatePromotion(body) {
  if (
    isEmpty(body.title) ||
    isEmpty(body.shop_name) ||
    isEmpty(body.discount) ||
    isEmpty(body.min_purchase)
  ) {
    return "Нужно указать title, shop_name, discount и min_purchase";
  }
  if (!isInteger(body.discount) || Number(body.discount) < 1 || Number(body.discount) > 100) {
    return "Скидка (discount) — целое число от 1 до 100";
  }
  if (isNaN(Number(body.min_purchase)) || Number(body.min_purchase) < 0) {
    return "Минимальная сумма (min_purchase) — число не меньше 0";
  }
  return null;
}

// GET /promotions — список всех акций
app.get("/promotions", async function (req, res) {
  const result = await pool.query("SELECT * FROM promotions ORDER BY id");
  res.json(result.rows);
});

// POST /promotions — создать новую акцию
app.post("/promotions", async function (req, res) {
  const error = validatePromotion(req.body);
  if (error) {
    res.status(400).json({ error: error });
    return;
  }

  const { title, shop_name, discount, min_purchase, promo_code, conditions } = req.body;

  const result = await pool.query(
    "INSERT INTO promotions (title, shop_name, discount, min_purchase, promo_code, conditions)" +
      " VALUES ($1, $2, $3, $4, $5, $6) RETURNING *",
    [title, shop_name, discount, min_purchase, promo_code, conditions]
  );

  res.status(201).json(result.rows[0]);
});

// PUT /promotions/:id — изменить существующую акцию
app.put("/promotions/:id", async function (req, res) {
  const id = Number(req.params.id);

  const error = validatePromotion(req.body);
  if (error) {
    res.status(400).json({ error: error });
    return;
  }

  const { title, shop_name, discount, min_purchase, promo_code, conditions } = req.body;

  const result = await pool.query(
    "UPDATE promotions SET title = $1, shop_name = $2, discount = $3," +
      " min_purchase = $4, promo_code = $5, conditions = $6" +
      " WHERE id = $7 RETURNING *",
    [title, shop_name, discount, min_purchase, promo_code, conditions, id]
  );

  if (result.rows.length === 0) {
    res.status(404).json({ error: "Акция не найдена" });
    return;
  }

  res.json(result.rows[0]);
});

// DELETE /promotions/:id — удалить акцию
app.delete("/promotions/:id", async function (req, res) {
  const id = Number(req.params.id);

  const result = await pool.query(
    "DELETE FROM promotions WHERE id = $1 RETURNING *",
    [id]
  );

  if (result.rows.length === 0) {
    res.status(404).json({ error: "Акция не найдена" });
    return;
  }

  res.status(204).send();
});

// app.listen — ПОСЛЕДНИМ, когда все маршруты уже описаны
app.listen(PORT, function () {
  console.log(`Сервер запущен на http://localhost:${PORT}`);
});

const express = require("express");
const cors = require("cors");
const { Pool } = require("pg");

const app = express();
const PORT = 3000;

const pool = new Pool({
    user: "postgres",
    host: "localhost",
    database: "galereya",
    password: "nwcneo",
    port: 5432,
});

app.use(cors());
app.use(express.json());

function isEmpty(value) {
    return value === undefined || value === null || String(value).trim() === "";
}

function isInteger(value) {
    return Number.isInteger(Number(value));
}

app.get("/", function (req, res) {
    res.send("Сервер ТЦ «Галерея» работает!");
});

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

app.get("/shops", async function (req, res) {
    const result = await pool.query("SELECT * FROM shops ORDER BY id");
    res.json(result.rows);
});

app.post("/shops", async function (req, res) {
    const error = validateShop(req.body);
    if (error) {
        res.status(400).json({ error: error });
        return;
    }

    const { name, category, floor, opening_hours, phone, description } = req.body;

    const result = await pool.query(
        "INSERT INTO shops (name, category, floor, opening_hours, phone, description)" +
        " VALUES ($1, $2, $3, $4, $5, $6) RETURNING *",
        [name, category, floor, opening_hours, phone, description]
    );

    res.status(201).json(result.rows[0]);
});

app.put("/shops/:id", async function (req, res) {
    const id = Number(req.params.id);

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

    if (result.rows.length === 0) {
        res.status(404).json({ error: "Магазин не найден" });
        return;
    }

    res.json(result.rows[0]);
});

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

    res.status(204).send();
});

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

app.get("/promotions", async function (req, res) {
    const result = await pool.query("SELECT * FROM promotions ORDER BY id");
    res.json(result.rows);
});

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

app.listen(PORT, function () {
    console.log(`Сервер запущен на http://localhost:${PORT}`);
});
-- ЛР6, итоговое задание, вариант 03 — ТЦ «Галерея».
-- Два независимых объекта (по таблице 5 методички, тема «ТЦ»):
--   1) shops      — магазины;
--   2) promotions — акции.
-- Таблицы НЕ связаны между собой (нет внешних ключей) — базовый вариант задания.
--
-- Порядок выполнения (Windows, SQL Shell (psql) или терминал):
--   createdb -U postgres galereya
--   psql -U postgres -d galereya -f db.sql

-- Чтобы скрипт можно было запустить повторно «с нуля»
DROP TABLE IF EXISTS shops;
DROP TABLE IF EXISTS promotions;

-- ===== Объект 1: магазины =====
CREATE TABLE shops (
  id SERIAL PRIMARY KEY,                -- автоинкремент, ключ
  name VARCHAR(255) NOT NULL,           -- название магазина, обязательно
  category VARCHAR(100) NOT NULL,       -- категория (Одежда, Техника, Еда…), обязательно
  floor INTEGER NOT NULL,               -- этаж, обязательно
  opening_hours VARCHAR(50) NOT NULL,   -- часы работы, например 10:00–22:00
  phone VARCHAR(30),                    -- телефон, необязательно
  description TEXT                      -- описание, необязательно
);

-- ===== Объект 2: акции =====
CREATE TABLE promotions (
  id SERIAL PRIMARY KEY,                -- автоинкремент, ключ
  title VARCHAR(255) NOT NULL,          -- название акции, обязательно
  shop_name VARCHAR(255) NOT NULL,      -- где проходит акция (обычный текст, НЕ внешний ключ)
  discount INTEGER NOT NULL,            -- размер скидки в процентах
  min_purchase NUMERIC NOT NULL,        -- минимальная сумма покупки, ₽ (NUMERIC — точно, без ошибок округления)
  promo_code VARCHAR(50),               -- промокод, необязательно
  conditions TEXT                       -- условия акции, необязательно
);

-- Несколько стартовых записей, чтобы страницы не были пустыми
INSERT INTO shops (name, category, floor, opening_hours, phone, description) VALUES
  ('UrbanStyle', 'Одежда', 1, '10:00–22:00', '+7 (812) 100-10-01', 'Повседневная одежда и обувь для всей семьи.'),
  ('TechPoint', 'Техника', 1, '10:00–22:00', '+7 (812) 100-10-02', 'Смартфоны, ноутбуки, наушники и аксессуары.'),
  ('Кофейня «Зерно»', 'Еда', 3, '09:00–22:00', '+7 (812) 100-10-03', 'Кофе, десерты и завтраки весь день.');

INSERT INTO promotions (title, shop_name, discount, min_purchase, promo_code, conditions) VALUES
  ('Осенняя распродажа', 'UrbanStyle', 30, 3000, 'AUTUMN30', 'Скидка на верхнюю одежду при покупке от 3000 ₽.'),
  ('Неделя гаджетов', 'TechPoint', 15, 10000, 'TECH15', 'Скидка на наушники и аксессуары.'),
  ('Второй кофе в подарок', 'Кофейня «Зерно»', 50, 0, NULL, 'Каждый будний день до 12:00.');

-- Проверка
SELECT * FROM shops;
SELECT * FROM promotions;

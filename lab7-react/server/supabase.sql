-- Выполнить один раз. При конфликте имён транзакция отменяется.
begin;
set local search_path = public;
CREATE TABLE shops (
  user_id uuid references auth.users(id) on delete set null,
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
  user_id uuid references auth.users(id) on delete set null,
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

alter table public.shops enable row level security;
revoke all on public.shops from anon, authenticated;
grant select, delete on public.shops to anon;
grant select, insert, update, delete on public.shops to authenticated;
grant usage on sequence public.shops_id_seq to authenticated;
create policy read_catalog on public.shops for select to anon, authenticated using (true);
create policy insert_own on public.shops for insert to authenticated with check ((select auth.uid()) = user_id);
create policy update_own on public.shops for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy delete_own on public.shops for delete to authenticated using ((select auth.uid()) = user_id);

alter table public.promotions enable row level security;
revoke all on public.promotions from anon, authenticated;
grant select, delete on public.promotions to anon;
grant select, insert, update, delete on public.promotions to authenticated;
grant usage on sequence public.promotions_id_seq to authenticated;
create policy read_catalog on public.promotions for select to anon, authenticated using (true);
create policy insert_own on public.promotions for insert to authenticated with check ((select auth.uid()) = user_id);
create policy update_own on public.promotions for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy delete_own on public.promotions for delete to authenticated using ((select auth.uid()) = user_id);
commit;

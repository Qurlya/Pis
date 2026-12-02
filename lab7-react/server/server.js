const express = require('express')
const cors = require('cors')
const { supabase, forUser } = require('./supabaseClient')
const app = express()
app.use(cors())
app.use(express.json())

function getDb(req) {
  const match = /^Bearer (\S+)$/i.exec(req.get('Authorization') || '')
  return match ? forUser(match[1]) : supabase
}

function isEmpty(value) {
  return value === undefined || value === null || String(value).trim() === "";
}

// Проверка, что значение — целое число (из формы оно приходит строкой "2")
function isInteger(value) {
  return Number.isInteger(Number(value));
}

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

app.get('/', (req, res) => res.send('Сервер ТЦ «Галерея» работает!'))

// Оба каталога используют общие маршруты и свои правила проверки полей.
function registerCatalog(table, columns, validate) {
  const path = '/' + table
  app.get(path, async (req, res) => {
    const { data, error } = await supabase.from(table).select('*').order('id')
    if (error) return res.status(502).json({ error: error.message })
    res.json(data)
  })

  async function change(req, res) {
    const db = getDb(req)
    let query
    if (req.method === 'DELETE') {
      query = db.from(table).delete().eq('id', req.params.id)
    } else {
      const body = req.body || {}
      const message = validate(body)
      if (message) return res.status(400).json({ error: message })
      const fields = Object.fromEntries(columns.map(name => [name, body[name]]))
      query = req.method === 'POST'
        ? db.from(table).insert({ ...fields, user_id: body.user_id })
        : db.from(table).update(fields).eq('id', req.params.id)
    }
    const { data, error, status } = await query.select()
    if (error) return res.status(status >= 400 && status <= 599 ? status : 502).json({ error: error.message })
    if (!data.length) return res.status(404).json({ error: 'Запись недоступна' })
    if (req.method === 'DELETE') return res.sendStatus(204)
    res.status(req.method === 'POST' ? 201 : 200).json(data[0])
  }

  app.post(path, change)
  app.put(path + '/:id', change)
  app.delete(path + '/:id', change)
}

registerCatalog('shops', ['name', 'category', 'floor', 'opening_hours', 'phone', 'description'], validateShop)
registerCatalog('promotions', ['title', 'shop_name', 'discount', 'min_purchase', 'promo_code', 'conditions'], validatePromotion)
const port = process.env.PORT || 3000
app.listen(port, () => console.log('Сервер запущен на порту ' + port))

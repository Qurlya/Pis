const path = require('node:path')
require('dotenv').config({ path: path.join(__dirname, '.env'), quiet: true })
const { createClient } = require('@supabase/supabase-js')

const url = process.env.SUPABASE_URL
const key = process.env.SUPABASE_PUBLISHABLE_KEY
const auth = { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false }
const supabase = createClient(url, key, { auth })

// Отдельный клиент на запрос исключает смешивание токенов двух пользователей.
function forUser(token) {
  return createClient(url, key, {
    auth,
    global: { headers: { Authorization: 'Bearer ' + token } },
  })
}
module.exports = { supabase, forUser }

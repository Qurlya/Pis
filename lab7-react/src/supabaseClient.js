import { createClient } from '@supabase/supabase-js'

export const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
)

export async function writeRecord(url, method, fields) {
  const { data: { session }, error } = await supabase.auth.getSession()
  if (error || !session) throw new Error('Войдите в аккаунт и повторите действие')
  const body = method === 'POST' ? { ...fields, user_id: session.user.id } : fields
  const response = await fetch(url, {
    method,
    headers: {
      Authorization: 'Bearer ' + session.access_token,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  })
  if (!response.ok) {
    const result = await response.json()
    throw new Error(result.error || 'Не удалось сохранить изменение')
  }
  return response
}

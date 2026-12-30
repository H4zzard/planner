import type { SupabaseClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined
const key = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined

/**
 * Se as variáveis do Supabase não estiverem configuradas, o app roda aberto
 * (modo desenvolvimento / demonstração). Com elas, só entra quem comprou.
 * O SDK só é baixado quando o login está ligado (deixa o app mais leve).
 */
export const authEnabled = !!(url && key)

let client: Promise<SupabaseClient> | null = null
export function getSupabase(): Promise<SupabaseClient> {
  if (!authEnabled) throw new Error('Supabase não configurado')
  client ??= import('@supabase/supabase-js').then(({ createClient }) => createClient(url!, key!))
  return client
}

// A sincronização dos dados com a conta fica em ./sync.ts (tabela planner_data).

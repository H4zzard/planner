import type { SupabaseClient } from '@supabase/supabase-js'
import { migrate, pickData, STORE_VERSION, useStore } from '@/store'

/**
 * Sincroniza os dados do planner com a conta da cliente (tabela planner_data).
 * O navegador continua guardando uma cópia (funciona rápido e sem internet por instantes),
 * mas a fonte oficial é a conta: entra em outro aparelho e está tudo lá.
 */

const OWNER = 'florescer-owner' // de quem são os dados guardados neste navegador
const DIRTY = 'florescer-dirty' // '1' = há mudanças locais ainda não salvas na conta
const SAVE_DELAY = 1200

let current: { sb: SupabaseClient; userId: string } | null = null
let unsub: (() => void) | null = null
let timer: ReturnType<typeof setTimeout> | undefined
let applying = false
let saving: Promise<void> = Promise.resolve()

function setData(fn: () => void) {
  applying = true
  try {
    fn()
  } finally {
    applying = false
  }
}

async function save() {
  if (!current) return
  clearTimeout(timer)
  timer = undefined
  const { sb, userId } = current
  const run = async () => {
    const { error } = await sb.from('planner_data').upsert({
      user_id: userId,
      data: pickData(useStore.getState()),
      version: STORE_VERSION,
      updated_at: new Date().toISOString(),
    })
    if (error) console.warn('Não consegui salvar na conta:', error.message)
    else if (!timer) localStorage.removeItem(DIRTY) // nada novo chegou enquanto salvava
  }
  saving = saving.then(run, run)
  return saving
}

/** Salva já o que estiver pendente (ao fechar a aba, ao sair da conta). */
export async function flush() {
  if (timer) await save()
  else await saving
}

if (typeof document !== 'undefined') {
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden' && timer) void save()
  })
}

/**
 * Liga a sincronização para a cliente logada. Os dados são da CONTA (e-mail), nunca do aparelho.
 * 1. O que está no navegador só é aproveitado se foi salvo por esta mesma conta.
 *    Dados de outra pessoa, ou sem dona conhecida, são apagados do aparelho.
 * 2. Se a conta já tem dados no banco, eles entram no app
 *    (exceto se este aparelho tem mudanças desta conta ainda não enviadas: aí elas sobem).
 * 3. Se a conta ainda não tem dados, ela começa do zero.
 */
export async function startSync(sb: SupabaseClient, userId: string) {
  stopSync()
  const mine = localStorage.getItem(OWNER) === userId
  const dirty = localStorage.getItem(DIRTY) === '1'

  const { data: row, error } = await sb.from('planner_data').select('data, version').eq('user_id', userId).maybeSingle()
  if (error) throw error

  if (!mine) {
    setData(() => useStore.getState().resetAll())
    localStorage.removeItem(DIRTY)
  }
  const push = !row || (mine && dirty)
  if (!push && row) setData(() => useStore.setState(migrate(row.data, row.version)))

  localStorage.setItem(OWNER, userId)
  current = { sb, userId }
  unsub = useStore.subscribe(() => {
    if (applying) return
    localStorage.setItem(DIRTY, '1')
    clearTimeout(timer)
    timer = setTimeout(() => void save(), SAVE_DELAY)
  })
  if (push) await save()
}

export function stopSync() {
  unsub?.()
  unsub = null
  current = null
  clearTimeout(timer)
  timer = undefined
}

/** Sair da conta: salva o que faltar, desloga e apaga os dados deste aparelho. */
export async function signOutAndClear(sb: SupabaseClient) {
  await flush()
  stopSync()
  await sb.auth.signOut()
  setData(() => useStore.getState().resetAll())
  localStorage.removeItem(OWNER)
  localStorage.removeItem(DIRTY)
}

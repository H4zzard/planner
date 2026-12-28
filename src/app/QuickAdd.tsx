import { ArrowRight, Search, Sparkles } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button, Chip, toast } from '@/components/ui'
import { fmt, today } from '@/lib/dates'
import { parseQuick, type QuickKind, type QuickResult } from '@/lib/quick'
import { money, uid } from '@/lib/util'
import { useStore } from '@/store'
import type { Data } from '@/store/types'
import { Modal } from '@/components/ui'
import { useQuick } from './Layout'

const KINDS: { id: QuickKind; label: string; emoji: string }[] = [
  { id: 'tarefa', label: 'Tarefa', emoji: '✅' },
  { id: 'evento', label: 'Evento', emoji: '📅' },
  { id: 'gasto', label: 'Gasto', emoji: '💸' },
  { id: 'nota', label: 'Nota', emoji: '📝' },
  { id: 'refeicao', label: 'Refeição', emoji: '🍽️' },
  { id: 'meta', label: 'Meta', emoji: '🎯' },
  { id: 'livro', label: 'Livro', emoji: '📚' },
  { id: 'aniversario', label: 'Aniversário', emoji: '🎂' },
]

function describe(r: QuickResult, cats: Data['categories']) {
  const parts: string[] = []
  if (r.kind === 'gasto') parts.push(`${money(r.amount ?? 0)} em ${cats.find((c) => c.id === r.categoryId)?.name ?? 'Lazer'}`)
  if (r.date) parts.push(fmt(r.date, "EEE, d 'de' MMM"))
  if (r.time) parts.push(r.time)
  if (r.birthday) parts.push(`dia ${r.birthday.slice(3)}/${r.birthday.slice(0, 2)}`)
  return parts.join(' · ')
}

type Hit = { label: string; sub: string; path: string }

export function QuickAdd() {
  const { open, set } = useQuick()
  const [text, setText] = useState('')
  const [override, setOverride] = useState<QuickKind | null>(null)
  const [sel, setSel] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)
  const nav = useNavigate()
  const data = useStore()

  useEffect(() => {
    if (open) {
      setText('')
      setOverride(null)
      setTimeout(() => inputRef.current?.focus(), 80)
    }
  }, [open])

  const parsed = useMemo(() => (text.trim() ? parseQuick(text) : null), [text])
  const kind = override ?? parsed?.kind ?? 'tarefa'

  const hits = useMemo<Hit[]>(() => {
    const q = text.trim().toLowerCase()
    if (q.length < 2) return []
    const has = (s?: string) => !!s && s.toLowerCase().includes(q)
    const out: Hit[] = []
    data.tasks.filter((t) => has(t.title)).slice(0, 4).forEach((t) => out.push({ label: t.title, sub: `Tarefa${t.date ? ' · ' + fmt(t.date, 'd MMM') : ''}`, path: '/semana' }))
    data.notes.filter((n) => has(n.title) || has(n.body)).slice(0, 3).forEach((n) => out.push({ label: n.title || 'Nota', sub: 'Nota', path: '/notas' }))
    data.recipes.filter((r) => has(r.name)).slice(0, 3).forEach((r) => out.push({ label: `${r.emoji} ${r.name}`, sub: 'Receita', path: '/cardapio' }))
    data.people.filter((p) => has(p.name)).slice(0, 3).forEach((p) => out.push({ label: p.name, sub: 'Pessoa', path: '/pessoas' }))
    data.books.filter((b) => has(b.title) || has(b.author)).slice(0, 3).forEach((b) => out.push({ label: b.title, sub: `Livro · ${b.author}`, path: '/biblioteca' }))
    data.expenses.filter((e) => has(e.desc)).slice(0, 3).forEach((e) => out.push({ label: e.desc, sub: `Gasto · ${money(e.amount)}`, path: '/financas' }))
    data.goals.filter((g) => has(g.title)).slice(0, 3).forEach((g) => out.push({ label: g.title, sub: 'Meta', path: '/metas' }))
    return out
  }, [text, data])

  useEffect(() => {
    setSel(0)
  }, [text])

  const save = () => {
    if (!parsed) return
    const r = { ...parsed, title: parsed.title || text.trim() }
    const s = useStore.getState()
    const snapshot = { ...s } as Data
    let key: keyof Data = 'tasks'
    let msg = 'Anotado'
    s.update((d) => {
      switch (kind) {
        case 'tarefa':
        case 'evento':
          key = 'tasks'
          d.tasks.push({ id: uid(), title: r.title, date: r.date ?? today(), time: r.time, priority: 2, done: false, kind, order: d.tasks.length, createdAt: Date.now() })
          msg = kind === 'evento' ? 'Evento criado' : 'Tarefa criada'
          break
        case 'gasto':
          key = 'expenses'
          d.expenses.unshift({ id: uid(), amount: r.amount ?? 0, categoryId: r.categoryId ?? 'lazer', date: r.date ?? today(), desc: r.title })
          msg = `Gasto de ${money(r.amount ?? 0)} registrado`
          break
        case 'nota':
          key = 'notes'
          d.notes.unshift({ id: uid(), title: r.title.slice(0, 60), body: r.title.length > 60 ? r.title : '', tags: [], pinned: false, color: 0, updatedAt: Date.now() })
          msg = 'Nota salva'
          break
        case 'livro':
          key = 'books'
          d.books.push({ id: uid(), title: r.title, author: '', color: d.books.length % 6, pages: 250, current: 0, status: 'quero', rating: 0, quotes: [] })
          msg = 'Livro na estante'
          break
        case 'aniversario':
          key = 'people'
          d.people.push({ id: uid(), name: r.title, relation: 'amigas', birthday: r.birthday, color: d.people.length % 6, gifts: [], likes: '', notes: '', contactEvery: 14 })
          msg = 'Aniversário salvo'
          break
        case 'meta':
          key = 'goals'
          d.goals.push({ id: uid(), area: 'crescimento', title: r.title, steps: [] })
          msg = 'Meta criada em Crescimento'
          break
        case 'refeicao': {
          key = 'recipes'
          const id = uid()
          d.recipes.push({ id, name: r.title, emoji: '🍽️', minutes: 20, servings: 2, ingredients: [], steps: '', tags: [] })
          const h = new Date().getHours()
          const slot = h < 10 ? 'cafe' : h < 15 ? 'almoco' : 'jantar'
          ;(d.mealPlan[today()] ??= {})[slot] = id
          msg = 'Refeição no cardápio de hoje'
          break
        }
      }
    })
    const k = key
    toast(msg, () => useStore.getState().update((d) => void ((d as unknown as Record<string, unknown>)[k] = snapshot[k])))
    set(false)
  }

  return (
    <Modal open={open} onClose={() => set(false)} title={<span>O que você quer <em className="text-accent">anotar</em>?</span>} wide>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          save()
        }}
      >
        <div className="flex items-center gap-3 rounded-3xl bg-surface-strong px-4 ring-1 ring-line">
          <Sparkles className="size-5 shrink-0 text-accent" />
          <input
            ref={inputRef}
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => {
              if (!hits.length) return
              if (e.key === 'ArrowDown') { e.preventDefault(); setSel((s) => Math.min(hits.length, s + 1)) }
              if (e.key === 'ArrowUp') { e.preventDefault(); setSel((s) => Math.max(0, s - 1)) }
              if (e.key === 'Enter' && sel > 0) { e.preventDefault(); nav(hits[sel - 1].path); set(false) }
            }}
            placeholder="ex.: gastei 30 no ifood · reunião amanhã 15h · ideia: …"
            aria-label="Anotar ou buscar"
            className="h-14 min-w-0 flex-1 bg-transparent text-[16px] text-ink outline-none placeholder:text-muted/70"
          />
        </div>

        <div className="no-scrollbar mt-3 -mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
          {KINDS.map((k) => (
            <Chip key={k.id} active={kind === k.id && !!parsed} onClick={() => setOverride(k.id)}>
              {k.emoji} {k.label}
            </Chip>
          ))}
        </div>

        {parsed && (
          <div className="mt-4 flex items-center gap-3 rounded-3xl bg-accent-soft/60 p-4">
            <span className="text-2xl">{KINDS.find((k) => k.id === kind)?.emoji}</span>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-medium text-accent">Vai virar {KINDS.find((k) => k.id === kind)?.label.toLowerCase()}</p>
              <p className="truncate font-medium text-ink">{parsed.title || text}</p>
              <p className="text-xs text-muted">{describe({ ...parsed, kind }, data.categories)}</p>
            </div>
            <Button type="submit" icon={<ArrowRight />} className={sel === 0 ? 'ring-2 ring-accent/40' : ''}>
              Salvar
            </Button>
          </div>
        )}

        {hits.length > 0 && (
          <div className="mt-5">
            <p className="mb-2 flex items-center gap-2 text-xs font-medium text-muted">
              <Search className="size-3.5" /> Encontrei no seu planner
            </p>
            <ul className="space-y-1">
              {hits.map((h, i) => (
                <li key={i}>
                  <button
                    type="button"
                    onClick={() => {
                      nav(h.path)
                      set(false)
                    }}
                    className={`flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-left transition ${sel === i + 1 ? 'bg-surface-strong' : 'hover:bg-surface'}`}
                  >
                    <span className="min-w-0 flex-1 truncate text-sm text-ink">{h.label}</span>
                    <span className="text-xs text-muted">{h.sub}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}

        {!text && (
          <div className="mt-5 grid gap-2 text-sm text-muted sm:grid-cols-2">
            {['gastei 42,90 no mercado', 'dentista sexta 14h', 'ideia: álbum de fotos da família', 'aniversário da Bia 12/03', 'ler Tudo é rio', 'meta: correr 10 km'].map((ex) => (
              <button key={ex} type="button" onClick={() => setText(ex)} className="rounded-2xl bg-surface px-3 py-2.5 text-left transition hover:bg-surface-strong hover:text-ink">
                “{ex}”
              </button>
            ))}
          </div>
        )}
      </form>
    </Modal>
  )
}

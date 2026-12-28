import { addMonths, format } from 'date-fns'
import { motion } from 'framer-motion'
import { Camera, ChevronLeft, ChevronRight, CreditCard, Mic, PiggyBank, Plus, ReceiptText, Settings2, Trash2, Wallet, CalendarCheck, TrendingUp } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { AnimatedNumber, Button, Card, Chip, ColorPick, Field, IconButton, Modal, PageHeader, Photo, PhotoInput, Progress, toast } from '@/components/ui'
import { fmt, monthKey, today } from '@/lib/dates'
import { parseQuick } from '@/lib/quick'
import { chart, confetti, cx, money, parseMoney, pct, uid } from '@/lib/util'
import { useStore } from '@/store'
import { moneySummary, noSpendDays } from '@/store/selectors'
import type { Expense } from '@/store/types'

/** Donut em SVG com o valor restante no meio. */
function Donut({ parts, center, sub }: { parts: { value: number; color: string }[]; center: React.ReactNode; sub: string }) {
  const total = parts.reduce((s, p) => s + p.value, 0) || 1
  const R = 70
  const C = 2 * Math.PI * R
  let acc = 0
  return (
    <div className="relative grid size-48 shrink-0 place-items-center">
      <svg viewBox="0 0 180 180" className="size-full -rotate-90">
        <circle cx="90" cy="90" r={R} fill="none" stroke="currentColor" className="text-ink/[0.06]" strokeWidth="18" />
        {parts.map((p, i) => {
          const len = (p.value / total) * C
          const el = (
            <motion.circle
              key={i}
              cx="90"
              cy="90"
              r={R}
              fill="none"
              stroke={p.color}
              strokeWidth="18"
              strokeDasharray={`${Math.max(0, len - 3)} ${C}`}
              initial={{ strokeDashoffset: C }}
              animate={{ strokeDashoffset: -acc }}
              transition={{ duration: 0.9, delay: i * 0.05, ease: 'easeOut' }}
              strokeLinecap="round"
            />
          )
          acc += len
          return el
        })}
      </svg>
      <div className="absolute text-center">
        <p className="serif text-3xl leading-none">{center}</p>
        <p className="mt-1 text-xs text-muted">{sub}</p>
      </div>
    </div>
  )
}

type SpeechRec = { lang: string; interimResults: boolean; onresult: (e: { results: { 0: { transcript: string } }[] }) => void; onerror: () => void; onend: () => void; start: () => void }
const SpeechAPI = (typeof window !== 'undefined' && ((window as unknown as Record<string, unknown>).SpeechRecognition || (window as unknown as Record<string, unknown>).webkitSpeechRecognition)) as (new () => SpeechRec) | undefined

function ExpenseForm({ initial, onClose }: { initial: Expense; onClose: () => void }) {
  const s = useStore()
  const [e, setE] = useState(initial)
  const [amountText, setAmountText] = useState(initial.amount ? String(initial.amount).replace('.', ',') : '')
  const exists = s.expenses.some((x) => x.id === e.id)
  const save = () => {
    const amount = parseMoney(amountText)
    if (!amount) return
    s.update((d) => {
      const next = { ...e, amount, desc: e.desc.trim() || s.categories.find((c) => c.id === e.categoryId)?.name || 'Gasto' }
      const i = d.expenses.findIndex((x) => x.id === e.id)
      if (i >= 0) d.expenses[i] = next
      else d.expenses.unshift(next)
    })
    toast(exists ? 'Gasto atualizado' : `${money(parseMoney(amountText))} registrado`)
    onClose()
  }
  return (
    <Modal open onClose={onClose} title={exists ? 'Editar gasto' : 'Novo gasto'} footer={
      <>
        {exists && <Button variant="danger" className="mr-auto" icon={<Trash2 />} onClick={() => { s.update((d) => void (d.expenses = d.expenses.filter((x) => x.id !== e.id))); onClose() }}>Excluir</Button>}
        <Button onClick={save}>Salvar</Button>
      </>
    }>
      <form onSubmit={(ev) => { ev.preventDefault(); save() }} className="space-y-4">
        <label className="block text-center">
          <span className="text-xs text-muted">Valor</span>
          <div className="serif flex items-baseline justify-center gap-2 text-5xl">
            <span className="text-2xl text-muted">R$</span>
            <input autoFocus inputMode="decimal" value={amountText} onChange={(ev) => setAmountText(ev.target.value.replace(/[^\d,.]/g, ''))} placeholder="0,00" className="w-48 bg-transparent text-center outline-none" aria-label="Valor" />
          </div>
        </label>
        <div className="flex flex-wrap justify-center gap-2">
          {s.categories.map((c) => <Chip key={c.id} active={e.categoryId === c.id} color={c.color} onClick={() => setE({ ...e, categoryId: c.id })}>{c.emoji} {c.name}</Chip>)}
        </div>
        <Field label="Descrição" value={e.desc} onChange={(ev) => setE({ ...e, desc: ev.target.value })} placeholder="ex.: Compras da semana" />
        <Field label="Data" type="date" value={e.date} onChange={(ev) => setE({ ...e, date: ev.target.value })} />
        <div className="flex items-center gap-3">
          {e.photo && <Photo src={e.photo} className="size-16 rounded-xl" />}
          <PhotoInput onPick={(photo) => setE({ ...e, photo })} className="glass-strong flex h-11 items-center gap-2 rounded-full px-4 text-sm">
            <Camera className="size-4" /> {e.photo ? 'Trocar foto do recibo' : 'Anexar foto do recibo'}
          </PhotoInput>
        </div>
      </form>
    </Modal>
  )
}

export default function Money() {
  const s = useStore()
  const { update } = s
  const [month, setMonth] = useState(monthKey())
  const [filter, setFilter] = useState<string | null>(null)
  const [form, setForm] = useState<Expense | null>(null)
  const [editCats, setEditCats] = useState(false)
  const [listening, setListening] = useState(false)
  const [budgetDraft, setBudgetDraft] = useState(s.budgetTotal)
  useEffect(() => {
    setBudgetDraft(s.budgetTotal)
  }, [s.budgetTotal])
  const sum = moneySummary(s, month)
  const nsd = noSpendDays(s, month)
  const tripFund = s.funds[0]
  const now = new Date()
  const payday = new Date(now.getFullYear(), now.getMonth() + (now.getDate() > s.profile.payday ? 1 : 0), s.profile.payday)
  const daysToPay = Math.ceil((payday.getTime() - new Date(now.toDateString()).getTime()) / 864e5)
  const expenses = useMemo(() => s.expenses.filter((e) => e.date.startsWith(month) && (!filter || e.categoryId === filter)).sort((a, b) => b.date.localeCompare(a.date)), [s.expenses, month, filter])
  const newExpense = (p?: Partial<Expense>): Expense => ({ id: uid(), amount: 0, categoryId: filter ?? s.categories[0]?.id ?? 'casa', date: month === monthKey() ? today() : `${month}-01`, desc: '', ...p })

  const listen = () => {
    if (!SpeechAPI) return
    const rec = new SpeechAPI()
    rec.lang = 'pt-BR'
    rec.interimResults = false
    rec.onresult = (e) => {
      const text = e.results[0][0].transcript
      const r = parseQuick(/\d/.test(text) && !/gast|pagu|compr/i.test(text) ? `gastei ${text}` : text)
      setForm(newExpense({ amount: r.amount ?? 0, categoryId: r.categoryId ?? 'lazer', desc: r.title }))
      toast(`Entendi: “${text}”`)
    }
    rec.onerror = () => toast('Não consegui ouvir. Tente de novo 🎙️')
    rec.onend = () => setListening(false)
    setListening(true)
    rec.start()
  }

  const setBudget = (total: number) => {
    // redistribui os limites proporcionalmente
    update((d) => {
      const old = d.categories.reduce((a, c) => a + c.limit, 0) || 1
      d.categories.forEach((c) => (c.limit = Math.round((c.limit / old) * total)))
      d.budgetTotal = total
    })
  }

  const [y, m] = month.split('-').map(Number)
  const shift = (n: number) => setMonth(format(addMonths(new Date(y, m - 1, 1), n), 'yyyy-MM'))

  return (
    <div>
      <PageHeader
        before="Finanças,"
        italic="leves"
        subtitle={<span className="first-letter:uppercase">{fmt(`${month}-01`, "MMMM 'de' yyyy")} · cada real tem uma função, e um pouquinho de alegria.</span>}
        right={
          <div className="flex items-center">
            <IconButton label="Mês anterior" onClick={() => shift(-1)}><ChevronLeft /></IconButton>
            <IconButton label="Próximo mês" onClick={() => shift(1)}><ChevronRight /></IconButton>
          </div>
        }
      />

      {/* KPIs */}
      <div className="glass mb-5 grid grid-cols-2 gap-2 rounded-[26px] p-2 md:grid-cols-4">
        {[
          { v: <><AnimatedNumber value={sum.left} format={(n) => money(n, false).replace('R$', '').trim()} /> <span className="text-base text-muted">R$</span></>, l: 'sobram este mês', dot: sum.left >= 0 },
          { v: <>{nsd.free} <span className="text-base text-muted">de {nsd.total}</span></>, l: 'dias sem gastar' },
          { v: <>{tripFund ? pct(tripFund.saved, tripFund.goal) : 0}<span className="text-base text-muted">%</span></>, l: tripFund ? `da ${tripFund.name.toLowerCase()}` : 'crie uma caixinha' },
          { v: <>{s.profile.payday} <span className="text-base text-muted">{fmt(payday, 'MMM')}</span></>, l: daysToPay === 0 ? 'pagamento hoje! 🎉' : `pagamento em ${daysToPay} dias` },
        ].map((k, i) => (
          <div key={i} className="rounded-[20px] bg-surface-strong/60 p-4">
            <p className={cx('serif text-3xl', i === 0 && sum.left < 0 && 'text-red-600')}>{k.v}</p>
            <p className="mt-1 flex items-center gap-1.5 text-xs text-muted">{i === 0 && <span className="size-1.5 rounded-full bg-accent" />}{k.l}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-5 xl:grid-cols-2">
        <Card icon={<Wallet />} before="Para onde" italic="vai" subtitle={`Ao vivo · plano de ${money(s.budgetTotal, false)}`} action={<IconButton label="Editar categorias" onClick={() => setEditCats(true)}><Settings2 /></IconButton>}>
          <div className="flex flex-col items-center gap-6 sm:flex-row">
            <Donut parts={s.categories.map((c) => ({ value: sum.byCat[c.id] ?? 0, color: chart(c.color) }))} center={money(Math.max(0, sum.left), false)} sub={sum.left >= 0 ? 'restante' : 'acima do plano'} />
            <div className="w-full flex-1 space-y-3">
              {s.categories.map((c) => {
                const spent = sum.byCat[c.id] ?? 0
                const over = spent > c.limit
                return (
                  <button key={c.id} onClick={() => setFilter(filter === c.id ? null : c.id)} className="block w-full text-left">
                    <div className="mb-1 flex justify-between text-sm">
                      <span className="flex items-center gap-2 font-medium"><span className="size-2 rounded-full" style={{ background: chart(c.color) }} />{c.name}</span>
                      <span className={cx('text-xs', over ? 'font-semibold text-red-600' : 'text-muted')}>{money(spent, false)} / {money(c.limit, false)}</span>
                    </div>
                    <Progress value={pct(spent, c.limit)} color={over ? 'oklch(0.62 0.17 25)' : chart(c.color)} height={5} />
                  </button>
                )
              })}
            </div>
          </div>
          <div className="mt-6 flex items-center gap-4">
            <span className="text-xs text-muted">Orçamento</span>
            <input type="range" min={500} max={20000} step={50} value={budgetDraft} onChange={(e) => setBudgetDraft(Number(e.target.value))} onPointerUp={() => setBudget(budgetDraft)} onKeyUp={() => setBudget(budgetDraft)} className="flex-1 accent-[var(--accent)]" aria-label="Orçamento total do mês" />
            <span className="serif w-24 text-right text-lg">{money(budgetDraft, false)}</span>
          </div>
        </Card>

        <Card icon={<ReceiptText />} before="Pequenos" italic="recibos" subtitle={`${expenses.length} gastos${filter ? ' nesta categoria' : ''}`} action={<Button size="sm" icon={<Plus />} onClick={() => setForm(newExpense())}>Gasto</Button>}>
          <div className="mb-3 grid grid-cols-2 gap-2">
            <PhotoInput onPick={(photo) => setForm(newExpense({ photo }))} className="glass-strong flex h-16 flex-col items-center justify-center gap-1 rounded-2xl text-xs font-medium">
              <Camera className="size-4" /> Fotografar recibo
            </PhotoInput>
            {SpeechAPI ? (
              <button onClick={listen} className={cx('glass-strong flex h-16 flex-col items-center justify-center gap-1 rounded-2xl text-xs font-medium', listening && 'animate-pulse ring-2 ring-accent')}>
                <Mic className="size-4" /> {listening ? 'Ouvindo…' : 'Falar em voz alta'}
              </button>
            ) : (
              <button onClick={() => setForm(newExpense())} className="glass-strong flex h-16 flex-col items-center justify-center gap-1 rounded-2xl text-xs font-medium">
                <Plus className="size-4" /> Digitar gasto
              </button>
            )}
          </div>
          <div className="no-scrollbar mb-2 flex gap-2 overflow-x-auto">
            <Chip active={!filter} onClick={() => setFilter(null)}>Todos</Chip>
            {s.categories.map((c) => <Chip key={c.id} color={c.color} active={filter === c.id} onClick={() => setFilter(filter === c.id ? null : c.id)}>{c.name}</Chip>)}
          </div>
          <div className="max-h-[420px] overflow-y-auto">
            {expenses.length === 0 && <p className="py-6 text-center text-sm text-muted">Nenhum gasto por aqui 🌿</p>}
            {expenses.map((e) => {
              const c = s.categories.find((x) => x.id === e.categoryId)
              return (
                <button key={e.id} onClick={() => setForm(e)} className="flex w-full items-center gap-3 border-b border-ink/[0.06] py-3 text-left last:border-0">
                  <span className="glass-strong grid size-10 shrink-0 place-items-center rounded-full">{c?.emoji ?? '💸'}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-medium">{e.desc}</span>
                    <span className="flex items-center gap-1.5 text-xs text-muted"><span className="size-1.5 rounded-full" style={{ background: chart(c?.color ?? 0) }} />{c?.name} · {fmt(e.date, 'EEE d')}{e.photo && ' · 📎'}</span>
                  </span>
                  <span className="serif text-lg">{money(e.amount)}</span>
                </button>
              )
            })}
          </div>
        </Card>

        <Card icon={<TrendingUp />} before="Entradas do" italic="mês" subtitle={`Total ${money(sum.income)} · saldo ${money(sum.income - sum.spent)}`}>
          {s.incomes.filter((i) => i.date.startsWith(month)).map((i) => (
            <div key={i.id} className="group flex items-center gap-3 border-b border-ink/[0.06] py-2.5 last:border-0">
              <span className="flex-1">{i.desc} <span className="text-xs text-muted">· {fmt(i.date, 'd MMM')}</span></span>
              <span className="serif text-lg text-[var(--chart-5)]">+ {money(i.amount)}</span>
              <button aria-label="Excluir" className="opacity-0 group-hover:opacity-100" onClick={() => update((d) => void (d.incomes = d.incomes.filter((x) => x.id !== i.id)))}><Trash2 className="size-3.5 text-muted" /></button>
            </div>
          ))}
          <form className="mt-3 grid grid-cols-[1fr_110px_auto] gap-2" onSubmit={(e) => {
            e.preventDefault()
            const f = e.currentTarget
            const desc = (f.elements.namedItem('desc') as HTMLInputElement).value.trim()
            const amount = parseMoney((f.elements.namedItem('amount') as HTMLInputElement).value)
            if (!amount) return
            update((d) => void d.incomes.push({ id: uid(), amount, desc: desc || 'Entrada', date: month === monthKey() ? today() : `${month}-01` }))
            f.reset()
          }}>
            <input name="desc" placeholder="Salário, freela…" className="h-11 min-w-0 rounded-full bg-surface-strong px-4 text-sm ring-1 ring-line" aria-label="Descrição" />
            <input name="amount" inputMode="decimal" placeholder="R$" className="h-11 rounded-full bg-surface-strong px-3 text-sm ring-1 ring-line" aria-label="Valor" />
            <IconButton label="Adicionar entrada" type="submit" className="bg-accent-soft text-accent"><Plus /></IconButton>
          </form>
        </Card>

        <Card icon={<CalendarCheck />} before="Dias sem" italic="gastar" subtitle="Poupança não conta como gasto 😉">
          <div className="grid grid-cols-7 gap-1.5">
            {Array.from({ length: (new Date(y, m - 1, 1).getDay() + 6) % 7 }, (_, i) => <span key={'e' + i} />)}
            {nsd.list.map((d) => (
              <span key={d.date} title={fmt(d.date, "d 'de' MMM")} className={cx('grid aspect-square place-items-center rounded-xl text-xs', d.free ? 'bg-accent text-accent-contrast' : 'bg-ink/[0.06] text-muted')}>
                {Number(d.date.slice(8))}
              </span>
            ))}
          </div>
        </Card>

        <Card icon={<CreditCard />} before="Cartão" italic="quitado" subtitle="Cada pagamento é uma vitória">
          {s.debts.length === 0 && <p className="text-sm text-muted">Nenhuma dívida cadastrada 🎉</p>}
          {s.debts.map((d) => {
            const p = pct(d.paid, d.total)
            return (
              <div key={d.id} className="group mb-4 last:mb-0">
                <div className="mb-1.5 flex items-baseline justify-between">
                  <span className="font-medium">{d.name}</span>
                  <span className="text-xs text-muted">{money(d.paid, false)} de {money(d.total, false)} · <b className="text-ink">{p}%</b></span>
                </div>
                <Progress value={p} height={10} />
                <div className="mt-2 flex gap-2">
                  {p < 100 ? (
                    <Button size="sm" variant="secondary" onClick={() => {
                      const v = parseMoney(prompt('Quanto você pagou?', '200') ?? '')
                      if (!v) return
                      update((x) => { const y = x.debts.find((z) => z.id === d.id)!; y.paid = Math.min(y.total, y.paid + v) })
                      if (d.paid + v >= d.total) { confetti(); toast('Quitado! Que orgulho 🎉') }
                    }}>Registrar pagamento</Button>
                  ) : <span className="text-sm font-medium text-accent">Quitado! 🎉</span>}
                  <Button size="sm" variant="ghost" className="opacity-0 group-hover:opacity-100" onClick={() => update((x) => void (x.debts = x.debts.filter((z) => z.id !== d.id)))}>Excluir</Button>
                </div>
              </div>
            )
          })}
          <form className="mt-4 grid grid-cols-[1fr_120px_auto] gap-2" onSubmit={(e) => {
            e.preventDefault()
            const f = e.currentTarget
            const name = (f.elements.namedItem('name') as HTMLInputElement).value.trim()
            const total = parseMoney((f.elements.namedItem('total') as HTMLInputElement).value)
            if (!name || !total) return
            update((d) => void d.debts.push({ id: uid(), name, total, paid: 0 }))
            f.reset()
          }}>
            <input name="name" placeholder="Cartão / dívida" className="h-11 min-w-0 rounded-full bg-surface-strong px-4 text-sm ring-1 ring-line" aria-label="Nome" />
            <input name="total" inputMode="decimal" placeholder="Total R$" className="h-11 rounded-full bg-surface-strong px-3 text-sm ring-1 ring-line" aria-label="Total" />
            <IconButton label="Adicionar" type="submit" className="bg-accent-soft text-accent"><Plus /></IconButton>
          </form>
        </Card>

        <Card icon={<PiggyBank />} before="Minhas" italic="caixinhas" subtitle="Dinheiro com nome guarda melhor" className="xl:col-span-2">
          <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            {s.funds.map((f) => {
              const p = pct(f.saved, f.goal)
              return (
                <div key={f.id} className="group rounded-3xl bg-surface-strong/70 p-4">
                  <div className="flex items-center gap-3">
                    <span className="text-3xl">{f.emoji}</span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-medium">{f.name}</p>
                      <p className="text-xs text-muted">{money(f.saved, false)} de {money(f.goal, false)}</p>
                    </div>
                    <span className="serif text-2xl">{p}%</span>
                  </div>
                  <Progress value={p} className="my-3" />
                  <div className="flex gap-2">
                    {[50, 100].map((v) => (
                      <Button key={v} size="sm" variant="secondary" onClick={() => {
                        update((x) => void (x.funds.find((z) => z.id === f.id)!.saved += v))
                        if (f.saved + v >= f.goal && f.saved < f.goal) confetti()
                      }}>+ {money(v, false)}</Button>
                    ))}
                    <Button size="sm" variant="ghost" onClick={() => {
                      const v = parseMoney(prompt('Quanto guardar?', '') ?? '')
                      if (v) update((x) => void (x.funds.find((z) => z.id === f.id)!.saved += v))
                    }}>Outro</Button>
                    <IconButton label="Excluir caixinha" className="ml-auto size-9 opacity-0 group-hover:opacity-100" onClick={() => update((x) => void (x.funds = x.funds.filter((z) => z.id !== f.id)))}><Trash2 /></IconButton>
                  </div>
                </div>
              )
            })}
            <form className="flex flex-col gap-2 rounded-3xl border border-dashed border-ink/15 p-4" onSubmit={(e) => {
              e.preventDefault()
              const f = e.currentTarget
              const name = (f.elements.namedItem('name') as HTMLInputElement).value.trim()
              const goal = parseMoney((f.elements.namedItem('goal') as HTMLInputElement).value)
              if (!name || !goal) return
              update((d) => void d.funds.push({ id: uid(), name, goal, saved: 0, emoji: '🐷' }))
              f.reset()
            }}>
              <p className="text-sm font-medium">Nova caixinha</p>
              <input name="name" placeholder="ex.: Notebook novo" className="h-10 rounded-full bg-surface-strong px-4 text-sm ring-1 ring-line" aria-label="Nome da caixinha" />
              <div className="flex gap-2">
                <input name="goal" inputMode="decimal" placeholder="Meta R$" className="h-10 min-w-0 flex-1 rounded-full bg-surface-strong px-4 text-sm ring-1 ring-line" aria-label="Meta" />
                <Button type="submit" size="sm">Criar</Button>
              </div>
            </form>
          </div>
        </Card>
      </div>

      {form && <ExpenseForm initial={form} onClose={() => setForm(null)} />}

      <Modal open={editCats} onClose={() => setEditCats(false)} title="Categorias" wide>
        <div className="space-y-3">
          {s.categories.map((c) => (
            <div key={c.id} className="grid grid-cols-[60px_1fr_110px_auto] items-center gap-2">
              <input value={c.emoji} onChange={(e) => update((d) => void (d.categories.find((x) => x.id === c.id)!.emoji = e.target.value))} className="h-10 rounded-xl bg-surface-strong text-center" aria-label="Emoji" />
              <input value={c.name} onChange={(e) => update((d) => void (d.categories.find((x) => x.id === c.id)!.name = e.target.value))} className="h-10 rounded-xl bg-surface-strong px-3" aria-label="Nome" />
              <input type="number" value={c.limit} onChange={(e) => update((d) => { d.categories.find((x) => x.id === c.id)!.limit = Number(e.target.value); d.budgetTotal = d.categories.reduce((a, x) => a + x.limit, 0) })} className="h-10 rounded-xl bg-surface-strong px-3" aria-label="Limite" />
              <IconButton label="Excluir categoria" onClick={() => {
                if (s.expenses.some((e) => e.categoryId === c.id) && !confirm('Há gastos nesta categoria. Excluir mesmo assim?')) return
                update((d) => { d.categories = d.categories.filter((x) => x.id !== c.id); d.budgetTotal = d.categories.reduce((a, x) => a + x.limit, 0) })
              }}><Trash2 /></IconButton>
              <div className="col-span-4 -mt-1 mb-1 pl-1"><ColorPick value={c.color} onChange={(color) => update((d) => void (d.categories.find((x) => x.id === c.id)!.color = color))} /></div>
            </div>
          ))}
          <Button variant="secondary" icon={<Plus />} onClick={() => update((d) => void d.categories.push({ id: uid(), name: 'Nova', emoji: '✨', color: d.categories.length % 6, limit: 100 }))}>Categoria</Button>
          <p className="text-xs text-muted">O orçamento total é a soma dos limites. Dia do pagamento: em Perfil.</p>
        </div>
      </Modal>
    </div>
  )
}


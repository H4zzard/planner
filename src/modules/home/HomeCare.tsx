import { addMonths, format, parseISO } from 'date-fns'
import { Sparkles, Wrench, Receipt, Plus, Trash2, Home } from 'lucide-react'
import { useState } from 'react'
import { Button, Card, Check, Field, IconButton, Modal, PageHeader, Progress, Select } from '@/components/ui'
import { daysUntil, fmt, monthKey, today } from '@/lib/dates'
import { cx, money, uid } from '@/lib/util'
import { useStore } from '@/store'
import { homeTaskStatus } from '@/store/selectors'
import type { HomeTask } from '@/store/types'

const FREQS = [
  { value: 1, label: 'Diária' },
  { value: 3, label: 'A cada 3 dias' },
  { value: 7, label: 'Semanal' },
  { value: 15, label: 'Quinzenal' },
  { value: 30, label: 'Mensal' },
]
const ROOM_EMOJI: Record<string, string> = { Cozinha: '🍳', Banheiro: '🛁', Quarto: '🛏️', Sala: '🛋️', 'Área de serviço': '🧺', Varanda: '🪴', Escritório: '💻' }

export default function HomeCare() {
  const s = useStore()
  const { update } = s
  const [form, setForm] = useState<HomeTask | null>(null)
  const t = today()
  const month = monthKey()
  const rooms = [...new Set(s.homeTasks.map((h) => h.room))]
  const due = s.homeTasks.map((h) => ({ h, st: homeTaskStatus(h) })).filter((x) => x.st.due <= 0).sort((a, b) => a.st.due - b.st.due)
  const done = (id: string) => update((d) => void (d.homeTasks.find((x) => x.id === id)!.lastDone = t))

  return (
    <div>
      <PageHeader before="Casa" italic="em dia" subtitle="O app lembra o que precisa de carinho, você só marca" right={<Button icon={<Plus />} onClick={() => setForm({ id: uid(), room: rooms[0] ?? 'Cozinha', title: '', freqDays: 7 })}>Tarefa</Button>} />

      <div className="grid gap-5 lg:grid-cols-[1fr_1.2fr]">
        <Card icon={<Sparkles />} before="Hoje em" italic="casa" subtitle={due.length ? `${due.length} coisinhas para hoje` : 'Tudo em dia ✨'}>
          {due.length === 0 && <p className="py-4 text-center text-4xl">🏡✨</p>}
          {due.map(({ h, st }) => (
            <div key={h.id} className="flex items-center gap-3 border-b border-ink/[0.06] py-2.5 last:border-0">
              <span className="text-xl">{ROOM_EMOJI[h.room] ?? '🏠'}</span>
              <div className="min-w-0 flex-1">
                <p className="text-[15px]">{h.title}</p>
                <p className={cx('text-xs', st.due < 0 ? 'text-accent' : 'text-muted')}>{h.room} · {st.due < 0 ? `atrasada ${-st.due} ${-st.due === 1 ? 'dia' : 'dias'}` : 'hoje'}</p>
              </div>
              <Check checked={false} label={`Fiz: ${h.title}`} onChange={() => done(h.id)} />
            </div>
          ))}
        </Card>

        <Card icon={<Home />} before="Por" italic="cômodo" subtitle="A barra esvazia conforme as tarefas atrasam">
          <div className="space-y-5">
            {rooms.map((room) => {
              const list = s.homeTasks.filter((h) => h.room === room)
              const ok = list.filter((h) => homeTaskStatus(h).due >= 0).length
              const p = Math.round((ok / list.length) * 100)
              return (
                <div key={room}>
                  <div className="mb-1.5 flex items-center justify-between text-sm">
                    <span className="font-medium">{ROOM_EMOJI[room] ?? '🏠'} {room}</span>
                    <span className="text-xs text-muted">{p}% em dia</span>
                  </div>
                  <Progress value={p} color={p === 100 ? 'var(--chart-5)' : 'var(--accent)'} />
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {list.map((h) => {
                      const st = homeTaskStatus(h)
                      return (
                        <button key={h.id} onClick={() => setForm(h)} className={cx('rounded-full px-3 py-1 text-xs', st.overdue ? 'bg-accent-soft text-accent' : 'bg-surface-strong text-muted')}>
                          {h.title} · {st.due <= 0 ? 'hoje' : `em ${st.due}d`}
                        </button>
                      )
                    })}
                  </div>
                </div>
              )
            })}
          </div>
        </Card>

        <Card icon={<Wrench />} before="Manutenções" italic="da casa" subtitle="Filtro, ar-condicionado, dedetização…">
          {[...s.maintenance].sort((a, b) => a.next.localeCompare(b.next)).map((m) => {
            const d = daysUntil(m.next)
            return (
              <div key={m.id} className="group flex items-center gap-3 border-b border-ink/[0.06] py-2.5 last:border-0">
                <div className="min-w-0 flex-1">
                  <p className="text-[15px]">{m.title}</p>
                  <p className={cx('text-xs', d < 0 ? 'text-accent' : 'text-muted')}>{d < 0 ? `venceu há ${-d} dias` : `${fmt(m.next, "d 'de' MMM")} · a cada ${m.everyMonths} meses`}</p>
                </div>
                <button aria-label="Excluir" className="opacity-0 group-hover:opacity-100" onClick={() => update((x) => void (x.maintenance = x.maintenance.filter((y) => y.id !== m.id)))}><Trash2 className="size-3.5 text-muted" /></button>
                <Button size="sm" variant="secondary" onClick={() => update((x) => void (x.maintenance.find((y) => y.id === m.id)!.next = format(addMonths(new Date(), m.everyMonths), 'yyyy-MM-dd')))}>Feito</Button>
              </div>
            )
          })}
          <form className="mt-3 grid grid-cols-[1fr_110px_auto] gap-2" onSubmit={(e) => {
            e.preventDefault()
            const f = e.currentTarget
            const title = (f.elements.namedItem('title') as HTMLInputElement).value.trim()
            const months = Number((f.elements.namedItem('m') as HTMLSelectElement).value)
            if (!title) return
            update((d) => void d.maintenance.push({ id: uid(), title, everyMonths: months, next: format(addMonths(new Date(), months), 'yyyy-MM-dd') }))
            f.reset()
          }}>
            <input name="title" placeholder="Nova manutenção" className="h-11 rounded-full bg-surface-strong px-4 text-sm ring-1 ring-line" aria-label="Manutenção" />
            <select name="m" className="h-11 rounded-full bg-surface-strong px-3 text-sm ring-1 ring-line" aria-label="Frequência">
              {[1, 3, 6, 12].map((n) => <option key={n} value={n}>{n} {n === 1 ? 'mês' : 'meses'}</option>)}
            </select>
            <IconButton label="Adicionar" type="submit" className="bg-accent-soft text-accent"><Plus /></IconButton>
          </form>
        </Card>

        <Card icon={<Receipt />} before="Contas da" italic="casa" subtitle={`Vencimentos de ${fmt(new Date(), 'MMMM')}`}>
          {[...s.bills].sort((a, b) => a.dueDay - b.dueDay).map((b) => {
            const paid = b.paid.includes(month)
            const left = b.dueDay - new Date().getDate()
            return (
              <div key={b.id} className="group flex items-center gap-3 border-b border-ink/[0.06] py-2.5 last:border-0">
                <div className="min-w-0 flex-1">
                  <p className={cx('text-[15px]', paid && 'text-muted line-through')}>{b.title} · {money(b.amount)}</p>
                  <p className={cx('text-xs', !paid && left < 0 ? 'font-semibold text-red-600' : !paid && left <= 3 ? 'text-accent' : 'text-muted')}>
                    dia {b.dueDay}{!paid && (left < 0 ? ' · atrasada' : left === 0 ? ' · vence hoje' : left <= 3 ? ` · em ${left} dias` : '')}
                  </p>
                </div>
                <button aria-label="Excluir" className="opacity-0 group-hover:opacity-100" onClick={() => update((x) => void (x.bills = x.bills.filter((y) => y.id !== b.id)))}><Trash2 className="size-3.5 text-muted" /></button>
                <Check checked={paid} label={`Paguei ${b.title}`} onChange={(v) => update((x) => { const y = x.bills.find((z) => z.id === b.id)!; y.paid = v ? [...y.paid, month] : y.paid.filter((m) => m !== month) })} />
              </div>
            )
          })}
          <form className="mt-3 grid grid-cols-[1fr_100px_80px_auto] gap-2" onSubmit={(e) => {
            e.preventDefault()
            const f = e.currentTarget
            const g = (n: string) => (f.elements.namedItem(n) as HTMLInputElement).value
            if (!g('title').trim()) return
            update((d) => void d.bills.push({ id: uid(), title: g('title').trim(), amount: Number(g('amount')) || 0, dueDay: Number(g('day')) || 10, paid: [] }))
            f.reset()
          }}>
            <input name="title" placeholder="Conta" className="h-11 min-w-0 rounded-full bg-surface-strong px-4 text-sm ring-1 ring-line" aria-label="Conta" />
            <input name="amount" type="number" step="0.01" placeholder="R$" className="h-11 rounded-full bg-surface-strong px-3 text-sm ring-1 ring-line" aria-label="Valor" />
            <input name="day" type="number" min={1} max={31} placeholder="Dia" className="h-11 rounded-full bg-surface-strong px-3 text-sm ring-1 ring-line" aria-label="Dia do vencimento" />
            <IconButton label="Adicionar" type="submit" className="bg-accent-soft text-accent"><Plus /></IconButton>
          </form>
        </Card>
      </div>

      {form && (
        <Modal open onClose={() => setForm(null)} title={s.homeTasks.some((h) => h.id === form.id) ? 'Tarefa da casa' : 'Nova tarefa da casa'} footer={
          <>
            {s.homeTasks.some((h) => h.id === form.id) && <Button variant="danger" className="mr-auto" onClick={() => { update((d) => void (d.homeTasks = d.homeTasks.filter((h) => h.id !== form.id))); setForm(null) }}>Excluir</Button>}
            <Button onClick={() => { if (!form.title.trim()) return; update((d) => { const i = d.homeTasks.findIndex((h) => h.id === form.id); if (i >= 0) d.homeTasks[i] = form; else d.homeTasks.push(form) }); setForm(null) }}>Salvar</Button>
          </>
        }>
          <div className="space-y-4">
            <Field label="Tarefa" autoFocus value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="ex.: Limpar o forno" />
            <Field label="Cômodo" list="rooms" value={form.room} onChange={(e) => setForm({ ...form, room: e.target.value })} />
            <datalist id="rooms">{Object.keys(ROOM_EMOJI).map((r) => <option key={r} value={r} />)}</datalist>
            <Select label="Frequência" value={form.freqDays} onChange={(e) => setForm({ ...form, freqDays: Number(e.target.value) })} options={FREQS} />
            <Field label="Última vez que fiz" type="date" value={form.lastDone ?? ''} onChange={(e) => setForm({ ...form, lastDone: e.target.value || undefined })} />
            {form.lastDone && <p className="text-xs text-muted">Próxima: {fmt(format(new Date(parseISO(form.lastDone).getTime() + form.freqDays * 864e5), 'yyyy-MM-dd'), "EEEE, d 'de' MMM")}</p>}
          </div>
        </Modal>
      )}
    </div>
  )
}

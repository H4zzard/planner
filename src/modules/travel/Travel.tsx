import { motion } from 'framer-motion'
import { Backpack, FileCheck2, Map, Pencil, Plane, Plus, Trash2, Wallet } from 'lucide-react'
import { useState } from 'react'
import { Button, Card, CheckRow, Chip, Empty, Field, IconButton, InlineAdd, Modal, PageHeader, Photo, PhotoInput, Progress, Select, toast } from '@/components/ui'
import { ART_KEYS } from '@/data/art'
import { daysUntil, fmt, today } from '@/lib/dates'
import { cx, money, parseMoney, pct, uid } from '@/lib/util'
import { useStore } from '@/store'
import type { Trip } from '@/store/types'

const TEMPLATES: Record<string, string[]> = {
  '🏖️ Praia': ['Biquíni', 'Protetor solar', 'Chapéu', 'Saída de praia', 'Chinelo', 'Óculos de sol', 'Pós-sol'],
  '❄️ Frio': ['Casaco pesado', 'Segunda pele', 'Cachecol', 'Luvas', 'Bota', 'Hidratante labial'],
  '🧸 Criança': ['Fraldas / lenços', 'Remédios infantis', 'Brinquedo favorito', 'Lanchinhos', 'Roupa extra na bolsa', 'Carregador do tablet'],
  '💼 Trabalho': ['Notebook + carregador', 'Roupa social', 'Crachá', 'Cartões de visita', 'Adaptador de tomada'],
  '🧴 Essenciais': ['Documento com foto', 'Carregador de celular', 'Escova e pasta', 'Remédios de uso contínuo', 'Fone de ouvido', 'Pijama'],
}

function TripForm({ initial, onClose }: { initial?: Trip; onClose: () => void }) {
  const s = useStore()
  const [t, setT] = useState<Trip>(initial ?? { id: uid(), destination: '', code: '', origin: 'CASA', image: 'art:praia', date: today(), time: '08:00', nights: 4, pack: [], budget: [{ id: uid(), title: 'Passagens', planned: 0, spent: 0 }, { id: uid(), title: 'Hospedagem', planned: 0, spent: 0 }, { id: uid(), title: 'Comida', planned: 0, spent: 0 }, { id: uid(), title: 'Passeios', planned: 0, spent: 0 }], itinerary: [], docs: [] })
  const save = () => {
    if (!t.destination.trim()) return
    const trip = { ...t, code: (t.code || t.destination.slice(0, 3)).toUpperCase() }
    s.update((d) => { const i = d.trips.findIndex((x) => x.id === t.id); if (i >= 0) d.trips[i] = trip; else d.trips.push(trip) })
    onClose()
  }
  return (
    <Modal open onClose={onClose} title={initial ? 'Editar viagem' : 'Nova viagem'} wide footer={<Button onClick={save}>Salvar</Button>}>
      <div className="space-y-4">
        <div className="grid grid-cols-[1fr_100px] gap-3">
          <Field label="Destino" autoFocus value={t.destination} onChange={(e) => setT({ ...t, destination: e.target.value })} placeholder="ex.: Gramado" />
          <Field label="Código" maxLength={3} value={t.code} onChange={(e) => setT({ ...t, code: e.target.value.toUpperCase() })} placeholder="GRA" />
        </div>
        <div className="grid grid-cols-3 gap-3">
          <Field label="Data" type="date" value={t.date} onChange={(e) => setT({ ...t, date: e.target.value })} />
          <Field label="Sai às" type="time" value={t.time} onChange={(e) => setT({ ...t, time: e.target.value })} />
          <Field label="Noites" type="number" min={1} value={t.nights} onChange={(e) => setT({ ...t, nights: Number(e.target.value) })} />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Saindo de" value={t.origin} onChange={(e) => setT({ ...t, origin: e.target.value.toUpperCase() })} />
          <Select label="Caixinha ligada (Finanças)" value={t.fundId ?? ''} onChange={(e) => setT({ ...t, fundId: e.target.value || undefined })} options={[{ value: '', label: 'Nenhuma' }, ...s.funds.map((f) => ({ value: f.id, label: f.name }))]} />
        </div>
        <div>
          <p className="mb-2 text-xs font-medium text-muted">Capa</p>
          <div className="flex flex-wrap gap-2">
            <PhotoInput onPick={(image) => setT({ ...t, image })} className="grid size-16 place-items-center rounded-2xl border border-dashed border-ink/20 text-xs text-muted">Sua foto</PhotoInput>
            {ART_KEYS.filter((k) => ['lisboa', 'praia', 'montanha', 'mar', 'flores', 'cafe'].includes(k)).map((k) => (
              <button key={k} onClick={() => setT({ ...t, image: `art:${k}` })} className={cx('size-16 overflow-hidden rounded-2xl', t.image === `art:${k}` && 'ring-2 ring-ink ring-offset-2')}>
                <Photo src={`art:${k}`} className="size-full" emojiSize="1.6rem" />
              </button>
            ))}
            {t.image && !t.image.startsWith('art:') && <Photo src={t.image} className="size-16 rounded-2xl ring-2 ring-ink ring-offset-2" />}
          </div>
        </div>
      </div>
    </Modal>
  )
}

function BoardingPass({ t }: { t: Trip }) {
  const days = daysUntil(t.date)
  return (
    <div className="glass relative grid overflow-hidden rounded-[30px] md:grid-cols-[1.1fr_1fr]">
      <Photo src={t.image} className="h-52 md:h-auto md:min-h-64" emojiSize="5rem" />
      <div className="relative bg-surface-strong p-6 md:p-8">
        {/* picote */}
        <span className="absolute top-1/2 -left-3 hidden size-6 -translate-y-1/2 rounded-full bg-[var(--bg-from)] md:block" />
        <div className="flex items-center gap-3">
          <span className="serif text-4xl tracking-tight md:text-5xl">{t.origin || 'CASA'}</span>
          <div className="relative h-10 flex-1">
            <svg viewBox="0 0 200 40" className="absolute inset-0 size-full" preserveAspectRatio="none">
              <path id={`arc-${t.id}`} d="M5 30 Q100 -10 195 30" fill="none" stroke="currentColor" strokeDasharray="4 5" className="text-ink/25" />
            </svg>
            <motion.span
              className="absolute text-accent"
              initial={{ left: '0%', top: '60%' }}
              animate={{ left: ['0%', '45%', '90%'], top: ['60%', '0%', '60%'] }}
              transition={{ duration: 3.2, repeat: Infinity, repeatDelay: 1.5, ease: 'easeInOut' }}
            >
              <Plane className="size-5 rotate-45" fill="currentColor" />
            </motion.span>
          </div>
          <span className="serif text-4xl tracking-tight md:text-5xl">{t.code}</span>
        </div>
        <div className="my-5 border-t border-dashed border-ink/20" />
        <div className="grid grid-cols-4 gap-2">
          {[
            ['Data', fmt(t.date, "d 'de' MMM")],
            ['Sai às', t.time],
            ['Noites', String(t.nights)],
            [days >= 0 ? 'Em' : 'Foi há', `${Math.abs(days)} dias`],
          ].map(([l, v]) => (
            <div key={l}>
              <p className="text-[11px] text-muted">{l}</p>
              <p className="text-sm font-semibold md:text-base">{v}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default function Travel() {
  const s = useStore()
  const { update } = s
  const sorted = [...s.trips].sort((a, b) => a.date.localeCompare(b.date))
  const upcoming = sorted.filter((t) => daysUntil(t.date) >= -t.nights)
  const [sel, setSel] = useState<string | null>(null)
  const [form, setForm] = useState<Trip | 'new' | null>(null)
  const trip = s.trips.find((t) => t.id === sel) ?? upcoming[0] ?? sorted[sorted.length - 1]
  const setTrip = (fn: (t: Trip) => void) => update((d) => fn(d.trips.find((x) => x.id === trip!.id)!))

  if (!trip)
    return (
      <div>
        <PageHeader before="Próxima" italic="viagem" subtitle="Mala, roteiro e orçamento num lugar só" />
        <Empty emoji="✈️" title="Para onde vamos?" text="Crie sua primeira viagem e a gente conta os dias com você." action={<Button onClick={() => setForm('new')}>Planejar viagem</Button>} />
        {form && <TripForm onClose={() => setForm(null)} />}
      </div>
    )

  const planned = trip.budget.reduce((a, b) => a + b.planned, 0)
  const spent = trip.budget.reduce((a, b) => a + b.spent, 0)
  const fund = s.funds.find((f) => f.id === trip.fundId)
  const daysN = Math.max(trip.nights, ...trip.itinerary.map((i) => i.day), 1)

  return (
    <div>
      <PageHeader
        before={`${trip.destination},`}
        italic={daysUntil(trip.date) >= 0 ? 'em breve' : 'memórias'}
        subtitle="Uma viagem por vez, sem esquecer nada"
        right={
          <div className="flex">
            <IconButton label="Editar viagem" onClick={() => setForm(trip)}><Pencil /></IconButton>
            <IconButton label="Excluir viagem" onClick={() => { const snap = s.trips; update((d) => void (d.trips = d.trips.filter((x) => x.id !== trip.id))); setSel(null); toast('Viagem excluída', () => update((d) => void (d.trips = snap))) }}><Trash2 /></IconButton>
            <Button size="sm" icon={<Plus />} onClick={() => setForm('new')} className="ml-1">Viagem</Button>
          </div>
        }
      />
      {s.trips.length > 1 && (
        <div className="no-scrollbar mb-4 flex gap-2 overflow-x-auto">
          {sorted.map((t) => <Chip key={t.id} active={t.id === trip.id} onClick={() => setSel(t.id)}>{t.code} · {fmt(t.date, 'MMM yy')}</Chip>)}
        </div>
      )}

      <BoardingPass t={trip} />

      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <Card icon={<Backpack />} before="Para" italic="levar" subtitle={`${trip.pack.filter((p) => p.done).length} de ${trip.pack.length} na mala`}>
          <InlineAdd placeholder="O que você precisa levar?" onAdd={(title) => setTrip((t) => void t.pack.push({ id: uid(), title, done: false }))} />
          <div className="no-scrollbar my-3 flex gap-2 overflow-x-auto">
            {Object.entries(TEMPLATES).map(([name, items]) => (
              <Chip key={name} onClick={() => { setTrip((t) => { const has = new Set(t.pack.map((p) => p.title.toLowerCase())); items.forEach((title) => !has.has(title.toLowerCase()) && t.pack.push({ id: uid(), title, done: false })) }); toast(`Lista “${name}” adicionada`) }}>+ {name}</Chip>
            ))}
          </div>
          <div className="max-h-80 overflow-y-auto">
            {[...trip.pack].sort((a, b) => Number(a.done) - Number(b.done)).map((p) => (
              <CheckRow key={p.id} checked={p.done} onChange={(v) => setTrip((t) => void (t.pack.find((x) => x.id === p.id)!.done = v))} right={<button aria-label="Remover" onClick={() => setTrip((t) => void (t.pack = t.pack.filter((x) => x.id !== p.id)))}><Trash2 className="size-3.5 text-muted" /></button>}>
                {p.title}
              </CheckRow>
            ))}
          </div>
        </Card>

        <Card icon={<Wallet />} before="Orçamento da" italic="viagem" subtitle={`${money(spent, false)} de ${money(planned, false)} planejado`}>
          <div className="space-y-4">
            {trip.budget.map((b) => (
              <div key={b.id} className="group">
                <div className="mb-1.5 flex items-center gap-2 text-sm">
                  <input value={b.title} onChange={(e) => setTrip((t) => void (t.budget.find((x) => x.id === b.id)!.title = e.target.value))} className="min-w-0 flex-1 bg-transparent font-medium outline-none" aria-label="Item" />
                  <label className="text-xs text-muted">gasto <input inputMode="decimal" defaultValue={b.spent || ''} onBlur={(e) => setTrip((t) => void (t.budget.find((x) => x.id === b.id)!.spent = parseMoney(e.target.value)))} className="w-16 rounded-lg bg-surface-strong px-2 py-1 text-right text-ink" aria-label={`Gasto com ${b.title}`} /></label>
                  <label className="text-xs text-muted">de <input inputMode="decimal" defaultValue={b.planned || ''} onBlur={(e) => setTrip((t) => void (t.budget.find((x) => x.id === b.id)!.planned = parseMoney(e.target.value)))} className="w-16 rounded-lg bg-surface-strong px-2 py-1 text-right text-ink" aria-label={`Planejado para ${b.title}`} /></label>
                  <button aria-label="Remover" className="opacity-0 group-hover:opacity-100" onClick={() => setTrip((t) => void (t.budget = t.budget.filter((x) => x.id !== b.id)))}><Trash2 className="size-3.5 text-muted" /></button>
                </div>
                <Progress value={pct(b.spent, b.planned)} color={b.spent > b.planned ? 'oklch(0.62 0.17 25)' : undefined} />
              </div>
            ))}
          </div>
          <Button size="sm" variant="secondary" className="mt-4" icon={<Plus />} onClick={() => setTrip((t) => void t.budget.push({ id: uid(), title: 'Novo item', planned: 0, spent: 0 }))}>Item</Button>
          {fund && (
            <div className="mt-5 rounded-2xl bg-accent-soft/50 p-4">
              <div className="flex items-center justify-between text-sm"><span>{fund.emoji} {fund.name}</span><b>{money(fund.saved, false)} / {money(fund.goal, false)}</b></div>
              <Progress value={pct(fund.saved, fund.goal)} className="my-2" />
              <Button size="sm" variant="secondary" onClick={() => update((d) => void (d.funds.find((f) => f.id === fund.id)!.saved += 50))}>+ R$ 50 para a caixinha</Button>
            </div>
          )}
        </Card>

        <Card icon={<Map />} before="Roteiro" italic="dia a dia" subtitle="Lugares, horários e endereços">
          <div className="space-y-4">
            {Array.from({ length: daysN }, (_, i) => i + 1).map((day) => {
              const items = trip.itinerary.filter((x) => x.day === day).sort((a, b) => a.time.localeCompare(b.time))
              return (
                <div key={day}>
                  <p className="serif mb-1 text-lg">Dia <em className="text-accent">{day}</em></p>
                  {items.map((it) => (
                    <div key={it.id} className="group flex items-center gap-3 border-l-2 border-accent/30 py-1.5 pl-3 text-sm">
                      <span className="w-12 font-semibold">{it.time}</span>
                      <span className="flex-1">{it.title}{it.place && <a className="ml-2 text-xs text-accent underline" href={`https://maps.google.com/?q=${encodeURIComponent(it.place + ' ' + trip.destination)}`} target="_blank" rel="noreferrer">📍 {it.place}</a>}</span>
                      <button aria-label="Remover" className="opacity-0 group-hover:opacity-100" onClick={() => setTrip((t) => void (t.itinerary = t.itinerary.filter((x) => x.id !== it.id)))}><Trash2 className="size-3.5 text-muted" /></button>
                    </div>
                  ))}
                </div>
              )
            })}
          </div>
          <form className="mt-4 grid grid-cols-[70px_90px_1fr_auto] gap-2" onSubmit={(e) => {
            e.preventDefault()
            const f = e.currentTarget
            const g = (n: string) => (f.elements.namedItem(n) as HTMLInputElement).value
            if (!g('title').trim()) return
            const [title, place] = g('title').split('@').map((x) => x.trim())
            setTrip((t) => void t.itinerary.push({ id: uid(), day: Number(g('day')) || 1, time: g('time') || '10:00', title, place }))
            ;(f.elements.namedItem('title') as HTMLInputElement).value = ''
          }}>
            <select name="day" className="h-11 rounded-full bg-surface-strong px-2 text-sm ring-1 ring-line" aria-label="Dia">
              {Array.from({ length: daysN + 1 }, (_, i) => <option key={i} value={i + 1}>Dia {i + 1}</option>)}
            </select>
            <input name="time" type="time" defaultValue="10:00" className="h-11 rounded-full bg-surface-strong px-2 text-sm ring-1 ring-line" aria-label="Horário" />
            <input name="title" placeholder="Passeio @ lugar" className="h-11 min-w-0 rounded-full bg-surface-strong px-4 text-sm ring-1 ring-line" aria-label="Atividade" />
            <IconButton label="Adicionar" type="submit" className="bg-accent-soft text-accent"><Plus /></IconButton>
          </form>
        </Card>

        <Card icon={<FileCheck2 />} before="Documentos e" italic="reservas" subtitle="Nada de surpresa no aeroporto">
          {trip.docs.map((d) => (
            <CheckRow key={d.id} checked={d.done} onChange={(v) => setTrip((t) => void (t.docs.find((x) => x.id === d.id)!.done = v))} right={<button aria-label="Remover" onClick={() => setTrip((t) => void (t.docs = t.docs.filter((x) => x.id !== d.id)))}><Trash2 className="size-3.5 text-muted" /></button>}>
              {d.title}
            </CheckRow>
          ))}
          <InlineAdd className="mt-3" placeholder="Passaporte, seguro, reserva…" onAdd={(title) => setTrip((t) => void t.docs.push({ id: uid(), title, done: false }))} />
        </Card>
      </div>
      {form && <TripForm initial={form === 'new' ? undefined : form} onClose={() => setForm(null)} />}
    </div>
  )
}

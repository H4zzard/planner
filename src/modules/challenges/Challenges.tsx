import { addDays, parseISO } from 'date-fns'
import { Flame, Plus, Trash2, Trophy } from 'lucide-react'
import { useState } from 'react'
import { Button, Card, Empty, Field, IconButton, Modal, PageHeader, Progress } from '@/components/ui'
import { daysUntil, fmt, iso, today } from '@/lib/dates'
import { confetti, cx, pct, uid } from '@/lib/util'
import { useStore } from '@/store'
import type { Challenge } from '@/store/types'

const READY = [
  { name: '21 dias sem açúcar', emoji: '🍬', days: 21 },
  { name: '30 dias de caminhada', emoji: '👟', days: 30 },
  { name: '7 dias de gratidão', emoji: '🙏', days: 7 },
  { name: '30 dias de leitura', emoji: '📖', days: 30 },
  { name: '14 dias sem delivery', emoji: '🥡', days: 14 },
  { name: '21 dias de 2L de água', emoji: '💧', days: 21 },
  { name: '30 dias sem redes antes de dormir', emoji: '📵', days: 30 },
  { name: '10 dias de alongamento', emoji: '🧘‍♀️', days: 10 },
]

function streaks(c: Challenge) {
  const set = new Set(c.checked)
  let best = 0
  let run = 0
  for (let i = 0; i < c.days; i++) {
    const d = iso(addDays(parseISO(c.start), i))
    if (set.has(d)) { run++; best = Math.max(best, run) } else if (d < today()) run = 0
  }
  // sequência atual: conta de hoje (ou ontem) para trás
  let cur = 0
  let d = set.has(today()) ? new Date() : addDays(new Date(), -1)
  while (set.has(iso(d))) { cur++; d = addDays(d, -1) }
  return { best, cur }
}

export default function Challenges() {
  const s = useStore()
  const { update } = s
  const [open, setOpen] = useState(false)
  const [custom, setCustom] = useState({ name: '', emoji: '✨', days: 21 })
  const t = today()
  const start = (c: { name: string; emoji: string; days: number }) => {
    update((d) => void d.challenges.push({ id: uid(), ...c, start: t, checked: [] }))
    setOpen(false)
  }
  const toggle = (c: Challenge, day: string) => {
    const on = c.checked.includes(day)
    update((d) => { const x = d.challenges.find((y) => y.id === c.id)!; x.checked = on ? x.checked.filter((y) => y !== day) : [...x.checked, day] })
    if (!on && c.checked.length + 1 === c.days) confetti()
  }

  return (
    <div>
      <PageHeader before="Pequenos" italic="desafios" subtitle="Sequências curtas que mudam o ano" right={<Button icon={<Plus />} onClick={() => setOpen(true)}>Desafio</Button>} />
      {s.challenges.length === 0 ? (
        <Empty emoji="🏆" title="Que tal 21 dias?" text="Escolha um desafio pronto ou crie o seu." action={<Button onClick={() => setOpen(true)}>Começar um desafio</Button>} />
      ) : (
        <div className="grid gap-5 lg:grid-cols-2">
          {s.challenges.map((c) => {
            const { cur, best } = streaks(c)
            const p = pct(c.checked.length, c.days)
            const dayN = Math.min(c.days, Math.max(1, -daysUntil(c.start) + 1))
            const finished = c.checked.length >= c.days
            return (
              <Card key={c.id} icon={<span className="text-xl">{c.emoji}</span>} before={c.name} subtitle={finished ? 'Concluído! 🎉' : daysUntil(c.start) > 0 ? `Começa ${fmt(c.start, 'd MMM')}` : `Dia ${dayN} de ${c.days}`}
                action={<IconButton label="Excluir desafio" onClick={() => update((d) => void (d.challenges = d.challenges.filter((x) => x.id !== c.id)))}><Trash2 /></IconButton>}>
                <div className="mb-4 flex items-center gap-4 text-sm">
                  <span className="flex items-center gap-1.5"><Flame className="size-4 text-accent" /> <b>{cur}</b> seguidos</span>
                  <span className="flex items-center gap-1.5 text-muted"><Trophy className="size-4" /> recorde {best}</span>
                  <span className="ml-auto font-semibold">{p}%</span>
                </div>
                <Progress value={p} className="mb-4" />
                <div className="grid grid-cols-7 gap-1.5">
                  {Array.from({ length: c.days }, (_, i) => {
                    const d = iso(addDays(parseISO(c.start), i))
                    const on = c.checked.includes(d)
                    const future = d > t
                    return (
                      <button key={d} disabled={future} onClick={() => toggle(c, d)} aria-label={`Dia ${i + 1}${on ? ', feito' : ''}`} aria-pressed={on}
                        className={cx('grid aspect-square place-items-center rounded-full text-[11px] transition active:scale-90', on ? 'bg-accent text-accent-contrast shadow-[0_4px_10px_-4px_var(--accent)]' : future ? 'bg-ink/[0.04] text-muted/40' : 'bg-ink/[0.07] text-muted hover:bg-accent-soft', d === t && !on && 'ring-2 ring-accent')}>
                        {on ? '✓' : i + 1}
                      </button>
                    )
                  })}
                </div>
              </Card>
            )
          })}
        </div>
      )}
      <Modal open={open} onClose={() => setOpen(false)} title={<span>Escolha um <em className="text-accent">desafio</em></span>} wide>
        <div className="grid gap-2 sm:grid-cols-2">
          {READY.map((r) => (
            <button key={r.name} onClick={() => start(r)} className="glass-strong lift flex items-center gap-3 rounded-2xl p-4 text-left">
              <span className="text-2xl">{r.emoji}</span>
              <span><span className="block font-medium">{r.name}</span><span className="text-xs text-muted">{r.days} dias · começa hoje</span></span>
            </button>
          ))}
        </div>
        <p className="mt-6 mb-2 text-sm font-medium">Ou crie o seu</p>
        <form className="grid grid-cols-[70px_1fr_90px_auto] items-end gap-2" onSubmit={(e) => { e.preventDefault(); if (custom.name.trim()) start(custom) }}>
          <Field label="Emoji" value={custom.emoji} onChange={(e) => setCustom({ ...custom, emoji: e.target.value })} />
          <Field label="Nome" value={custom.name} onChange={(e) => setCustom({ ...custom, name: e.target.value })} placeholder="ex.: 15 dias de meditação" />
          <Field label="Dias" type="number" min={3} max={365} value={custom.days} onChange={(e) => setCustom({ ...custom, days: Number(e.target.value) })} />
          <Button type="submit">Criar</Button>
        </form>
      </Modal>
    </div>
  )
}

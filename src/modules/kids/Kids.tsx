import { Backpack, CalendarDays, Plus, Star, Trash2, BellRing } from 'lucide-react'
import { useState } from 'react'
import { Button, Card, Check, CheckRow, Chip, ColorPick, Empty, Field, IconButton, InlineAdd, Modal, PageHeader, Select } from '@/components/ui'
import { daysUntil, fmt, today, weekdayIndex, WEEKDAYS, WEEKDAYS_SHORT } from '@/lib/dates'
import { chart, confetti, cx, uid } from '@/lib/util'
import { useStore } from '@/store'
import type { Kid, KidActivity } from '@/store/types'

function KidForm({ initial, onClose }: { initial?: Kid; onClose: () => void }) {
  const update = useStore((s) => s.update)
  const [k, setK] = useState<Kid>(initial ?? { id: uid(), name: '', age: 5, emoji: '🧸', color: 0 })
  return (
    <Modal open onClose={onClose} title={initial ? 'Editar' : 'Adicionar criança'} footer={
      <>
        {initial && <Button variant="danger" className="mr-auto" onClick={() => { update((d) => { d.kids = d.kids.filter((x) => x.id !== k.id); d.kidActivities = d.kidActivities.filter((a) => a.kidId !== k.id); d.kidRoutines = d.kidRoutines.filter((a) => a.kidId !== k.id) }); onClose() }}>Excluir</Button>}
        <Button onClick={() => { if (!k.name.trim()) return; update((d) => { const i = d.kids.findIndex((x) => x.id === k.id); if (i >= 0) d.kids[i] = k; else d.kids.push(k) }); onClose() }}>Salvar</Button>
      </>
    }>
      <div className="space-y-4">
        <div className="grid grid-cols-[80px_1fr_90px] gap-3">
          <Field label="Emoji" value={k.emoji} onChange={(e) => setK({ ...k, emoji: e.target.value })} />
          <Field label="Nome" autoFocus value={k.name} onChange={(e) => setK({ ...k, name: e.target.value })} />
          <Field label="Idade" type="number" value={k.age} onChange={(e) => setK({ ...k, age: Number(e.target.value) })} />
        </div>
        <ColorPick value={k.color} onChange={(color) => setK({ ...k, color })} />
      </div>
    </Modal>
  )
}

export default function Kids() {
  const s = useStore()
  const { update } = s
  const [kidForm, setKidForm] = useState<Kid | 'new' | null>(null)
  const [act, setAct] = useState<KidActivity | null>(null)
  const [routineKid, setRoutineKid] = useState<string | null>(null)
  const t = today()
  const todayIdx = weekdayIndex(new Date())
  const rk = routineKid ?? s.kids[0]?.id
  const routine = s.kidRoutines.filter((r) => r.kidId === rk)
  const doneToday = s.kidRoutineDone[t] ?? []

  if (!s.kids.length)
    return (
      <div>
        <PageHeader before="Rotina das" italic="crianças" subtitle="Escola, atividades e quem leva e busca" />
        <Empty emoji="🧸" title="Quem são os pequenos?" text="Cadastre cada criança para montar a agenda e a rotina dela." action={<Button onClick={() => setKidForm('new')}>Adicionar criança</Button>} />
        {kidForm && <KidForm onClose={() => setKidForm(null)} />}
      </div>
    )

  return (
    <div>
      <PageHeader
        before="Rotina das"
        italic="crianças"
        subtitle="Escola, atividades e quem leva e busca"
        right={<Button size="sm" variant="secondary" icon={<Plus />} onClick={() => setKidForm('new')}>Criança</Button>}
      />
      <div className="no-scrollbar mb-5 flex gap-3 overflow-x-auto">
        {s.kids.map((k) => (
          <button key={k.id} onClick={() => setKidForm(k)} className="glass lift flex shrink-0 items-center gap-3 rounded-full py-2 pr-5 pl-2">
            <span className="grid size-11 place-items-center rounded-full text-2xl" style={{ background: `color-mix(in oklch, ${chart(k.color)} 35%, white)` }}>{k.emoji}</span>
            <span className="text-left"><span className="block font-medium">{k.name}</span><span className="text-xs text-muted">{k.age} anos</span></span>
          </button>
        ))}
      </div>

      <Card icon={<CalendarDays />} before="Agenda da" italic="semana" subtitle="Toque num dia para adicionar uma atividade" pad>
        <div className="-mx-2 overflow-x-auto px-2">
          <div className="grid min-w-[700px] grid-cols-7 gap-2">
            {WEEKDAYS_SHORT.map((d, i) => (
              <div key={d} className={cx('rounded-2xl p-2', i === todayIdx ? 'bg-accent-soft/50' : 'bg-surface')}>
                <p className={cx('mb-2 text-center text-xs font-medium', i === todayIdx ? 'text-accent' : 'text-muted')}>{i === todayIdx ? 'Hoje' : d}</p>
                <div className="space-y-1.5">
                  {s.kidActivities.filter((a) => a.weekday === i).sort((a, b) => a.time.localeCompare(b.time)).map((a) => {
                    const k = s.kids.find((x) => x.id === a.kidId)
                    return (
                      <button key={a.id} onClick={() => setAct(a)} className="w-full rounded-xl p-2 text-left text-[12px] leading-tight" style={{ background: `color-mix(in oklch, ${chart(k?.color ?? 0)} 28%, var(--surface-strong))` }}>
                        <span className="font-semibold">{a.time}</span> {k?.emoji}
                        <span className="block">{a.title}</span>
                        {a.who && <span className="block text-[11px] text-muted">🚗 {a.who}</span>}
                      </button>
                    )
                  })}
                  <button onClick={() => setAct({ id: uid(), kidId: s.kids[0].id, weekday: i, time: '15:00', title: '' })} aria-label={`Adicionar em ${WEEKDAYS[i]}`} className="grid h-8 w-full place-items-center rounded-xl text-muted/50 hover:bg-surface-strong hover:text-accent">
                    <Plus className="size-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </Card>

      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <Card icon={<Star />} before="Rotina do" italic="dia" subtitle="Uma estrelinha a cada passo ✨">
          <div className="mb-3 flex gap-2">
            {s.kids.map((k) => <Chip key={k.id} active={rk === k.id} onClick={() => setRoutineKid(k.id)}>{k.emoji} {k.name}</Chip>)}
          </div>
          <div className="mb-3 flex gap-1 text-2xl" aria-label="Estrelas de hoje">
            {routine.map((r) => <span key={r.id} className={cx('transition', doneToday.includes(r.id) ? 'scale-110' : 'opacity-20 grayscale')}>⭐</span>)}
          </div>
          {routine.map((r) => (
            <div key={r.id} className="group flex items-center gap-3 border-b border-ink/[0.06] py-2 last:border-0">
              <span className="text-2xl">{r.emoji}</span>
              <span className={cx('flex-1', doneToday.includes(r.id) && 'text-muted line-through')}>{r.title}</span>
              <button aria-label="Remover passo" className="opacity-0 group-hover:opacity-100" onClick={() => update((d) => void (d.kidRoutines = d.kidRoutines.filter((x) => x.id !== r.id)))}><Trash2 className="size-3.5 text-muted" /></button>
              <Check
                size={30}
                checked={doneToday.includes(r.id)}
                label={r.title}
                onChange={(v) => {
                  update((d) => { const arr = (d.kidRoutineDone[t] ??= []); d.kidRoutineDone[t] = v ? [...arr, r.id] : arr.filter((x) => x !== r.id) })
                  const after = v ? [...doneToday, r.id] : doneToday
                  if (v && routine.every((x) => after.includes(x.id))) confetti()
                }}
              />
            </div>
          ))}
          {rk && <InlineAdd className="mt-3" placeholder="Novo passo (ex.: 🪥 Escovar os dentes)" onAdd={(v) => {
            const m = v.match(/^(\p{Extended_Pictographic}\S*)\s+(.+)$/u)
            update((d) => void d.kidRoutines.push({ id: uid(), kidId: rk, title: m ? m[2] : v, emoji: m ? m[1] : '⭐' }))
          }} />}
        </Card>

        <Card icon={<BellRing />} before="Não" italic="esquecer" subtitle="Bilhetes, material, vacinas, festinhas">
          {s.reminders.length === 0 && <p className="py-2 text-sm text-muted">Nada pendente 🎈</p>}
          {[...s.reminders].sort((a, b) => Number(a.done) - Number(b.done) || (a.date ?? '9').localeCompare(b.date ?? '9')).map((r) => (
            <CheckRow
              key={r.id}
              checked={r.done}
              onChange={(v) => update((d) => void (d.reminders.find((x) => x.id === r.id)!.done = v))}
              right={
                <>
                  {r.date && <span className={cx('text-xs', daysUntil(r.date) <= 2 && !r.done ? 'font-semibold text-accent' : 'text-muted')}>{fmt(r.date, 'd MMM')}</span>}
                  <button aria-label="Excluir" onClick={() => update((d) => void (d.reminders = d.reminders.filter((x) => x.id !== r.id)))}><Trash2 className="size-3.5 text-muted" /></button>
                </>
              }
            >
              {r.title}
            </CheckRow>
          ))}
          <form className="mt-3 flex gap-2" onSubmit={(e) => {
            e.preventDefault()
            const f = e.currentTarget
            const title = (f.elements.namedItem('title') as HTMLInputElement).value.trim()
            const date = (f.elements.namedItem('date') as HTMLInputElement).value
            if (!title) return
            update((d) => void d.reminders.push({ id: uid(), title, date: date || undefined, done: false }))
            f.reset()
          }}>
            <input name="title" placeholder="Lembrete…" className="h-11 min-w-0 flex-1 rounded-full bg-surface-strong px-4 text-sm outline-none ring-1 ring-line" aria-label="Lembrete" />
            <input name="date" type="date" className="h-11 w-36 rounded-full bg-surface-strong px-3 text-sm ring-1 ring-line" aria-label="Data" />
            <IconButton label="Adicionar" type="submit" className="bg-accent-soft text-accent"><Backpack /></IconButton>
          </form>
        </Card>
      </div>

      {act && (
        <Modal open onClose={() => setAct(null)} title={s.kidActivities.some((a) => a.id === act.id) ? 'Atividade' : 'Nova atividade'} footer={
          <>
            {s.kidActivities.some((a) => a.id === act.id) && <Button variant="danger" className="mr-auto" onClick={() => { update((d) => void (d.kidActivities = d.kidActivities.filter((a) => a.id !== act.id))); setAct(null) }}>Excluir</Button>}
            <Button onClick={() => { if (!act.title.trim()) return; update((d) => { const i = d.kidActivities.findIndex((a) => a.id === act.id); if (i >= 0) d.kidActivities[i] = act; else d.kidActivities.push(act) }); setAct(null) }}>Salvar</Button>
          </>
        }>
          <div className="space-y-4">
            <Select label="Criança" value={act.kidId} onChange={(e) => setAct({ ...act, kidId: e.target.value })} options={s.kids.map((k) => ({ value: k.id, label: `${k.emoji} ${k.name}` }))} />
            <Field label="Atividade" autoFocus value={act.title} onChange={(e) => setAct({ ...act, title: e.target.value })} placeholder="ex.: Natação" />
            <div className="grid grid-cols-2 gap-3">
              <Select label="Dia" value={act.weekday} onChange={(e) => setAct({ ...act, weekday: Number(e.target.value) })} options={WEEKDAYS.map((w, i) => ({ value: i, label: w }))} />
              <Field label="Horário" type="time" value={act.time} onChange={(e) => setAct({ ...act, time: e.target.value })} />
            </div>
            <Field label="Quem leva / busca" value={act.who ?? ''} onChange={(e) => setAct({ ...act, who: e.target.value })} placeholder="ex.: Vó" />
          </div>
        </Modal>
      )}
      {kidForm && <KidForm initial={kidForm === 'new' ? undefined : kidForm} onClose={() => setKidForm(null)} />}
    </div>
  )
}

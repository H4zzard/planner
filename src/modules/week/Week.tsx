import { DndContext, PointerSensor, TouchSensor, useDraggable, useDroppable, useSensor, useSensors, type DragEndEvent } from '@dnd-kit/core'
import { addDays } from 'date-fns'
import { ChevronLeft, ChevronRight, Compass, Repeat2, Sparkle, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { Button, Card, Check, IconButton, InlineAdd, PageHeader, TextArea } from '@/components/ui'
import { fmt, iso, today, weekDays, weekStart, WEEKDAYS_SHORT } from '@/lib/dates'
import { cx, uid } from '@/lib/util'
import { useStore } from '@/store'
import type { Task } from '@/store/types'

function TaskChip({ t }: { t: Task }) {
  const update = useStore((s) => s.update)
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({ id: t.id })
  return (
    <div
      ref={setNodeRef}
      style={transform ? { transform: `translate(${transform.x}px, ${transform.y}px)` } : undefined}
      className={cx('group flex items-start gap-2 rounded-2xl bg-surface-strong p-2 text-[13px] shadow-[0_6px_14px_-12px_var(--shadow)]', isDragging && 'z-20 scale-105 shadow-xl')}
    >
      <Check size={20} checked={t.done} label={t.title} onChange={(v) => update((d) => void (d.tasks.find((x) => x.id === t.id)!.done = v))} />
      <div {...attributes} {...listeners} className="min-w-0 flex-1 cursor-grab touch-none active:cursor-grabbing">
        <p className={cx('leading-snug break-words', t.done && 'text-muted line-through')}>{t.title}</p>
        {t.time && <p className="text-[11px] text-muted">{t.time}</p>}
      </div>
      <button aria-label="Excluir" className="text-muted opacity-0 group-hover:opacity-100 focus:opacity-100" onClick={() => update((d) => void (d.tasks = d.tasks.filter((x) => x.id !== t.id)))}>
        <Trash2 className="size-3.5" />
      </button>
    </div>
  )
}

function DayCol({ date, label }: { date: string; label: string }) {
  const tasks = useStore((s) => s.tasks).filter((t) => t.date === date).sort((a, b) => (a.time ?? '99').localeCompare(b.time ?? '99') || a.order - b.order)
  const update = useStore((s) => s.update)
  const { setNodeRef, isOver } = useDroppable({ id: date })
  const isToday = date === today()
  return (
    <div ref={setNodeRef} className={cx('glass flex min-h-48 flex-col rounded-[22px] p-3 transition', isOver && 'ring-2 ring-accent', isToday && 'ring-1 ring-accent/50')}>
      <div className="mb-2 flex items-baseline justify-between px-1">
        <span className={cx('text-xs font-medium', isToday ? 'text-accent' : 'text-muted')}>{isToday ? 'Hoje' : label}</span>
        <span className="serif text-2xl">{fmt(date, 'd')}</span>
      </div>
      <div className="flex-1 space-y-1.5">
        {tasks.map((t) => (
          <TaskChip key={t.id} t={t} />
        ))}
      </div>
      <form
        className="mt-2"
        onSubmit={(e) => {
          e.preventDefault()
          const input = (e.currentTarget.elements.namedItem('t') as HTMLInputElement)
          if (!input.value.trim()) return
          update((d) => void d.tasks.push({ id: uid(), title: input.value.trim(), date, priority: 2, done: false, kind: 'tarefa', order: tasks.length, createdAt: Date.now() }))
          input.value = ''
        }}
      >
        <input name="t" placeholder="+ adicionar" aria-label={`Adicionar em ${label}`} className="h-9 w-full rounded-xl bg-transparent px-2 text-[13px] outline-none placeholder:text-muted/70 focus:bg-surface-strong" />
      </form>
    </div>
  )
}

export default function Week() {
  const [ref, setRef] = useState(() => weekStart())
  const days = weekDays(ref)
  const key = iso(days[0])
  const s = useStore()
  const { update } = s
  const wn = s.weekNotes[key] ?? { focus: ['', '', ''], good: '', improve: '' }
  const setWN = (fn: (w: typeof wn) => void) => update((d) => fn((d.weekNotes[key] ??= { focus: ['', '', ''], good: '', improve: '' })))
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }), useSensor(TouchSensor, { activationConstraint: { delay: 180, tolerance: 6 } }))
  const onEnd = (e: DragEndEvent) => {
    if (!e.over) return
    update((d) => void (d.tasks.find((t) => t.id === e.active.id)!.date = String(e.over!.id)))
  }
  const isCurrent = key === iso(weekStart())

  return (
    <div>
      <PageHeader
        before="Esta"
        italic="semana"
        subtitle={`${fmt(days[0], "d 'de' MMM")} — ${fmt(days[6], "d 'de' MMM")} · arraste tarefas entre os dias`}
        right={
          <div className="flex items-center gap-1">
            <IconButton label="Semana anterior" onClick={() => setRef(addDays(ref, -7))}>
              <ChevronLeft />
            </IconButton>
            {!isCurrent && (
              <Button size="sm" variant="secondary" onClick={() => setRef(weekStart())}>
                Hoje
              </Button>
            )}
            <IconButton label="Próxima semana" onClick={() => setRef(addDays(ref, 7))}>
              <ChevronRight />
            </IconButton>
          </div>
        }
      />
      <DndContext sensors={sensors} onDragEnd={onEnd}>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 2xl:grid-cols-7">
          {days.map((d, i) => (
            <DayCol key={iso(d)} date={iso(d)} label={WEEKDAYS_SHORT[i]} />
          ))}
        </div>
      </DndContext>

      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <Card icon={<Compass />} before="Foco da" italic="semana" subtitle="Três intenções, nada mais">
          <div className="space-y-2">
            {[0, 1, 2].map((i) => (
              <label key={i} className="flex items-center gap-3 rounded-2xl bg-surface-strong px-4">
                <span className="serif text-xl text-accent">{i + 1}</span>
                <input value={wn.focus[i] ?? ''} onChange={(e) => setWN((w) => void (w.focus[i] = e.target.value))} placeholder="Uma intenção…" className="h-12 flex-1 bg-transparent outline-none placeholder:text-muted/60" />
              </label>
            ))}
          </div>
        </Card>

        <Card icon={<Repeat2 />} before="Hábitos da" italic="semana" subtitle="Toque nas bolinhas para marcar">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr>
                  <th />
                  {WEEKDAYS_SHORT.map((d) => (
                    <th key={d} className="pb-2 text-[11px] font-medium text-muted">
                      {d[0]}
                    </th>
                  ))}
                  <th />
                </tr>
              </thead>
              <tbody>
                {s.habits.map((h) => (
                  <tr key={h.id} className="group">
                    <td className="py-1.5 pr-2">
                      <span className="mr-1">{h.emoji}</span>
                      {h.name}
                    </td>
                    {days.map((d) => {
                      const ds = iso(d)
                      const on = !!h.done[ds]
                      return (
                        <td key={ds} className="text-center">
                          <button
                            aria-label={`${h.name} em ${fmt(ds, 'EEEE')}`}
                            aria-pressed={on}
                            onClick={() => update((x) => void (x.habits.find((y) => y.id === h.id)!.done[ds] = !on))}
                            className={cx('size-7 rounded-full transition active:scale-90', on ? 'bg-accent shadow-[0_4px_10px_-4px_var(--accent)]' : 'bg-ink/[0.07] hover:bg-accent-soft')}
                          />
                        </td>
                      )
                    })}
                    <td className="pl-1">
                      <button aria-label="Excluir hábito" className="text-muted opacity-0 group-hover:opacity-100" onClick={() => update((x) => void (x.habits = x.habits.filter((y) => y.id !== h.id)))}>
                        <Trash2 className="size-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <InlineAdd className="mt-3" placeholder="Novo hábito (ex.: 💧 Beber água)" onAdd={(v) => {
            const m = v.match(/^(\p{Extended_Pictographic}\S*)\s+(.+)$/u)
            update((d) => void d.habits.push({ id: uid(), name: m ? m[2] : v, emoji: m ? m[1] : '✨', done: {} }))
          }} />
        </Card>

        <Card icon={<Sparkle />} before="Revisão da" italic="semana" subtitle="Cinco minutos no domingo mudam a próxima semana" className="lg:col-span-2">
          <div className="grid gap-4 md:grid-cols-2">
            <TextArea label="O que deu certo 🌿" value={wn.good} onChange={(e) => setWN((w) => void (w.good = e.target.value))} placeholder="Pequenas vitórias contam…" />
            <TextArea label="O que eu quero melhorar 🌱" value={wn.improve} onChange={(e) => setWN((w) => void (w.improve = e.target.value))} placeholder="Sem culpa, só ajuste…" />
          </div>
        </Card>
      </div>
    </div>
  )
}

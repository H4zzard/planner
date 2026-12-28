import { DndContext, PointerSensor, TouchSensor, KeyboardSensor, closestCenter, useSensor, useSensors, type DragEndEvent } from '@dnd-kit/core'
import { SortableContext, arrayMove, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { CalendarClock, Flag, GripVertical, Trash2 } from 'lucide-react'
import { Check, IconButton, InlineAdd, toast } from '@/components/ui'
import { confetti, cx, uid } from '@/lib/util'
import { useStore } from '@/store'
import type { Task } from '@/store/types'

const PRIO = { 1: 'Alta', 2: 'Média', 3: 'Baixa' } as const

function Row({ t, compact }: { t: Task; compact?: boolean }) {
  const update = useStore((s) => s.update)
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: t.id })
  const set = (fn: (x: Task) => void) => update((d) => { const x = d.tasks.find((y) => y.id === t.id); if (x) fn(x) })
  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={cx('group flex min-h-12 items-center gap-2 rounded-2xl px-1 py-1.5 transition', isDragging && 'z-10 bg-surface-strong shadow-lg')}
    >
      <button {...attributes} {...listeners} aria-label="Arrastar para reordenar" className="cursor-grab touch-none p-1 text-muted/40 hover:text-muted active:cursor-grabbing">
        <GripVertical className="size-4" />
      </button>
      <Check
        checked={t.done}
        label={t.title}
        onChange={(v) => {
          set((x) => void (x.done = v))
          if (v && useStore.getState().tasks.filter((x) => x.date === t.date).every((x) => x.done)) confetti()
        }}
      />
      <input
        value={t.title}
        onChange={(e) => set((x) => void (x.title = e.target.value))}
        aria-label="Título da tarefa"
        className={cx('min-w-0 flex-1 bg-transparent text-[15px] outline-none', t.done && 'text-muted line-through decoration-ink/30')}
      />
      {t.kind === 'evento' && <span className="rounded-full bg-accent-soft px-2 py-0.5 text-[11px] text-accent">evento</span>}
      {!compact && (
        <input
          type="time"
          value={t.time ?? ''}
          onChange={(e) => set((x) => void (x.time = e.target.value || undefined))}
          aria-label="Horário"
          className="w-[74px] rounded-lg bg-transparent text-xs text-muted outline-none"
        />
      )}
      {compact && t.time && <span className="text-xs text-muted">{t.time}</span>}
      <button
        aria-label={`Prioridade ${PRIO[t.priority]}`}
        title={`Prioridade ${PRIO[t.priority]} (toque para mudar)`}
        onClick={() => set((x) => void (x.priority = (x.priority === 3 ? 1 : x.priority + 1) as Task['priority']))}
        className="p-1"
      >
        <Flag className="size-3.5" style={{ color: t.priority === 1 ? 'var(--accent)' : t.priority === 2 ? 'var(--chart-4)' : 'var(--muted)', opacity: t.priority === 3 ? 0.4 : 1 }} fill={t.priority === 1 ? 'currentColor' : 'none'} />
      </button>
      <IconButton
        label="Excluir"
        className="size-8 opacity-0 group-hover:opacity-100 focus:opacity-100 max-md:opacity-60"
        onClick={() => {
          const snap = useStore.getState().tasks
          update((d) => void (d.tasks = d.tasks.filter((x) => x.id !== t.id)))
          toast('Tarefa excluída', () => update((d) => void (d.tasks = snap)))
        }}
      >
        <Trash2 />
      </IconButton>
    </li>
  )
}

/** Lista de tarefas de um dia, com checkbox, prioridade e arrastar para reordenar. */
export function TaskList({ date, filter, compact, empty = 'Nada por aqui. Aproveite 🌿' }: { date: string; filter?: (t: Task) => boolean; compact?: boolean; empty?: string }) {
  const all = useStore((s) => s.tasks)
  const update = useStore((s) => s.update)
  const tasks = all.filter((t) => t.date === date && (!filter || filter(t))).sort((a, b) => Number(a.done) - Number(b.done) || a.order - b.order)
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 180, tolerance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  )
  const onEnd = (e: DragEndEvent) => {
    if (!e.over || e.active.id === e.over.id) return
    const ids = tasks.map((t) => t.id)
    const next = arrayMove(ids, ids.indexOf(String(e.active.id)), ids.indexOf(String(e.over.id)))
    update((d) => next.forEach((id, i) => { const t = d.tasks.find((x) => x.id === id); if (t) t.order = i }))
  }
  return (
    <div>
      {tasks.length === 0 ? (
        <p className="flex items-center gap-2 py-3 text-sm text-muted">
          <CalendarClock className="size-4" /> {empty}
        </p>
      ) : (
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onEnd}>
          <SortableContext items={tasks.map((t) => t.id)} strategy={verticalListSortingStrategy}>
            <ul className="-mx-1">
              {tasks.map((t) => (
                <Row key={t.id} t={t} compact={compact} />
              ))}
            </ul>
          </SortableContext>
        </DndContext>
      )}
      <InlineAdd
        className="mt-3"
        placeholder="Adicionar tarefa…"
        onAdd={(title) =>
          update((d) => void d.tasks.push({ id: uid(), title, date, priority: 2, done: false, kind: 'tarefa', order: tasks.length, createdAt: Date.now() }))
        }
      />
    </div>
  )
}

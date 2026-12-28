import { DndContext, PointerSensor, TouchSensor, useDraggable, useDroppable, useSensor, useSensors, type DragEndEvent } from '@dnd-kit/core'
import { ArrowLeft, CalendarDays, Pencil, Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { Button, Check, ColorPick, Empty, Field, IconButton, InlineAdd, Modal, PageHeader, Progress, toast } from '@/components/ui'
import { daysUntil, fmt } from '@/lib/dates'
import { chart, confetti, cx, pct, uid } from '@/lib/util'
import { useStore } from '@/store'
import type { KanbanCard, KanbanCol, Project } from '@/store/types'

const COLS: { id: KanbanCol; name: string }[] = [
  { id: 'todo', name: 'A fazer' },
  { id: 'doing', name: 'Fazendo' },
  { id: 'done', name: 'Feito' },
]

function ProjectForm({ initial, onClose }: { initial?: Project; onClose: () => void }) {
  const update = useStore((s) => s.update)
  const [p, setP] = useState<Project>(initial ?? { id: uid(), name: '', emoji: '✨', color: 0, cards: [] })
  const save = () => {
    if (!p.name.trim()) return
    update((d) => {
      const i = d.projects.findIndex((x) => x.id === p.id)
      if (i >= 0) d.projects[i] = p
      else d.projects.push(p)
    })
    onClose()
  }
  return (
    <Modal open onClose={onClose} title={initial ? 'Editar projeto' : 'Novo projeto'} footer={<Button onClick={save}>Salvar</Button>}>
      <div className="space-y-4">
        <div className="grid grid-cols-[80px_1fr] gap-3">
          <Field label="Emoji" value={p.emoji} onChange={(e) => setP({ ...p, emoji: e.target.value })} />
          <Field label="Nome" autoFocus value={p.name} onChange={(e) => setP({ ...p, name: e.target.value })} placeholder="ex.: Reforma do quarto" />
        </div>
        <Field label="Prazo" type="date" value={p.due ?? ''} onChange={(e) => setP({ ...p, due: e.target.value || undefined })} />
        <div>
          <p className="mb-2 text-xs font-medium text-muted">Cor</p>
          <ColorPick value={p.color} onChange={(color) => setP({ ...p, color })} />
        </div>
      </div>
    </Modal>
  )
}

function CardItem({ c, onOpen }: { c: KanbanCard; onOpen: () => void }) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({ id: c.id })
  const done = c.subtasks.filter((s) => s.done).length
  return (
    <div
      ref={setNodeRef}
      {...attributes}
      {...listeners}
      style={transform ? { transform: `translate(${transform.x}px, ${transform.y}px)` } : undefined}
      onClick={onOpen}
      className={cx('cursor-grab touch-none rounded-2xl bg-surface-strong p-3 text-sm shadow-[0_8px_18px_-14px_var(--shadow)] transition active:cursor-grabbing', isDragging && 'z-20 rotate-2 shadow-xl')}
    >
      <p className={cx('font-medium', c.col === 'done' && 'text-muted line-through')}>{c.title}</p>
      <div className="mt-1.5 flex items-center gap-3 text-[11px] text-muted">
        {c.due && (
          <span className={cx('flex items-center gap-1', daysUntil(c.due) < 0 && c.col !== 'done' && 'text-red-600')}>
            <CalendarDays className="size-3" /> {fmt(c.due, 'd MMM')}
          </span>
        )}
        {c.subtasks.length > 0 && (
          <span>
            {done}/{c.subtasks.length} passos
          </span>
        )}
      </div>
    </div>
  )
}

function Column({ project, col }: { project: Project; col: (typeof COLS)[number] }) {
  const update = useStore((s) => s.update)
  const { setNodeRef, isOver } = useDroppable({ id: col.id })
  const [open, setOpen] = useState<string | null>(null)
  const cards = project.cards.filter((c) => c.col === col.id)
  const card = project.cards.find((c) => c.id === open)
  const setCard = (fn: (c: KanbanCard) => void) => update((d) => fn(d.projects.find((p) => p.id === project.id)!.cards.find((c) => c.id === open)!))
  return (
    <div ref={setNodeRef} className={cx('glass flex min-h-64 flex-col rounded-[24px] p-3', isOver && 'ring-2 ring-accent')}>
      <p className="mb-3 flex items-center justify-between px-1 text-sm font-medium">
        {col.name} <span className="rounded-full bg-surface-strong px-2 text-xs text-muted">{cards.length}</span>
      </p>
      <div className="flex-1 space-y-2">
        {cards.map((c) => (
          <CardItem key={c.id} c={c} onOpen={() => setOpen(c.id)} />
        ))}
      </div>
      {col.id === 'todo' && (
        <InlineAdd className="mt-3" placeholder="Novo cartão" onAdd={(title) => update((d) => void d.projects.find((p) => p.id === project.id)!.cards.push({ id: uid(), title, col: 'todo', subtasks: [] }))} />
      )}
      {card && (
        <Modal
          open
          onClose={() => setOpen(null)}
          title="Cartão"
          footer={
            <Button
              variant="danger"
              icon={<Trash2 />}
              onClick={() => {
                update((d) => {
                  const p = d.projects.find((p) => p.id === project.id)!
                  p.cards = p.cards.filter((c) => c.id !== card.id)
                })
                setOpen(null)
              }}
            >
              Excluir
            </Button>
          }
        >
          <div className="space-y-4">
            <Field label="Título" value={card.title} onChange={(e) => setCard((c) => void (c.title = e.target.value))} />
            <Field label="Prazo" type="date" value={card.due ?? ''} onChange={(e) => setCard((c) => void (c.due = e.target.value || undefined))} />
            <div>
              <p className="mb-1 text-xs font-medium text-muted">Subtarefas</p>
              {card.subtasks.map((s) => (
                <div key={s.id} className="flex items-center gap-3 py-1.5">
                  <Check checked={s.done} label={s.title} onChange={(v) => setCard((c) => void (c.subtasks.find((x) => x.id === s.id)!.done = v))} />
                  <span className={cx('flex-1 text-sm', s.done && 'text-muted line-through')}>{s.title}</span>
                  <button aria-label="Remover" onClick={() => setCard((c) => void (c.subtasks = c.subtasks.filter((x) => x.id !== s.id)))}>
                    <Trash2 className="size-3.5 text-muted" />
                  </button>
                </div>
              ))}
              <InlineAdd className="mt-2" placeholder="Nova subtarefa" onAdd={(title) => setCard((c) => void c.subtasks.push({ id: uid(), title, done: false }))} />
            </div>
          </div>
        </Modal>
      )}
    </div>
  )
}

export default function Projects() {
  const projects = useStore((s) => s.projects)
  const update = useStore((s) => s.update)
  const [openId, setOpenId] = useState<string | null>(null)
  const [form, setForm] = useState<Project | 'new' | null>(null)
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }), useSensor(TouchSensor, { activationConstraint: { delay: 180, tolerance: 6 } }))
  const project = projects.find((p) => p.id === openId)

  if (project) {
    const prog = pct(project.cards.filter((c) => c.col === 'done').length, project.cards.length)
    const onEnd = (e: DragEndEvent) => {
      if (!e.over) return
      const col = e.over.id as KanbanCol
      update((d) => void (d.projects.find((p) => p.id === project.id)!.cards.find((c) => c.id === e.active.id)!.col = col))
      if (col === 'done') {
        const p = useStore.getState().projects.find((x) => x.id === project.id)!
        if (p.cards.every((c) => c.col === 'done')) confetti()
      }
    }
    return (
      <div>
        <Button variant="ghost" size="sm" icon={<ArrowLeft />} onClick={() => setOpenId(null)} className="mb-2 -ml-2">
          Projetos
        </Button>
        <PageHeader
          before={project.emoji}
          italic={project.name}
          subtitle={`${prog}% concluído${project.due ? ` · prazo ${fmt(project.due, "d 'de' MMMM")}` : ''}`}
          right={
            <div className="flex">
              <IconButton label="Editar projeto" onClick={() => setForm(project)}>
                <Pencil />
              </IconButton>
              <IconButton
                label="Excluir projeto"
                onClick={() => {
                  const snap = projects
                  update((d) => void (d.projects = d.projects.filter((p) => p.id !== project.id)))
                  setOpenId(null)
                  toast('Projeto excluído', () => update((d) => void (d.projects = snap)))
                }}
              >
                <Trash2 />
              </IconButton>
            </div>
          }
        />
        <Progress value={prog} className="mb-5" color={chart(project.color)} />
        <DndContext sensors={sensors} onDragEnd={onEnd}>
          <div className="grid gap-4 md:grid-cols-3">
            {COLS.map((c) => (
              <Column key={c.id} project={project} col={c} />
            ))}
          </div>
        </DndContext>
        {form && <ProjectForm initial={form === 'new' ? undefined : form} onClose={() => setForm(null)} />}
      </div>
    )
  }

  return (
    <div>
      <PageHeader before="Seus" italic="projetos" subtitle="Sonhos grandes, quebrados em cartões pequenos" right={<Button icon={<Plus />} onClick={() => setForm('new')}>Novo</Button>} />
      {projects.length === 0 ? (
        <Empty emoji="🗂️" title="Nenhum projeto ainda" text="Reforma, viagem, um negócio novo… comece pelo primeiro cartão." action={<Button onClick={() => setForm('new')}>Criar projeto</Button>} />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {projects.map((p) => {
            const prog = pct(p.cards.filter((c) => c.col === 'done').length, p.cards.length)
            return (
              <button key={p.id} onClick={() => setOpenId(p.id)} className="glass lift overflow-hidden rounded-[26px] text-left">
                <div className="grid h-24 place-items-center text-4xl" style={{ background: `linear-gradient(135deg, color-mix(in oklch, ${chart(p.color)} 60%, white), ${chart(p.color)})` }}>
                  {p.emoji}
                </div>
                <div className="p-5">
                  <p className="serif text-xl">{p.name}</p>
                  <p className="mt-0.5 text-xs text-muted">
                    {p.cards.length} cartões{p.due ? ` · até ${fmt(p.due, 'd MMM')}` : ''}
                  </p>
                  <div className="mt-3 flex items-center gap-3">
                    <Progress value={prog} color={chart(p.color)} />
                    <span className="text-xs font-medium">{prog}%</span>
                  </div>
                </div>
              </button>
            )
          })}
        </div>
      )}
      {form && <ProjectForm initial={form === 'new' ? undefined : form} onClose={() => setForm(null)} />}
    </div>
  )
}

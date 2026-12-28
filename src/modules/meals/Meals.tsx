import { DndContext, DragOverlay, PointerSensor, TouchSensor, useDraggable, useDroppable, useSensor, useSensors, type DragEndEvent, type DragStartEvent } from '@dnd-kit/core'
import { addDays } from 'date-fns'
import { ChevronLeft, ChevronRight, Clock, Copy, ShoppingBasket, Plus, Trash2, Users, X, CalendarRange, BookHeart, Pencil } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Button, Card, Check, Chip, Empty, Field, IconButton, InlineAdd, Modal, PageHeader, Photo, PhotoInput, TextArea, toast } from '@/components/ui'
import { fmt, iso, today, weekDays, weekStart, WEEKDAYS_SHORT } from '@/lib/dates'
import { cx, uid } from '@/lib/util'
import { useStore } from '@/store'
import { MEAL_SLOTS } from '@/store/selectors'
import type { MealSlot, Recipe } from '@/store/types'

const SECTIONS = ['Hortifrúti', 'Açougue', 'Frios', 'Padaria', 'Mercearia', 'Limpeza', 'Outros']

function RecipeBubble({ r, onOpen, draggable = true }: { r: Recipe; onOpen?: () => void; draggable?: boolean }) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({ id: `recipe:${r.id}`, disabled: !draggable })
  return (
    <button
      ref={setNodeRef}
      {...attributes}
      {...listeners}
      onClick={onOpen}
      className={cx('lift flex w-[104px] shrink-0 touch-none flex-col items-center gap-1.5 rounded-3xl p-2 text-center', isDragging && 'opacity-30')}
    >
      <span className="glass-strong grid size-[72px] place-items-center overflow-hidden rounded-full text-4xl shadow-[0_10px_20px_-12px_var(--shadow)]">
        {r.image ? <Photo src={r.image} className="size-full" /> : r.emoji}
      </span>
      <span className="line-clamp-2 text-[12.5px] leading-tight font-medium">{r.name}</span>
      <span className="text-[11px] text-muted">{r.minutes} min · {r.servings} porç.</span>
    </button>
  )
}

function Cell({ date, slot, onPick }: { date: string; slot: MealSlot; onPick: () => void }) {
  const s = useStore()
  const id = s.mealPlan[date]?.[slot]
  const r = s.recipes.find((x) => x.id === id)
  const { setNodeRef, isOver } = useDroppable({ id: `${date}|${slot}` })
  return (
    <div ref={setNodeRef} className={cx('group relative grid min-h-[78px] place-items-center rounded-2xl transition', isOver ? 'scale-105 bg-accent-soft ring-2 ring-accent' : r ? 'bg-surface-strong' : 'border border-dashed border-ink/10 hover:bg-surface')}>
      {r ? (
        <>
          <button onClick={onPick} className="flex flex-col items-center gap-0.5 p-1.5 text-center">
            <span className="text-2xl">{r.emoji}</span>
            <span className="line-clamp-2 text-[11px] leading-tight">{r.name}</span>
          </button>
          <button aria-label="Remover refeição" onClick={() => s.update((d) => void delete d.mealPlan[date]![slot])} className="absolute -top-1.5 -right-1.5 hidden size-5 place-items-center rounded-full bg-ink text-ink-contrast group-hover:grid">
            <X className="size-3" />
          </button>
        </>
      ) : (
        <button onClick={onPick} aria-label="Escolher receita" className="grid size-full place-items-center text-muted/40 hover:text-accent">
          <Plus className="size-4" />
        </button>
      )}
    </div>
  )
}

function RecipeForm({ initial, onClose }: { initial?: Recipe; onClose: () => void }) {
  const update = useStore((s) => s.update)
  const [r, setR] = useState<Recipe>(initial ?? { id: uid(), name: '', emoji: '🍽️', minutes: 20, servings: 2, ingredients: [], steps: '', tags: [] })
  const save = () => {
    if (!r.name.trim()) return
    update((d) => {
      const i = d.recipes.findIndex((x) => x.id === r.id)
      if (i >= 0) d.recipes[i] = r
      else d.recipes.push(r)
    })
    onClose()
  }
  return (
    <Modal open onClose={onClose} wide title={initial ? 'Editar receita' : 'Nova receita'} footer={<Button onClick={save}>Salvar receita</Button>}>
      <div className="space-y-4">
        <div className="flex items-center gap-4">
          <PhotoInput onPick={(image) => setR({ ...r, image })} className="glass-strong grid size-20 shrink-0 place-items-center overflow-hidden rounded-full text-4xl">
            {r.image ? <Photo src={r.image} className="size-full" /> : r.emoji}
          </PhotoInput>
          <p className="text-xs text-muted">Toque no círculo para colocar uma foto do prato, ou escolha um emoji abaixo.</p>
        </div>
        <div className="grid grid-cols-[80px_1fr] gap-3">
          <Field label="Emoji" value={r.emoji} onChange={(e) => setR({ ...r, emoji: e.target.value })} />
          <Field label="Nome" autoFocus value={r.name} onChange={(e) => setR({ ...r, name: e.target.value })} placeholder="ex.: Bolo de cenoura" />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Tempo (min)" type="number" min={1} value={r.minutes} onChange={(e) => setR({ ...r, minutes: Number(e.target.value) })} />
          <Field label="Porções" type="number" min={1} value={r.servings} onChange={(e) => setR({ ...r, servings: Number(e.target.value) })} />
        </div>
        <div>
          <p className="mb-2 text-xs font-medium text-muted">Ingredientes</p>
          <div className="space-y-2">
            {r.ingredients.map((g, i) => (
              <div key={i} className="grid grid-cols-[1fr_100px_130px_auto] gap-2">
                <input className="h-10 rounded-xl bg-surface-strong px-3 text-sm" value={g.name} placeholder="Ingrediente" onChange={(e) => setR({ ...r, ingredients: r.ingredients.map((x, k) => (k === i ? { ...x, name: e.target.value } : x)) })} />
                <input className="h-10 rounded-xl bg-surface-strong px-3 text-sm" value={g.qty} placeholder="Qtd." onChange={(e) => setR({ ...r, ingredients: r.ingredients.map((x, k) => (k === i ? { ...x, qty: e.target.value } : x)) })} />
                <select className="h-10 rounded-xl bg-surface-strong px-2 text-sm" value={g.section} onChange={(e) => setR({ ...r, ingredients: r.ingredients.map((x, k) => (k === i ? { ...x, section: e.target.value } : x)) })}>
                  {SECTIONS.map((s) => <option key={s}>{s}</option>)}
                </select>
                <IconButton label="Remover ingrediente" onClick={() => setR({ ...r, ingredients: r.ingredients.filter((_, k) => k !== i) })}>
                  <Trash2 />
                </IconButton>
              </div>
            ))}
          </div>
          <Button size="sm" variant="secondary" className="mt-2" icon={<Plus />} onClick={() => setR({ ...r, ingredients: [...r.ingredients, { name: '', qty: '', section: 'Mercearia' }] })}>
            Ingrediente
          </Button>
        </div>
        <TextArea label="Modo de preparo (um passo por linha)" value={r.steps} onChange={(e) => setR({ ...r, steps: e.target.value })} />
        <Field label="Tags (vírgula)" defaultValue={r.tags.join(', ')} onBlur={(e) => setR({ ...r, tags: e.target.value.split(',').map((t) => t.trim()).filter(Boolean) })} placeholder="rápida, fit, kids" />
      </div>
    </Modal>
  )
}

export default function Meals() {
  const s = useStore()
  const { update } = s
  const [ref, setRef] = useState(() => weekStart())
  const days = weekDays(ref)
  const [dragging, setDragging] = useState<Recipe | null>(null)
  const [picker, setPicker] = useState<{ date: string; slot: MealSlot } | null>(null)
  const [view, setView] = useState<Recipe | null>(null)
  const [form, setForm] = useState<Recipe | 'new' | null>(null)
  const [tagFilter, setTagFilter] = useState<string | null>(null)
  const [showSnack, setShowSnack] = useState(false)
  const slots = MEAL_SLOTS.filter((x) => x.id !== 'lanche' || showSnack)
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 8 } }), useSensor(TouchSensor, { activationConstraint: { delay: 200, tolerance: 8 } }))
  const allTags = [...new Set(s.recipes.flatMap((r) => r.tags))]
  const recipes = s.recipes.filter((r) => !tagFilter || r.tags.includes(tagFilter))

  const onStart = (e: DragStartEvent) => setDragging(s.recipes.find((r) => `recipe:${r.id}` === e.active.id) ?? null)
  const onEnd = (e: DragEndEvent) => {
    setDragging(null)
    if (!e.over) return
    const [date, slot] = String(e.over.id).split('|') as [string, MealSlot]
    const rid = String(e.active.id).replace('recipe:', '')
    update((d) => void ((d.mealPlan[date] ??= {})[slot] = rid))
  }
  const plan = (date: string, slot: MealSlot, rid: string) => update((d) => void ((d.mealPlan[date] ??= {})[slot] = rid))

  // lista de compras: soma ingredientes da semana
  const shopping = useMemo(() => {
    const map = new Map<string, { name: string; qty: string[]; section: string }>()
    days.forEach((d) => {
      const p = s.mealPlan[iso(d)] ?? {}
      Object.values(p).forEach((rid) => {
        const r = s.recipes.find((x) => x.id === rid)
        r?.ingredients.forEach((g) => {
          const k = g.name.trim().toLowerCase()
          if (!k) return
          const cur = map.get(k) ?? { name: g.name, qty: [], section: g.section }
          if (g.qty) cur.qty.push(g.qty)
          map.set(k, cur)
        })
      })
    })
    return [...map.values()]
  }, [s.mealPlan, s.recipes, days])

  const bySection = SECTIONS.map((sec) => ({
    sec,
    auto: shopping.filter((x) => x.section === sec),
    manual: s.shopping.filter((x) => x.section === sec),
  })).filter((g) => g.auto.length || g.manual.length)

  const copyList = async () => {
    const lines = ['🛒 Lista de compras', '']
    bySection.forEach((g) => {
      lines.push(`*${g.sec}*`)
      g.auto.filter((x) => !s.shoppingChecked[x.name.toLowerCase()]).forEach((x) => lines.push(`- ${x.name}${x.qty.length ? ` (${x.qty.join(' + ')})` : ''}`))
      g.manual.filter((x) => !x.done).forEach((x) => lines.push(`- ${x.name}`))
      lines.push('')
    })
    await navigator.clipboard.writeText(lines.join('\n'))
    toast('Lista copiada! Cole no WhatsApp 💬')
  }

  const lastWeek = weekDays(addDays(ref, -7))
  const repeatLast = () =>
    update((d) => {
      lastWeek.forEach((ld, i) => {
        const src = d.mealPlan[iso(ld)]
        if (src) d.mealPlan[iso(days[i])] = { ...src }
      })
    })

  return (
    <div>
      <PageHeader before="Cardápio da" italic="semana" subtitle="Arraste uma receita para um dia, ou toque num espaço para escolher" />
      <DndContext sensors={sensors} onDragStart={onStart} onDragEnd={onEnd} onDragCancel={() => setDragging(null)}>
        <Card
          icon={<BookHeart />}
          before="Suas"
          italic="receitas"
          subtitle={`${s.recipes.length} receitas · toque para ver, arraste para planejar`}
          action={<Button size="sm" icon={<Plus />} onClick={() => setForm('new')}>Receita</Button>}
        >
          {allTags.length > 0 && (
            <div className="no-scrollbar -mt-1 mb-3 flex gap-2 overflow-x-auto">
              <Chip active={!tagFilter} onClick={() => setTagFilter(null)}>Todas</Chip>
              {allTags.map((t) => <Chip key={t} active={tagFilter === t} onClick={() => setTagFilter(tagFilter === t ? null : t)}>{t}</Chip>)}
            </div>
          )}
          {recipes.length ? (
            <div className="no-scrollbar -mx-2 flex gap-1 overflow-x-auto px-1 pb-1">
              {recipes.map((r) => <RecipeBubble key={r.id} r={r} onOpen={() => setView(r)} />)}
            </div>
          ) : (
            <Empty emoji="🥗" title="Sua primeira receita" text="Cadastre as receitas da casa uma vez e reutilize sempre." action={<Button onClick={() => setForm('new')}>Adicionar receita</Button>} />
          )}
        </Card>

        <Card
          className="mt-5"
          icon={<CalendarRange />}
          before="Esta"
          italic="semana"
          subtitle={`${fmt(days[0], "d MMM")} — ${fmt(days[6], "d MMM")}`}
          action={
            <div className="flex items-center">
              <IconButton label="Semana anterior" onClick={() => setRef(addDays(ref, -7))}><ChevronLeft /></IconButton>
              <IconButton label="Próxima semana" onClick={() => setRef(addDays(ref, 7))}><ChevronRight /></IconButton>
            </div>
          }
        >
          <div className="mb-3 flex flex-wrap gap-2">
            <Chip active={showSnack} onClick={() => setShowSnack(!showSnack)}>🍎 Mostrar lanche</Chip>
            <Chip onClick={repeatLast}>↺ Repetir semana anterior</Chip>
            <Chip
              onClick={() => {
                if (!confirm('Limpar todas as refeições desta semana?')) return
                update((d) => days.forEach((x) => delete d.mealPlan[iso(x)]))
              }}
            >
              Limpar
            </Chip>
          </div>
          <div className="-mx-2 overflow-x-auto px-2">
            <div className="grid min-w-[640px] gap-2" style={{ gridTemplateColumns: '64px repeat(7, 1fr)' }}>
              <div />
              {days.map((d, i) => (
                <div key={i} className={cx('pb-1 text-center', iso(d) === today() && 'text-accent')}>
                  <p className="text-[11px] text-muted">{WEEKDAYS_SHORT[i]}</p>
                  <p className="serif text-lg">{d.getDate()}</p>
                </div>
              ))}
              {slots.map((slot) => (
                <div key={slot.id} className="contents">
                  <div className="flex items-center text-xs font-medium text-muted">{slot.name}</div>
                  {days.map((d) => (
                    <Cell key={iso(d) + slot.id} date={iso(d)} slot={slot.id} onPick={() => setPicker({ date: iso(d), slot: slot.id })} />
                  ))}
                </div>
              ))}
            </div>
          </div>
        </Card>
        <DragOverlay>
          {dragging && (
            <span className="glass-strong grid size-[76px] rotate-6 place-items-center rounded-full text-4xl shadow-2xl">{dragging.emoji}</span>
          )}
        </DragOverlay>
      </DndContext>

      <Card
        className="mt-5"
        icon={<ShoppingBasket />}
        before="Lista de"
        italic="compras"
        subtitle="Montada sozinha a partir do cardápio da semana"
        action={<Button size="sm" variant="secondary" icon={<Copy />} onClick={copyList}>Copiar</Button>}
      >
        {bySection.length === 0 ? (
          <p className="py-2 text-sm text-muted">Planeje refeições acima e os ingredientes aparecem aqui.</p>
        ) : (
          <div className="grid gap-x-8 gap-y-4 md:grid-cols-2 xl:grid-cols-3">
            {bySection.map((g) => (
              <div key={g.sec}>
                <p className="mb-1 text-xs font-semibold tracking-wide text-accent uppercase">{g.sec}</p>
                {g.auto.map((x) => {
                  const k = x.name.toLowerCase()
                  const on = !!s.shoppingChecked[k]
                  return (
                    <div key={k} className="flex items-center gap-3 py-1.5">
                      <Check size={22} checked={on} label={x.name} onChange={(v) => update((d) => void (d.shoppingChecked[k] = v))} />
                      <span className={cx('flex-1 text-sm', on && 'text-muted line-through')}>{x.name}</span>
                      <span className="text-xs text-muted">{x.qty.join(' + ')}</span>
                    </div>
                  )
                })}
                {g.manual.map((x) => (
                  <div key={x.id} className="group flex items-center gap-3 py-1.5">
                    <Check size={22} checked={x.done} label={x.name} onChange={(v) => update((d) => void (d.shopping.find((y) => y.id === x.id)!.done = v))} />
                    <span className={cx('flex-1 text-sm', x.done && 'text-muted line-through')}>{x.name}</span>
                    <button aria-label="Remover" className="opacity-0 group-hover:opacity-100" onClick={() => update((d) => void (d.shopping = d.shopping.filter((y) => y.id !== x.id)))}>
                      <Trash2 className="size-3.5 text-muted" />
                    </button>
                  </div>
                ))}
              </div>
            ))}
          </div>
        )}
        <div className="mt-4 flex flex-wrap gap-2">
          <InlineAdd className="min-w-60 flex-1" placeholder="Item avulso (ex.: papel-toalha)" onAdd={(name) => update((d) => void d.shopping.push({ id: uid(), name, section: /papel|sab[aã]o|detergente|limp|esponja|amaciante/i.test(name) ? 'Limpeza' : 'Outros', done: false }))} />
          <Button variant="ghost" size="sm" onClick={() => update((d) => { d.shoppingChecked = {}; d.shopping = d.shopping.filter((x) => !x.done) })}>
            Limpar marcados
          </Button>
        </div>
      </Card>

      {/* escolher receita para uma célula */}
      <Modal open={!!picker} onClose={() => setPicker(null)} title={picker ? <span>{MEAL_SLOTS.find((x) => x.id === picker.slot)?.name} de <em className="text-accent">{fmt(picker.date, 'EEEE')}</em></span> : ''}>
        <div className="grid grid-cols-3 gap-1 sm:grid-cols-4">
          {s.recipes.map((r) => (
            <div key={r.id} onClickCapture={() => { plan(picker!.date, picker!.slot, r.id); setPicker(null) }}>
              <RecipeBubble r={r} draggable={false} />
            </div>
          ))}
        </div>
        <Button variant="secondary" className="mt-4 w-full" icon={<Plus />} onClick={() => { setPicker(null); setForm('new') }}>Nova receita</Button>
      </Modal>

      {/* ver receita */}
      {view && (
        <Modal
          open
          wide
          onClose={() => setView(null)}
          title={view.name}
          footer={
            <>
              <Button variant="danger" icon={<Trash2 />} className="mr-auto" onClick={() => {
                const snap = useStore.getState()
                update((d) => { d.recipes = d.recipes.filter((x) => x.id !== view.id); Object.values(d.mealPlan).forEach((p) => Object.keys(p).forEach((k) => p[k as MealSlot] === view.id && delete p[k as MealSlot])) })
                setView(null)
                toast('Receita excluída', () => update((d) => { d.recipes = snap.recipes; d.mealPlan = snap.mealPlan }))
              }}>Excluir</Button>
              <Button variant="secondary" icon={<Pencil />} onClick={() => { setForm(view); setView(null) }}>Editar</Button>
            </>
          }
        >
          <div className="grid gap-6 md:grid-cols-[220px_1fr]">
            <div>
              <div className="glass-strong mx-auto grid aspect-square w-full max-w-[220px] place-items-center overflow-hidden rounded-full text-8xl">
                {view.image ? <Photo src={view.image} className="size-full" /> : view.emoji}
              </div>
              <div className="mt-4 flex justify-center gap-4 text-sm text-muted">
                <span className="flex items-center gap-1"><Clock className="size-4" />{view.minutes} min</span>
                <span className="flex items-center gap-1"><Users className="size-4" />{view.servings}</span>
              </div>
            </div>
            <div>
              <p className="serif mb-2 text-xl">Ingredientes</p>
              <ul className="mb-5 space-y-1 text-sm">
                {view.ingredients.map((g, i) => (
                  <li key={i} className="flex justify-between border-b border-ink/[0.06] py-1.5"><span>{g.name}</span><span className="text-muted">{g.qty}</span></li>
                ))}
              </ul>
              <p className="serif mb-2 text-xl">Modo de preparo</p>
              <ol className="space-y-2 text-sm">
                {view.steps.split('\n').filter(Boolean).map((st, i) => (
                  <li key={i} className="flex gap-3"><span className="serif text-accent">{i + 1}</span>{st}</li>
                ))}
              </ol>
            </div>
          </div>
        </Modal>
      )}
      {form && <RecipeForm initial={form === 'new' ? undefined : form} onClose={() => setForm(null)} />}
    </div>
  )
}

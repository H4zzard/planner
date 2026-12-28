import { DndContext, PointerSensor, TouchSensor, closestCenter, useSensor, useSensors, type DragEndEvent } from '@dnd-kit/core'
import { SortableContext, arrayMove, rectSortingStrategy, useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { Heart, ImagePlus, Timer, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { Button, Card, Chip, Empty, Field, Modal, PageHeader, Photo, PhotoInput, Progress, Select } from '@/components/ui'
import { ART_KEYS } from '@/data/art'
import { daysUntil, fmt } from '@/lib/dates'
import { confetti, cx, money, pct, uid } from '@/lib/util'
import { useStore } from '@/store'
import { AREAS } from '@/store/seed'
import type { AreaId, VisionItem } from '@/store/types'

function Tile({ v, big, onOpen }: { v: VisionItem; big: boolean; onOpen: () => void }) {
  const update = useStore((s) => s.update)
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: v.id })
  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={cx('group relative touch-none overflow-hidden rounded-[24px] shadow-[0_14px_30px_-20px_var(--shadow)]', big ? 'row-span-2' : '', isDragging && 'z-20 scale-[1.03] shadow-2xl')}
      {...attributes}
      {...listeners}
      onClick={onOpen}
    >
      <Photo src={v.image} className={cx('size-full transition duration-500 group-hover:scale-105', big ? 'min-h-[300px]' : 'min-h-[146px]')} emojiSize={big ? '4.5rem' : '3rem'} />
      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/45 to-transparent p-3 pt-10">
        <p className="serif text-lg leading-tight text-white drop-shadow">{v.caption}</p>
        <p className="text-[11px] text-white/80">{AREAS.find((a) => a.id === v.area)?.name}</p>
      </div>
      <button
        aria-label={v.fav ? 'Tirar dos favoritos' : 'Favoritar'}
        onPointerDown={(e) => e.stopPropagation()}
        onClick={(e) => { e.stopPropagation(); update((d) => void (d.vision.find((x) => x.id === v.id)!.fav = !v.fav)) }}
        className="absolute top-3 right-3 grid size-9 place-items-center rounded-full bg-white/80 backdrop-blur transition active:scale-90"
      >
        <Heart className={cx('size-4', v.fav ? 'fill-[var(--accent)] text-accent' : 'text-ink/60')} />
      </button>
    </div>
  )
}

export default function Vision() {
  const s = useStore()
  const { update } = s
  const [area, setArea] = useState<AreaId | null>(null)
  const [edit, setEdit] = useState<VisionItem | null>(null)
  const [cd, setCd] = useState(false)
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 8 } }), useSensor(TouchSensor, { activationConstraint: { delay: 220, tolerance: 6 } }))
  const items = s.vision.filter((v) => !area || v.area === area)
  const onEnd = (e: DragEndEvent) => {
    if (!e.over || e.active.id === e.over.id) return
    update((d) => {
      const ids = d.vision.map((v) => v.id)
      d.vision = arrayMove(d.vision, ids.indexOf(String(e.active.id)), ids.indexOf(String(e.over!.id)))
    })
  }
  const fund = s.funds.find((f) => f.id === s.countdown?.fundId)
  const exists = edit && s.vision.some((v) => v.id === edit.id)

  return (
    <div>
      <PageHeader
        before="Vision"
        italic="board"
        subtitle="Toque numa foto para editar, no coração para levar à sua tela Hoje"
        right={<PhotoInput className="focus-ring inline-flex h-11 items-center gap-2 rounded-full bg-ink px-5 text-sm font-medium text-ink-contrast" onPick={(image) => setEdit({ id: uid(), image, caption: '', area: area ?? 'crescimento', fav: true })}><ImagePlus className="size-4" /> Foto</PhotoInput>}
      />

      {s.countdown && daysUntil(s.countdown.date) >= 0 && (
        <Card className="mb-5" icon={<Timer />} before="Contagem" italic="regressiva" action={<Button size="sm" variant="ghost" onClick={() => setCd(true)}>Editar</Button>}>
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
            <p className="serif text-6xl leading-none">{daysUntil(s.countdown.date)}<span className="ml-2 text-xl text-muted">dias</span></p>
            <div className="flex-1">
              <p className="font-medium">até {s.countdown.title} · {fmt(s.countdown.date, "EEEE, d 'de' MMMM")}</p>
              {fund && (
                <>
                  <div className="mt-2 mb-1 flex justify-between text-xs text-muted"><span>{fund.emoji} {fund.name}</span><span>{money(fund.saved, false)} de {money(fund.goal, false)}</span></div>
                  <Progress value={pct(fund.saved, fund.goal)} />
                  <Button size="sm" className="mt-3" onClick={() => { update((d) => void (d.funds.find((f) => f.id === fund.id)!.saved += 50)); if (fund.saved + 50 >= fund.goal) confetti() }}>+ R$ 50 para a caixinha</Button>
                </>
              )}
            </div>
          </div>
        </Card>
      )}
      {!s.countdown && <Button variant="secondary" className="mb-5" icon={<Timer />} onClick={() => setCd(true)}>Criar contagem regressiva</Button>}

      <div className="no-scrollbar mb-4 flex gap-2 overflow-x-auto">
        <Chip active={!area} onClick={() => setArea(null)}>Todas</Chip>
        {AREAS.map((a, i) => <Chip key={a.id} color={i} active={area === a.id} onClick={() => setArea(area === a.id ? null : a.id)}>{a.name}</Chip>)}
      </div>

      {items.length === 0 ? (
        <Empty emoji="🖼️" title="Seu ano em imagens" text="Suba fotos do que você quer viver. Elas aparecem na sua tela Hoje." />
      ) : (
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onEnd}>
          <SortableContext items={items.map((v) => v.id)} strategy={rectSortingStrategy}>
            <div className="grid auto-rows-[146px] grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-4">
              {items.map((v, i) => <Tile key={v.id} v={v} big={i % 5 === 0} onOpen={() => setEdit(v)} />)}
            </div>
          </SortableContext>
        </DndContext>
      )}

      <p className="mt-6 mb-2 text-xs font-medium text-muted">Sem fotos agora? Use uma arte pronta:</p>
      <div className="no-scrollbar flex gap-2 overflow-x-auto pb-2">
        {ART_KEYS.map((k) => (
          <button key={k} onClick={() => setEdit({ id: uid(), image: `art:${k}`, caption: '', area: area ?? 'crescimento', fav: false })} className="size-16 shrink-0 overflow-hidden rounded-2xl" aria-label={`Arte ${k}`}>
            <Photo src={`art:${k}`} className="size-full" emojiSize="1.6rem" />
          </button>
        ))}
      </div>

      {edit && (
        <Modal open onClose={() => setEdit(null)} title={exists ? 'Editar imagem' : 'Nova imagem'} footer={
          <>
            {exists && <Button variant="danger" className="mr-auto" icon={<Trash2 />} onClick={() => { update((d) => void (d.vision = d.vision.filter((v) => v.id !== edit.id))); setEdit(null) }}>Excluir</Button>}
            <Button onClick={() => { update((d) => { const i = d.vision.findIndex((v) => v.id === edit.id); if (i >= 0) d.vision[i] = edit; else d.vision.unshift(edit) }); setEdit(null) }}>Salvar</Button>
          </>
        }>
          <Photo src={edit.image} className="mb-4 h-56 w-full rounded-3xl" emojiSize="5rem" />
          <div className="space-y-4">
            <Field label="Legenda" autoFocus value={edit.caption} onChange={(e) => setEdit({ ...edit, caption: e.target.value })} placeholder="ex.: Manhãs lentas" />
            <Select label="Área da vida" value={edit.area} onChange={(e) => setEdit({ ...edit, area: e.target.value as AreaId })} options={AREAS.map((a) => ({ value: a.id, label: a.name }))} />
            <PhotoInput onPick={(image) => setEdit({ ...edit, image })} className="text-sm text-accent underline">Trocar foto</PhotoInput>
          </div>
        </Modal>
      )}

      <Modal open={cd} onClose={() => setCd(false)} title="Contagem regressiva" footer={
        <>
          {s.countdown && <Button variant="ghost" className="mr-auto" onClick={() => { update((d) => void delete d.countdown); setCd(false) }}>Remover</Button>}
          <Button onClick={() => setCd(false)}>Pronto</Button>
        </>
      }>
        <div className="space-y-4">
          <Field label="Até o quê?" value={s.countdown?.title ?? ''} onChange={(e) => update((d) => void (d.countdown = { date: d.countdown?.date ?? fmt(new Date(Date.now() + 30 * 864e5), 'yyyy-MM-dd'), ...d.countdown, title: e.target.value }))} placeholder="ex.: Férias" />
          <Field label="Data" type="date" value={s.countdown?.date ?? ''} onChange={(e) => update((d) => void (d.countdown = { title: d.countdown?.title ?? 'Grande dia', ...d.countdown, date: e.target.value }))} />
          <Select label="Caixinha (opcional)" value={s.countdown?.fundId ?? ''} onChange={(e) => update((d) => { if (d.countdown) d.countdown.fundId = e.target.value || undefined })} options={[{ value: '', label: 'Nenhuma' }, ...s.funds.map((f) => ({ value: f.id, label: f.name }))]} />
        </div>
      </Modal>
    </div>
  )
}

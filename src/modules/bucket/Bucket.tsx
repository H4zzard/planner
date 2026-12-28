import { Plus, Sparkles } from 'lucide-react'
import { useState } from 'react'
import { Button, Chip, Empty, Field, Modal, PageHeader, Ring, Select, TextArea } from '@/components/ui'
import { fmt, today } from '@/lib/dates'
import { confetti, cx, pct, uid } from '@/lib/util'
import { useStore } from '@/store'
import type { BucketItem } from '@/store/types'

const STATUS = { sonho: 'Sonho', planejando: 'Planejando', realizado: 'Realizado' } as const

export default function Bucket() {
  const s = useStore()
  const { update } = s
  const [filter, setFilter] = useState<BucketItem['status'] | null>(null)
  const [edit, setEdit] = useState<BucketItem | null>(null)
  const done = s.bucket.filter((b) => b.status === 'realizado').length
  const list = s.bucket.filter((b) => !filter || b.status === filter).sort((a, b) => Number(a.status === 'realizado') - Number(b.status === 'realizado'))
  const blank = (): BucketItem => ({ id: uid(), title: '', emoji: '✨', status: 'sonho', year: s.profile.year })
  const exists = edit && s.bucket.some((b) => b.id === edit.id)
  const save = (b: BucketItem) => {
    const was = s.bucket.find((x) => x.id === b.id)?.status
    const item = b.status === 'realizado' && !b.doneDate ? { ...b, doneDate: today() } : b
    update((d) => { const i = d.bucket.findIndex((x) => x.id === b.id); if (i >= 0) d.bucket[i] = item; else d.bucket.push(item) })
    if (b.status === 'realizado' && was !== 'realizado') confetti()
  }

  return (
    <div>
      <PageHeader before="Bucket" italic="list" subtitle="Tudo o que você quer viver, um dia de cada vez" right={<Button icon={<Plus />} onClick={() => setEdit(blank())}>Sonho</Button>} />
      <div className="glass mb-5 flex items-center gap-5 rounded-[26px] p-5">
        <Ring value={pct(done, s.bucket.length)} size={88} stroke={8}><span className="serif text-xl">{done}</span></Ring>
        <div>
          <p className="serif text-2xl">{done} de {s.bucket.length} <em className="text-accent">realizados</em></p>
          <p className="text-sm text-muted">Cada sonho riscado vira memória aqui embaixo.</p>
        </div>
      </div>
      <div className="mb-4 flex flex-wrap gap-2">
        <Chip active={!filter} onClick={() => setFilter(null)}>Todos</Chip>
        {(Object.keys(STATUS) as BucketItem['status'][]).map((k) => <Chip key={k} active={filter === k} onClick={() => setFilter(filter === k ? null : k)}>{STATUS[k]}</Chip>)}
      </div>
      {list.length === 0 ? (
        <Empty emoji="🌠" title="Sonhe sem moderação" text="Ver a aurora boreal, aprender cerâmica, correr 5 km…" action={<Button onClick={() => setEdit(blank())}>Adicionar sonho</Button>} />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {list.map((b) => (
            <button key={b.id} onClick={() => setEdit(b)} className={cx('glass lift relative flex items-start gap-4 overflow-hidden rounded-[24px] p-5 text-left', b.status === 'realizado' && 'bg-accent-soft/40')}>
              <span className="text-4xl">{b.emoji}</span>
              <span className="min-w-0 flex-1">
                <span className={cx('serif block text-xl leading-tight', b.status === 'realizado' && 'line-through decoration-accent/50')}>{b.title}</span>
                <span className="mt-1 block text-xs text-muted">{STATUS[b.status]}{b.year && b.status !== 'realizado' ? ` · ${b.year}` : ''}{b.doneDate ? ` · ${fmt(b.doneDate, "d 'de' MMM yyyy")}` : ''}</span>
                {b.memory && <span className="mt-2 block text-sm italic text-ink/80">“{b.memory}”</span>}
              </span>
              {b.status === 'realizado' && <Sparkles className="absolute top-4 right-4 size-4 text-accent" />}
            </button>
          ))}
        </div>
      )}
      {edit && (
        <Modal open onClose={() => setEdit(null)} title={exists ? 'Sonho' : 'Novo sonho'} footer={
          <>
            {exists && <Button variant="danger" className="mr-auto" onClick={() => { update((d) => void (d.bucket = d.bucket.filter((x) => x.id !== edit.id))); setEdit(null) }}>Excluir</Button>}
            <Button onClick={() => { if (!edit.title.trim()) return; save(edit); setEdit(null) }}>Salvar</Button>
          </>
        }>
          <div className="space-y-4">
            <div className="grid grid-cols-[80px_1fr] gap-3">
              <Field label="Emoji" value={edit.emoji} onChange={(e) => setEdit({ ...edit, emoji: e.target.value })} />
              <Field label="Sonho" autoFocus value={edit.title} onChange={(e) => setEdit({ ...edit, title: e.target.value })} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Select label="Status" value={edit.status} onChange={(e) => setEdit({ ...edit, status: e.target.value as BucketItem['status'] })} options={Object.entries(STATUS).map(([value, label]) => ({ value, label }))} />
              <Field label="Quero fazer em" type="number" value={edit.year ?? ''} onChange={(e) => setEdit({ ...edit, year: Number(e.target.value) || undefined })} />
            </div>
            {edit.status === 'realizado' && (
              <>
                <Field label="Quando" type="date" value={edit.doneDate ?? today()} onChange={(e) => setEdit({ ...edit, doneDate: e.target.value })} />
                <TextArea label="Memória desse dia 💭" value={edit.memory ?? ''} onChange={(e) => setEdit({ ...edit, memory: e.target.value })} />
              </>
            )}
          </div>
        </Modal>
      )}
    </div>
  )
}

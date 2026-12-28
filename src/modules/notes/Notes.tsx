import { Pin, PinOff, Plus, Search, Trash2 } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Button, Chip, ColorPick, Empty, Field, IconButton, Modal, PageHeader, toast } from '@/components/ui'
import { fmt } from '@/lib/dates'
import { chart, cx, uid } from '@/lib/util'
import { useStore } from '@/store'
import type { Note } from '@/store/types'

/** Markdown leve: **negrito**, listas "- " e checklist "- [ ]". */
function Preview({ body, onToggle }: { body: string; onToggle?: (line: number) => void }) {
  return (
    <div className="space-y-1 text-sm text-ink/85">
      {body.split('\n').map((line, i) => {
        const bold = (s: string) => s.split(/(\*\*[^*]+\*\*)/g).map((p, k) => (p.startsWith('**') ? <b key={k}>{p.slice(2, -2)}</b> : p))
        const cb = line.match(/^- \[( |x)\] (.*)/i)
        if (cb)
          return (
            <label key={i} className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
              <input type="checkbox" checked={cb[1] !== ' '} onChange={() => onToggle?.(i)} className="accent-[var(--accent)]" />
              <span className={cb[1] !== ' ' ? 'text-muted line-through' : ''}>{bold(cb[2])}</span>
            </label>
          )
        if (line.startsWith('- ')) return <p key={i} className="flex gap-2"><span className="text-accent">•</span>{bold(line.slice(2))}</p>
        return line ? <p key={i}>{bold(line)}</p> : <div key={i} className="h-1" />
      })}
    </div>
  )
}

export default function Notes() {
  const notes = useStore((s) => s.notes)
  const update = useStore((s) => s.update)
  const [q, setQ] = useState('')
  const [tag, setTag] = useState<string | null>(null)
  const [open, setOpen] = useState<string | null>(null)
  const tags = useMemo(() => [...new Set(notes.flatMap((n) => n.tags))], [notes])
  const list = notes
    .filter((n) => (!tag || n.tags.includes(tag)) && (!q || (n.title + n.body).toLowerCase().includes(q.toLowerCase())))
    .sort((a, b) => Number(b.pinned) - Number(a.pinned) || b.updatedAt - a.updatedAt)
  const note = notes.find((n) => n.id === open)
  const set = (id: string, fn: (n: Note) => void) => update((d) => { const n = d.notes.find((x) => x.id === id)!; fn(n); n.updatedAt = Date.now() })
  const toggleLine = (n: Note, line: number) =>
    set(n.id, (x) => {
      const lines = x.body.split('\n')
      lines[line] = lines[line].replace(/^- \[( |x)\]/i, (m) => (m.includes('x') || m.includes('X') ? '- [ ]' : '- [x]'))
      x.body = lines.join('\n')
    })
  const create = () => {
    const id = uid()
    update((d) => void d.notes.unshift({ id, title: '', body: '', tags: tag ? [tag] : [], pinned: false, color: notes.length % 6, updatedAt: Date.now() }))
    setOpen(id)
  }

  return (
    <div>
      <PageHeader before="Minhas" italic="notas" subtitle="Ideias soltas, listas e lembretes — salvam sozinhas" right={<Button icon={<Plus />} onClick={create}>Nova</Button>} />
      <div className="mb-5 flex flex-wrap items-center gap-2">
        <label className="glass flex h-11 min-w-56 flex-1 items-center gap-2 rounded-full px-4 md:max-w-sm">
          <Search className="size-4 text-muted" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar nas notas" className="flex-1 bg-transparent text-sm outline-none" aria-label="Buscar nas notas" />
        </label>
        <Chip active={!tag} onClick={() => setTag(null)}>Todas</Chip>
        {tags.map((t) => (
          <Chip key={t} active={tag === t} onClick={() => setTag(tag === t ? null : t)}>#{t}</Chip>
        ))}
      </div>
      {list.length === 0 ? (
        <Empty emoji="📝" title="Nenhuma nota por aqui" text="Uma ideia, uma lista, uma senha do wi-fi da praia…" action={<Button onClick={create}>Escrever nota</Button>} />
      ) : (
        <div className="columns-1 gap-4 sm:columns-2 xl:columns-3 [&>*]:mb-4">
          {list.map((n) => (
            <article
              key={n.id}
              onClick={() => setOpen(n.id)}
              className="glass lift relative cursor-pointer break-inside-avoid overflow-hidden rounded-[24px] p-5"
              style={{ background: `linear-gradient(160deg, color-mix(in oklch, ${chart(n.color)} 22%, var(--surface)), var(--surface))` }}
            >
              <span className="absolute top-0 left-6 h-1 w-10 rounded-b-full" style={{ background: chart(n.color) }} />
              <div className="flex items-start gap-2">
                <h3 className="serif flex-1 text-lg leading-snug">{n.title || 'Sem título'}</h3>
                {n.pinned && <Pin className="size-4 text-accent" />}
              </div>
              <div className="mt-2 line-clamp-[10]">
                <Preview body={n.body} onToggle={(l) => toggleLine(n, l)} />
              </div>
              <p className="mt-3 flex flex-wrap gap-2 text-[11px] text-muted">
                {n.tags.map((t) => <span key={t}>#{t}</span>)}
                <span className="ml-auto">{fmt(new Date(n.updatedAt), "d MMM")}</span>
              </p>
            </article>
          ))}
        </div>
      )}
      {note && (
        <Modal
          open
          wide
          onClose={() => {
            if (!note.title && !note.body) update((d) => void (d.notes = d.notes.filter((x) => x.id !== note.id)))
            setOpen(null)
          }}
          title={
            <input value={note.title} autoFocus={!note.title} onChange={(e) => set(note.id, (n) => void (n.title = e.target.value))} placeholder="Título" className="w-full bg-transparent outline-none" aria-label="Título da nota" />
          }
          footer={
            <>
              <IconButton label={note.pinned ? 'Desafixar' : 'Fixar no topo'} onClick={() => set(note.id, (n) => void (n.pinned = !n.pinned))}>
                {note.pinned ? <PinOff /> : <Pin />}
              </IconButton>
              <div className="mr-auto ml-2"><ColorPick value={note.color} onChange={(c) => set(note.id, (n) => void (n.color = c))} /></div>
              <Button
                variant="danger"
                icon={<Trash2 />}
                onClick={() => {
                  const snap = notes
                  update((d) => void (d.notes = d.notes.filter((x) => x.id !== note.id)))
                  setOpen(null)
                  toast('Nota excluída', () => update((d) => void (d.notes = snap)))
                }}
              >
                Excluir
              </Button>
            </>
          }
        >
          <textarea
            value={note.body}
            onChange={(e) => set(note.id, (n) => void (n.body = e.target.value))}
            placeholder={'Escreva à vontade…\n\n- lista com traço\n- [ ] checklist\n**negrito**'}
            className={cx('min-h-[40vh] w-full resize-none bg-transparent text-[15px] leading-relaxed outline-none placeholder:text-muted/60')}
            aria-label="Texto da nota"
          />
          <Field key={note.id} label="Tags (separe por vírgula)" defaultValue={note.tags.join(', ')} onBlur={(e) => set(note.id, (n) => void (n.tags = e.target.value.split(',').map((t) => t.trim().replace(/^#/, '')).filter(Boolean)))} />
        </Modal>
      )}
    </div>
  )
}

import { motion } from 'framer-motion'
import { BookMarked, BookOpen, Library as LibIcon, Plus, Search, Star, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { Button, Card, Chip, ColorPick, Empty, Field, Modal, PageHeader, Progress, Ring, Select, Stepper, TextArea } from '@/components/ui'
import { fmt, today } from '@/lib/dates'
import { chart, confetti, cx, pct, uid } from '@/lib/util'
import { useStore } from '@/store'
import type { Book } from '@/store/types'

const STATUS = { quero: 'Quero ler', lendo: 'Lendo', lido: 'Lido', abandonado: 'Abandonado' } as const

function Spine({ b, i, onOpen }: { b: Book; i: number; onOpen: () => void }) {
  const h = 150 + ((b.pages * 7 + i * 13) % 50)
  const w = 30 + Math.min(18, Math.round(b.pages / 40))
  return (
    <motion.button
      onClick={onOpen}
      whileHover={{ y: -14, rotate: -2 }}
      whileTap={{ y: -40, scale: 1.05 }}
      transition={{ type: 'spring', stiffness: 300, damping: 18 }}
      className="relative flex shrink-0 items-center justify-center overflow-hidden rounded-t-[6px] rounded-b-[3px] shadow-[inset_-4px_0_8px_rgba(0,0,0,.12),inset_3px_0_4px_rgba(255,255,255,.35),0_6px_12px_-6px_rgba(0,0,0,.3)]"
      style={{ height: h, width: w, background: `linear-gradient(90deg, color-mix(in oklch, ${chart(b.color)} 80%, black 8%), ${chart(b.color)} 30%, color-mix(in oklch, ${chart(b.color)} 85%, white))` }}
      aria-label={`${b.title}, ${STATUS[b.status]}`}
    >
      <span className="absolute top-3 h-px w-3/5 bg-white/50" />
      <span className="absolute bottom-3 h-px w-3/5 bg-white/50" />
      <span className="serif line-clamp-1 max-h-[80%] text-[12px] text-white [writing-mode:vertical-rl] rotate-180 drop-shadow">{b.title}</span>
      {b.status === 'lendo' && <span className="absolute top-0 right-1.5 h-6 w-2 bg-accent" style={{ clipPath: 'polygon(0 0,100% 0,100% 100%,50% 75%,0 100%)' }} />}
    </motion.button>
  )
}

function BookModal({ initial, onClose }: { initial: Book; onClose: () => void }) {
  const s = useStore()
  const [b, setB] = useState(initial)
  const [q, setQ] = useState('')
  const [results, setResults] = useState<{ title: string; author: string; pages: number }[]>([])
  const exists = s.books.some((x) => x.id === b.id)
  const search = async () => {
    if (!q.trim()) return
    try {
      const r = await fetch(`https://www.googleapis.com/books/v1/volumes?q=${encodeURIComponent(q)}&maxResults=6&langRestrict=pt`)
      const j = await r.json()
      setResults((j.items ?? []).map((it: { volumeInfo: { title: string; authors?: string[]; pageCount?: number } }) => ({ title: it.volumeInfo.title, author: it.volumeInfo.authors?.join(', ') ?? '', pages: it.volumeInfo.pageCount ?? 250 })))
    } catch {
      setResults([])
    }
  }
  const save = () => {
    if (!b.title.trim()) return
    const was = s.books.find((x) => x.id === b.id)?.status
    const nb = { ...b, end: b.status === 'lido' && !b.end ? today() : b.end, start: b.status === 'lendo' && !b.start ? today() : b.start, current: b.status === 'lido' ? b.pages : b.current }
    s.update((d) => { const i = d.books.findIndex((x) => x.id === b.id); if (i >= 0) d.books[i] = nb; else d.books.push(nb) })
    if (nb.status === 'lido' && was !== 'lido') confetti()
    onClose()
  }
  return (
    <Modal open onClose={onClose} wide title={exists ? b.title : 'Novo livro'} footer={
      <>
        {exists && <Button variant="danger" className="mr-auto" icon={<Trash2 />} onClick={() => { s.update((d) => void (d.books = d.books.filter((x) => x.id !== b.id))); onClose() }}>Tirar da estante</Button>}
        <Button onClick={save}>Salvar</Button>
      </>
    }>
      <div className="space-y-4">
        {!exists && (
          <div>
            <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); search() }}>
              <label className="flex h-11 flex-1 items-center gap-2 rounded-full bg-surface-strong px-4 ring-1 ring-line">
                <Search className="size-4 text-muted" />
                <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar título ou autor (Google Livros)" className="flex-1 bg-transparent text-sm outline-none" aria-label="Buscar livro" />
              </label>
              <Button type="submit" variant="secondary">Buscar</Button>
            </form>
            {results.length > 0 && (
              <div className="mt-2 space-y-1">
                {results.map((r, i) => (
                  <button key={i} onClick={() => { setB({ ...b, ...r }); setResults([]) }} className="block w-full rounded-xl px-3 py-2 text-left text-sm hover:bg-surface-strong">
                    <b>{r.title}</b> <span className="text-muted">· {r.author} · {r.pages} p.</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
        <Field label="Título" value={b.title} onChange={(e) => setB({ ...b, title: e.target.value })} />
        <div className="grid grid-cols-[1fr_100px] gap-3">
          <Field label="Autor(a)" value={b.author} onChange={(e) => setB({ ...b, author: e.target.value })} />
          <Field label="Páginas" type="number" value={b.pages} onChange={(e) => setB({ ...b, pages: Number(e.target.value) })} />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Select label="Status" value={b.status} onChange={(e) => setB({ ...b, status: e.target.value as Book['status'] })} options={Object.entries(STATUS).map(([value, label]) => ({ value, label }))} />
          <div>
            <p className="mb-1.5 text-xs font-medium text-muted">Nota</p>
            <div className="flex h-11 items-center gap-1">
              {[1, 2, 3, 4, 5].map((n) => (
                <button key={n} aria-label={`${n} estrelas`} onClick={() => setB({ ...b, rating: b.rating === n ? 0 : n })}>
                  <Star className={cx('size-6', n <= b.rating ? 'fill-[var(--accent)] text-accent' : 'text-ink/20')} />
                </button>
              ))}
            </div>
          </div>
        </div>
        <div><p className="mb-1.5 text-xs font-medium text-muted">Cor da lombada</p><ColorPick value={b.color} onChange={(color) => setB({ ...b, color })} /></div>
        <TextArea label="Frases favoritas (uma por linha)" value={b.quotes.join('\n')} onChange={(e) => setB({ ...b, quotes: e.target.value.split('\n') })} />
        {(b.start || b.end) && <p className="text-xs text-muted">{b.start && `Comecei em ${fmt(b.start, "d 'de' MMM")}`}{b.end && ` · terminei em ${fmt(b.end, "d 'de' MMM")}`}</p>}
      </div>
    </Modal>
  )
}

export default function Library() {
  const s = useStore()
  const { update } = s
  const [filter, setFilter] = useState<Book['status'] | null>(null)
  const [open, setOpen] = useState<Book | null>(null)
  const year = String(new Date().getFullYear())
  const reading = s.books.filter((b) => b.status === 'lendo')
  const [curId, setCurId] = useState<string | null>(null)
  const current = reading.find((b) => b.id === curId) ?? reading[0]
  const finishedYear = s.books.filter((b) => b.status === 'lido' && (b.end ?? '').startsWith(year))
  const pagesYear = finishedYear.reduce((a, b) => a + b.pages, 0) + reading.reduce((a, b) => a + b.current, 0)
  const shelf = s.books.filter((b) => !filter || b.status === filter)
  const blank = (): Book => ({ id: uid(), title: '', author: '', color: s.books.length % 6, pages: 250, current: 0, status: 'quero', rating: 0, quotes: [] })
  const lidos = s.books.filter((b) => b.status === 'lido').length

  return (
    <div>
      <PageHeader before="Na minha" italic="estante" subtitle={`${lidos} lidos · ${reading.length} abertos · ${s.books.filter((b) => b.status === 'quero').length} na fila`} right={<Button icon={<Plus />} onClick={() => setOpen(blank())}>Livro</Button>} />

      <Card icon={<LibIcon />} before="A" italic="estante" subtitle="Toque num livro para tirá-lo da estante">
        <div className="mb-3 flex flex-wrap gap-2">
          <Chip active={!filter} onClick={() => setFilter(null)}>Todos</Chip>
          {(Object.keys(STATUS) as Book['status'][]).map((k) => <Chip key={k} active={filter === k} onClick={() => setFilter(filter === k ? null : k)}>{STATUS[k]}</Chip>)}
        </div>
        {shelf.length === 0 ? (
          <Empty emoji="📚" title="Estante vazia" text="Adicione o livro que está na sua cabeceira." />
        ) : (
          <div className="relative">
            <div className="no-scrollbar flex min-h-[210px] items-end gap-1.5 overflow-x-auto px-3 pt-8">
              {shelf.map((b, i) => <Spine key={b.id} b={b} i={i} onOpen={() => setOpen(b)} />)}
              <span className="ml-2 shrink-0 self-end text-3xl">🪴</span>
            </div>
            <div className="h-3 rounded-full bg-[linear-gradient(180deg,color-mix(in_oklch,var(--chart-2)_45%,white),color-mix(in_oklch,var(--chart-2)_60%,black_10%))] shadow-[0_10px_16px_-8px_rgba(0,0,0,.35)]" />
          </div>
        )}
      </Card>

      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <Card icon={<BookOpen />} before="Lendo" italic="agora" subtitle="Segure o + para avançar mais rápido">
          {!current ? (
            <Empty emoji="📖" title="Nenhum livro aberto" text="Mude o status de um livro para “Lendo”." />
          ) : (
            <>
              {reading.length > 1 && <div className="mb-3 flex flex-wrap gap-2">{reading.map((b) => <Chip key={b.id} active={b.id === current.id} onClick={() => setCurId(b.id)}>{b.title}</Chip>)}</div>}
              <p className="serif text-2xl">{current.title}</p>
              <p className="text-sm text-muted">{current.author}</p>
              <div className="my-5 flex items-center gap-5">
                <Ring value={pct(current.current, current.pages)} size={96} stroke={8} color={chart(current.color)}>
                  <span className="serif text-xl">{pct(current.current, current.pages)}%</span>
                </Ring>
                <div className="flex-1">
                  <p className="serif text-5xl leading-none">{current.current}</p>
                  <p className="text-xs text-muted">de {current.pages} páginas</p>
                </div>
              </div>
              <Stepper hold value={current.current} min={0} max={current.pages} onChange={(v) => {
                update((d) => { const b = d.books.find((x) => x.id === current.id)!; b.current = v; if (v >= b.pages) { b.status = 'lido'; b.end = today() } })
                if (v >= current.pages) confetti()
              }}>página atual</Stepper>
            </>
          )}
        </Card>

        <Card icon={<BookMarked />} before="Ano de" italic="leitura" subtitle={`Meta: ${s.profile.readingGoal} livros em ${year}`}>
          <div className="flex items-center gap-6">
            <Ring value={pct(finishedYear.length, s.profile.readingGoal)} size={130} stroke={10}>
              <div><p className="serif text-3xl">{finishedYear.length}</p><p className="text-[11px] text-muted">de {s.profile.readingGoal}</p></div>
            </Ring>
            <div className="grid flex-1 grid-cols-2 gap-3">
              <div className="rounded-2xl bg-surface-strong/70 p-4"><p className="serif text-3xl">{pagesYear.toLocaleString('pt-BR')}</p><p className="text-xs text-muted">páginas</p></div>
              <div className="rounded-2xl bg-surface-strong/70 p-4"><p className="serif text-3xl">{finishedYear.length}</p><p className="text-xs text-muted">terminados</p></div>
            </div>
          </div>
          <div className="mt-5">
            <Stepper value={s.profile.readingGoal} min={1} max={200} onChange={(v) => update((d) => void (d.profile.readingGoal = v))}>meta do ano</Stepper>
          </div>
          {s.books.flatMap((b) => b.quotes.filter(Boolean).map((q) => ({ q, b }))).slice(0, 1).map(({ q, b }) => (
            <blockquote key={q} className="serif mt-5 border-l-2 border-accent pl-4 text-lg italic">“{q}”<span className="mt-1 block font-sans text-xs not-italic text-muted">— {b.title}</span></blockquote>
          ))}
          <Progress value={pct(finishedYear.length, s.profile.readingGoal)} className="mt-5" />
        </Card>
      </div>
      {open && <BookModal initial={open} onClose={() => setOpen(null)} />}
    </div>
  )
}

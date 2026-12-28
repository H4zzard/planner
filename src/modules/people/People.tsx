import { Cake, Gift, HeartHandshake, MessageCircleHeart, Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { Button, Card, Chip, ColorPick, Empty, Field, IconButton, Modal, PageHeader, Photo, PhotoInput, Select, TextArea } from '@/components/ui'
import { daysUntil, fmt, nextBirthday, today } from '@/lib/dates'
import { chart, cx, money, parseMoney, uid } from '@/lib/util'
import { useStore } from '@/store'
import type { Person } from '@/store/types'

const REL = { familia: 'Família', amigas: 'Amigas', trabalho: 'Trabalho', outros: 'Outros' } as const

function Avatar({ p, size = 48 }: { p: Person; size?: number }) {
  return p.photo ? (
    <span className="block shrink-0 overflow-hidden rounded-full" style={{ width: size, height: size }}><Photo src={p.photo} className="size-full" /></span>
  ) : (
    <span className="grid shrink-0 place-items-center rounded-full font-semibold text-white" style={{ width: size, height: size, background: chart(p.color), fontSize: size * 0.38 }}>
      {p.name.split(' ').map((x) => x[0]).slice(0, 2).join('').toUpperCase()}
    </span>
  )
}

function PersonModal({ initial, onClose }: { initial: Person; onClose: () => void }) {
  const s = useStore()
  const [p, setP] = useState(initial)
  const exists = s.people.some((x) => x.id === p.id)
  const [bd, setBd] = useState(() => {
    if (!p.birthday) return { d: '', m: '', y: '' }
    const parts = p.birthday.split('-')
    return parts.length === 3 ? { y: parts[0], m: parts[1], d: parts[2] } : { y: '', m: parts[0], d: parts[1] }
  })
  const save = () => {
    if (!p.name.trim()) return
    const birthday = bd.d && bd.m ? `${bd.y ? bd.y + '-' : ''}${bd.m.padStart(2, '0')}-${bd.d.padStart(2, '0')}` : undefined
    s.update((d) => { const i = d.people.findIndex((x) => x.id === p.id); const np = { ...p, birthday }; if (i >= 0) d.people[i] = np; else d.people.push(np) })
    onClose()
  }
  return (
    <Modal open onClose={onClose} wide title={exists ? p.name : 'Nova pessoa'} footer={
      <>
        {exists && <Button variant="danger" className="mr-auto" onClick={() => { s.update((d) => void (d.people = d.people.filter((x) => x.id !== p.id))); onClose() }}>Excluir</Button>}
        <Button onClick={save}>Salvar</Button>
      </>
    }>
      <div className="space-y-4">
        <div className="flex items-center gap-4">
          <PhotoInput onPick={(photo) => setP({ ...p, photo })}><Avatar p={p.name ? p : { ...p, name: '?' }} size={64} /></PhotoInput>
          <div className="flex-1 space-y-2">
            <Field autoFocus={!exists} label="Nome" value={p.name} onChange={(e) => setP({ ...p, name: e.target.value })} />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Select label="Relação" value={p.relation} onChange={(e) => setP({ ...p, relation: e.target.value as Person['relation'] })} options={Object.entries(REL).map(([value, label]) => ({ value, label }))} />
          <div>
            <p className="mb-1.5 text-xs font-medium text-muted">Aniversário</p>
            <div className="grid grid-cols-3 gap-1.5">
              <input inputMode="numeric" placeholder="dia" value={bd.d} onChange={(e) => setBd({ ...bd, d: e.target.value.slice(0, 2) })} className="h-11 rounded-2xl bg-surface-strong px-2 text-center text-sm ring-1 ring-line" aria-label="Dia" />
              <input inputMode="numeric" placeholder="mês" value={bd.m} onChange={(e) => setBd({ ...bd, m: e.target.value.slice(0, 2) })} className="h-11 rounded-2xl bg-surface-strong px-2 text-center text-sm ring-1 ring-line" aria-label="Mês" />
              <input inputMode="numeric" placeholder="ano" value={bd.y} onChange={(e) => setBd({ ...bd, y: e.target.value.slice(0, 4) })} className="h-11 rounded-2xl bg-surface-strong px-2 text-center text-sm ring-1 ring-line" aria-label="Ano (opcional)" />
            </div>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Select label="Falar com ela(e) a cada" value={p.contactEvery} onChange={(e) => setP({ ...p, contactEvery: Number(e.target.value) })} options={[1, 3, 7, 14, 30, 60].map((n) => ({ value: n, label: n === 1 ? 'todo dia' : `${n} dias` }))} />
          <div><p className="mb-1.5 text-xs font-medium text-muted">Cor</p><ColorPick value={p.color} onChange={(color) => setP({ ...p, color })} /></div>
        </div>
        <TextArea label="Do que gosta (comida, tamanho, hobbies…)" value={p.likes} onChange={(e) => setP({ ...p, likes: e.target.value })} />
        <div>
          <p className="mb-2 text-xs font-medium text-muted">Ideias de presente 🎁</p>
          {p.gifts.map((g) => (
            <div key={g.id} className="flex items-center gap-2 py-1 text-sm">
              <span className="flex-1">{g.link ? <a href={g.link} target="_blank" rel="noreferrer" className="underline">{g.title}</a> : g.title}</span>
              {g.price ? <span className="text-muted">{money(g.price, false)}</span> : null}
              <button aria-label="Remover" onClick={() => setP({ ...p, gifts: p.gifts.filter((x) => x.id !== g.id) })}><Trash2 className="size-3.5 text-muted" /></button>
            </div>
          ))}
          <form className="mt-2 grid grid-cols-[1fr_80px_1fr_auto] gap-2" onSubmit={(e) => {
            e.preventDefault(); e.stopPropagation()
            const f = e.currentTarget
            const g = (n: string) => (f.elements.namedItem(n) as HTMLInputElement).value.trim()
            if (!g('t')) return
            setP({ ...p, gifts: [...p.gifts, { id: uid(), title: g('t'), price: parseMoney(g('p')) || undefined, link: g('l') || undefined }] })
            f.reset()
          }}>
            <input name="t" placeholder="Presente" className="h-10 min-w-0 rounded-full bg-surface-strong px-3 text-sm ring-1 ring-line" aria-label="Presente" />
            <input name="p" placeholder="R$" className="h-10 rounded-full bg-surface-strong px-3 text-sm ring-1 ring-line" aria-label="Preço" />
            <input name="l" placeholder="link (opcional)" className="h-10 min-w-0 rounded-full bg-surface-strong px-3 text-sm ring-1 ring-line" aria-label="Link" />
            <IconButton label="Adicionar presente" type="submit" className="bg-accent-soft text-accent"><Plus /></IconButton>
          </form>
        </div>
        <TextArea label="Anotações" value={p.notes} onChange={(e) => setP({ ...p, notes: e.target.value })} placeholder="Datas importantes, nomes dos filhos, o que conversamos…" />
      </div>
    </Modal>
  )
}

export default function People() {
  const s = useStore()
  const { update } = s
  const [rel, setRel] = useState<string | null>(null)
  const [open, setOpen] = useState<Person | null>(null)
  const t = today()
  const blank = (): Person => ({ id: uid(), name: '', relation: 'amigas', color: s.people.length % 6, gifts: [], likes: '', notes: '', contactEvery: 14 })
  const bdays = s.people.filter((p) => p.birthday).map((p) => ({ p, ...nextBirthday(p.birthday!) })).sort((a, b) => a.days - b.days)
  const missing = s.people.map((p) => ({ p, since: p.lastContact ? -daysUntil(p.lastContact) : 999 })).filter((x) => x.since >= x.p.contactEvery).sort((a, b) => b.since / b.p.contactEvery - a.since / a.p.contactEvery)
  const list = s.people.filter((p) => !rel || p.relation === rel)

  return (
    <div>
      <PageHeader before="Minhas" italic="pessoas" subtitle="Quem faz sua vida mais bonita" right={<Button icon={<Plus />} onClick={() => setOpen(blank())}>Pessoa</Button>} />
      {s.people.length === 0 ? (
        <Empty emoji="💞" title="Comece pelas suas pessoas" text="Aniversários, ideias de presente e aquele lembrete de mandar um oi." action={<Button onClick={() => setOpen(blank())}>Adicionar pessoa</Button>} />
      ) : (
        <>
          <div className="grid gap-5 lg:grid-cols-2">
            <Card icon={<Cake />} before="Próximos" italic="aniversários" subtitle="Nunca mais esquecer 🎂">
              {bdays.slice(0, 5).map(({ p, days, age, date }) => (
                <button key={p.id} onClick={() => setOpen(p)} className="flex w-full items-center gap-3 border-b border-ink/[0.06] py-2.5 text-left last:border-0">
                  <Avatar p={p} size={40} />
                  <span className="flex-1">
                    <span className="block font-medium">{p.name}</span>
                    <span className="text-xs text-muted">{fmt(date, "d 'de' MMMM")}{age ? ` · faz ${age}` : ''}{p.gifts.length ? ` · ${p.gifts.length} ideia(s) de presente` : ''}</span>
                  </span>
                  <span className={cx('rounded-full px-3 py-1 text-xs font-medium', days <= 7 ? 'bg-accent text-accent-contrast' : 'bg-surface-strong text-muted')}>{days === 0 ? 'hoje 🎉' : `${days} dias`}</span>
                </button>
              ))}
              {bdays.length === 0 && <p className="text-sm text-muted">Adicione aniversários nas pessoas.</p>}
            </Card>
            <Card icon={<MessageCircleHeart />} before="Esperando um" italic="oi" subtitle="Saudade tem prazo 💌">
              {missing.length === 0 && <p className="py-3 text-sm text-muted">Você está em dia com todo mundo 🤍</p>}
              {missing.slice(0, 5).map(({ p, since }) => (
                <div key={p.id} className="flex items-center gap-3 border-b border-ink/[0.06] py-2.5 last:border-0">
                  <Avatar p={p} size={40} />
                  <span className="flex-1">
                    <span className="block font-medium">{p.name}</span>
                    <span className="text-xs text-muted">{since >= 999 ? 'ainda sem registro' : `há ${since} dias`}</span>
                  </span>
                  <Button size="sm" variant="secondary" onClick={() => update((d) => void (d.people.find((x) => x.id === p.id)!.lastContact = t))}>Falei hoje</Button>
                </div>
              ))}
            </Card>
          </div>
          <div className="my-5 flex flex-wrap gap-2">
            <Chip active={!rel} onClick={() => setRel(null)}>Todas</Chip>
            {Object.entries(REL).map(([k, v]) => <Chip key={k} active={rel === k} onClick={() => setRel(rel === k ? null : k)}>{v}</Chip>)}
          </div>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {list.map((p) => (
              <button key={p.id} onClick={() => setOpen(p)} className="glass lift flex items-center gap-3 rounded-[24px] p-4 text-left">
                <Avatar p={p} />
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-medium">{p.name}</span>
                  <span className="text-xs text-muted">{REL[p.relation]}{p.birthday ? ` · 🎂 ${fmt(nextBirthday(p.birthday).date, 'd MMM')}` : ''}</span>
                  <span className="mt-1 flex gap-2 text-[11px] text-muted">
                    {p.gifts.length > 0 && <span className="flex items-center gap-1"><Gift className="size-3" />{p.gifts.length}</span>}
                    {p.lastContact && <span className="flex items-center gap-1"><HeartHandshake className="size-3" />{-daysUntil(p.lastContact) === 0 ? 'hoje' : `${-daysUntil(p.lastContact)}d`}</span>}
                  </span>
                </span>
              </button>
            ))}
          </div>
        </>
      )}
      {open && <PersonModal initial={open} onClose={() => setOpen(null)} />}
    </div>
  )
}

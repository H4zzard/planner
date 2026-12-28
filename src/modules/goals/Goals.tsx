import { motion } from 'framer-motion'
import { CalendarDays, Crosshair, Plus, Target, Trash2, TrendingUp } from 'lucide-react'
import { useState } from 'react'
import { Button, Card, Check, Chip, Empty, Field, IconButton, InlineAdd, Modal, PageHeader, Progress, Ring, Select, Stepper } from '@/components/ui'
import { fmt, today } from '@/lib/dates'
import { chart, confetti, cx, uid } from '@/lib/util'
import { useStore } from '@/store'
import { goalProgress, latestScore } from '@/store/selectors'
import { AREAS } from '@/store/seed'
import type { AreaId, Goal } from '@/store/types'

/** Roda da vida em gráfico polar: cada fatia cresce com a nota (0–10). */
function LifeWheel({ scores, focus, onFocus }: { scores: Record<AreaId, number>; focus: AreaId; onFocus: (a: AreaId) => void }) {
  const size = 280
  const c = size / 2
  const inner = 38
  const max = c - 8
  const n = AREAS.length
  const arc = (i: number, r: number) => {
    const a0 = (i / n) * Math.PI * 2 - Math.PI / 2 + 0.03
    const a1 = ((i + 1) / n) * Math.PI * 2 - Math.PI / 2 - 0.03
    const p = (a: number, rad: number) => `${c + Math.cos(a) * rad} ${c + Math.sin(a) * rad}`
    return `M ${p(a0, inner)} L ${p(a0, r)} A ${r} ${r} 0 0 1 ${p(a1, r)} L ${p(a1, inner)} A ${inner} ${inner} 0 0 0 ${p(a0, inner)} Z`
  }
  const fi = AREAS.findIndex((a) => a.id === focus)
  return (
    <svg viewBox={`0 0 ${size} ${size}`} className="mx-auto w-full max-w-[300px]" role="img" aria-label="Roda da vida">
      {[2, 4, 6, 8, 10].map((v) => (
        <circle key={v} cx={c} cy={c} r={inner + ((max - inner) * v) / 10} fill="none" stroke="currentColor" className="text-ink/[0.06]" strokeDasharray={v === 10 ? '2 4' : undefined} />
      ))}
      {AREAS.map((a, i) => {
        const r = inner + ((max - inner) * Math.max(0.5, scores[a.id])) / 10
        const active = a.id === focus
        return (
          <motion.path
            key={a.id}
            d={arc(i, r)}
            initial={false}
            animate={{ d: arc(i, r), opacity: active ? 1 : 0.32 }}
            transition={{ type: 'spring', stiffness: 160, damping: 18 }}
            fill={chart(i)}
            className="cursor-pointer"
            onClick={() => onFocus(a.id)}
            style={{ filter: active ? 'drop-shadow(0 8px 14px rgba(0,0,0,.12))' : undefined }}
          >
            <title>{`${a.name}: ${scores[a.id]}`}</title>
          </motion.path>
        )
      })}
      <circle cx={c} cy={c} r={inner - 4} className="fill-[var(--surface-strong)]" />
      <text x={c} y={c + 2} textAnchor="middle" className="serif fill-[var(--ink)]" fontSize="30">{scores[focus]}</text>
      <text x={c} y={c + 18} textAnchor="middle" className="fill-[var(--muted)]" fontSize="10">{AREAS[fi].name}</text>
    </svg>
  )
}

function Sparkline({ values }: { values: number[] }) {
  if (values.length < 2) return <p className="text-xs text-muted">Avalie em dias diferentes para ver a evolução.</p>
  const w = 240, h = 56
  const pts = values.map((v, i) => `${(i / (values.length - 1)) * w},${h - (v / 10) * (h - 6) - 3}`).join(' ')
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="h-14 w-full">
      <polyline points={pts} fill="none" stroke="var(--accent)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      {values.map((v, i) => <circle key={i} cx={(i / (values.length - 1)) * w} cy={h - (v / 10) * (h - 6) - 3} r="3" fill="var(--accent)" />)}
    </svg>
  )
}

function GoalForm({ initial, onClose }: { initial: Goal; onClose: () => void }) {
  const s = useStore()
  const [g, setG] = useState(initial)
  const exists = s.goals.some((x) => x.id === g.id)
  return (
    <Modal open onClose={onClose} title={exists ? 'Editar meta' : 'Nova meta'} footer={
      <>
        {exists && <Button variant="danger" className="mr-auto" onClick={() => { s.update((d) => void (d.goals = d.goals.filter((x) => x.id !== g.id))); onClose() }}>Excluir</Button>}
        <Button onClick={() => { if (!g.title.trim()) return; s.update((d) => { const i = d.goals.findIndex((x) => x.id === g.id); if (i >= 0) d.goals[i] = g; else d.goals.push(g) }); onClose() }}>Salvar</Button>
      </>
    }>
      <div className="space-y-4">
        <Field label="Meta" autoFocus value={g.title} onChange={(e) => setG({ ...g, title: e.target.value })} placeholder="ex.: Correr 5 km" />
        <div className="grid grid-cols-2 gap-3">
          <Select label="Área" value={g.area} onChange={(e) => setG({ ...g, area: e.target.value as AreaId })} options={AREAS.map((a) => ({ value: a.id, label: `${a.emoji} ${a.name}` }))} />
          <Field label="Prazo" type="date" value={g.due ?? ''} onChange={(e) => setG({ ...g, due: e.target.value || undefined })} />
        </div>
        <div>
          <p className="mb-1 text-xs font-medium text-muted">Passos</p>
          {g.steps.map((st) => (
            <div key={st.id} className="flex items-center gap-2 py-1">
              <input value={st.title} onChange={(e) => setG({ ...g, steps: g.steps.map((x) => (x.id === st.id ? { ...x, title: e.target.value } : x)) })} className="h-10 flex-1 rounded-xl bg-surface-strong px-3 text-sm" aria-label="Passo" />
              <IconButton label="Remover passo" onClick={() => setG({ ...g, steps: g.steps.filter((x) => x.id !== st.id) })}><Trash2 /></IconButton>
            </div>
          ))}
          <InlineAdd className="mt-2" placeholder="Novo passo" onAdd={(title) => setG({ ...g, steps: [...g.steps, { id: uid(), title, done: false }] })} />
        </div>
      </div>
    </Modal>
  )
}

export default function Goals() {
  const s = useStore()
  const { update } = s
  const [focus, setFocus] = useState<AreaId>('saude')
  const [form, setForm] = useState<Goal | null>(null)
  const t = today()
  const scores = Object.fromEntries(AREAS.map((a) => [a.id, latestScore(s.wheel[a.id] ?? {})])) as Record<AreaId, number>
  const area = AREAS.find((a) => a.id === focus)!
  const goals = s.goals.filter((g) => g.area === focus)
  const history = Object.entries(s.wheel[focus] ?? {}).sort(([a], [b]) => a.localeCompare(b)).map(([, v]) => v)
  const allSteps = s.goals.flatMap((g) => g.steps)
  const totalP = goalProgress(allSteps)
  const completed = s.goals.filter((g) => g.steps.length && g.steps.every((x) => x.done)).length

  const toggle = (g: Goal, stepId: string, v: boolean) => {
    update((d) => void (d.goals.find((x) => x.id === g.id)!.steps.find((x) => x.id === stepId)!.done = v))
    if (v && g.steps.every((x) => x.id === stepId || x.done)) confetti()
  }

  return (
    <div>
      <PageHeader before="Metas para" italic={String(s.profile.year)} subtitle="Seis áreas, um passo gentil de cada vez" right={<Button icon={<Plus />} onClick={() => setForm({ id: uid(), area: focus, title: '', steps: [] })}>Meta</Button>} />
      <div className="grid gap-5 lg:grid-cols-[1fr_1.15fr]">
        <Card icon={<Crosshair />} before="Roda da" italic="vida" subtitle="Toque numa área para focar nela">
          <LifeWheel scores={scores} focus={focus} onFocus={setFocus} />
          <div className="mt-4">
            <Stepper value={scores[focus]} min={0} max={10} onChange={(v) => update((d) => void ((d.wheel[focus] ??= {})[t] = v))}>
              Avalie <b className="text-ink">{area.name}</b> hoje
            </Stepper>
          </div>
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            {AREAS.map((a, i) => <Chip key={a.id} color={i} active={focus === a.id} onClick={() => setFocus(a.id)}>{a.name}</Chip>)}
          </div>
          <div className="mt-5 border-t border-ink/[0.06] pt-4">
            <p className="mb-1 flex items-center gap-2 text-xs font-medium text-muted"><TrendingUp className="size-3.5" /> Evolução de {area.name}</p>
            <Sparkline values={history} />
          </div>
        </Card>

        <Card icon={<Target />} before="" italic={`${area.name}`} after=" — metas" subtitle="Marque um passo e veja a barra andar" action={<IconButton label="Nova meta nesta área" onClick={() => setForm({ id: uid(), area: focus, title: '', steps: [] })}><Plus /></IconButton>}>
          {goals.length === 0 && <Empty emoji={area.emoji} title={`Uma meta para ${area.name.toLowerCase()}?`} text="Pequena e possível. Depois quebre em passos." action={<Button size="sm" onClick={() => setForm({ id: uid(), area: focus, title: '', steps: [] })}>Criar meta</Button>} />}
          <div className="space-y-6">
            {goals.map((g) => {
              const p = goalProgress(g.steps)
              return (
                <div key={g.id}>
                  <button className="flex w-full items-start justify-between gap-3 text-left" onClick={() => setForm(g)}>
                    <span>
                      <span className="block font-semibold">{g.title}</span>
                      <span className="text-xs text-muted">{g.steps.filter((x) => x.done).length} de {g.steps.length} passos{g.due && <> · <CalendarDays className="inline size-3" /> {fmt(g.due, 'd MMM')}</>}</span>
                    </span>
                    <span className="serif text-2xl text-accent">{p}%</span>
                  </button>
                  <Progress value={p} className="my-2.5" color={chart(AREAS.findIndex((a) => a.id === g.area))} />
                  {g.steps.map((st) => (
                    <div key={st.id} className="flex min-h-11 items-center gap-3 border-b border-ink/[0.05] last:border-0">
                      <span className={cx('flex-1 text-[15px]', st.done && 'text-muted line-through')}>{st.title}</span>
                      <Check checked={st.done} label={st.title} onChange={(v) => toggle(g, st.id, v)} />
                    </div>
                  ))}
                  <InlineAdd className="mt-2" placeholder="Adicionar passo" onAdd={(title) => update((d) => void d.goals.find((x) => x.id === g.id)!.steps.push({ id: uid(), title, done: false }))} />
                </div>
              )
            })}
          </div>
        </Card>
      </div>

      <Card className="mt-5" before="O ano" italic="inteiro" subtitle={`${completed} de ${s.goals.length} metas concluídas`}>
        <div className="flex flex-col gap-6 md:flex-row md:items-center">
          <Ring value={totalP} size={130} stroke={10}>
            <div><p className="serif text-3xl">{totalP}%</p><p className="text-[11px] text-muted">dos passos</p></div>
          </Ring>
          <div className="grid flex-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {AREAS.map((a, i) => {
              const gs = s.goals.filter((g) => g.area === a.id)
              const p = goalProgress(gs.flatMap((g) => g.steps))
              return (
                <button key={a.id} onClick={() => setFocus(a.id)} className="rounded-2xl bg-surface-strong/60 p-3 text-left transition hover:bg-surface-strong">
                  <div className="mb-1.5 flex justify-between text-sm"><span>{a.emoji} {a.name}</span><span className="text-xs text-muted">{gs.length} metas · {p}%</span></div>
                  <Progress value={p} color={chart(i)} height={5} />
                </button>
              )
            })}
          </div>
        </div>
        {s.goals.length === 0 && <Empty emoji="🎯" title="Sem metas ainda" text="Comece por uma área que pede carinho." />}
      </Card>
      {form && <GoalForm initial={form} onClose={() => setForm(null)} />}
    </div>
  )
}

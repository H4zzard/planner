import { format } from 'date-fns'
import { motion } from 'framer-motion'
import { Cake, ChevronRight, Moon, Plane, Soup, Sun, Trophy, Wallet, Sparkles, ListChecks } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Card, Chip, Item, Photo, Ring, Stagger, Stepper } from '@/components/ui'
import { dayOfYear, daysUntil, fmt, greeting, iso, nextBirthday, period, today, weekDays, WEEKDAYS_SHORT } from '@/lib/dates'
import { cx, money } from '@/lib/util'
import { useStore } from '@/store'
import { moneySummary, nextMeal, nextTrip } from '@/store/selectors'
import type { CheckIn, CyclePhase, Energy } from '@/store/types'
import { TaskList } from '../shared/TaskList'
import { useEnabledModules } from '@/app/Layout'

function Clock() {
  const [now, setNow] = useState(new Date())
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(t)
  }, [])
  return (
    <span className="inline-flex items-center gap-2 font-semibold text-ink tabular-nums">
      <span className="size-1.5 rounded-full bg-accent" />
      {format(now, 'HH')}
      <span className="-mx-1.5 animate-pulse">:</span>
      {format(now, 'mm')}
    </span>
  )
}

const ENERGY: { id: Energy; label: string; bars: number }[] = [
  { id: 'baixa', label: 'Baixa', bars: 1 },
  { id: 'ok', label: 'Ok', bars: 2 },
  { id: 'otima', label: 'Ótima', bars: 3 },
]
const MOODS = ['😞', '🙁', '😐', '🙂', '😄']
const CYCLE: { id: CyclePhase; label: string; tip: string }[] = [
  { id: 'menstrual', label: 'Menstrual', tip: 'Fase de recolher: menos compromissos, mais descanso e calor.' },
  { id: 'folicular', label: 'Folicular', tip: 'Energia subindo: ótimo dia para começar algo novo.' },
  { id: 'ovulacao', label: 'Ovulação', tip: 'Você comunica bem: marque conversas e reuniões importantes.' },
  { id: 'lutea', label: 'Lútea', tip: 'Bom momento para organizar, finalizar e cuidar dos detalhes.' },
]

function Bars({ n }: { n: number }) {
  return (
    <span className="flex items-end gap-[2px]">
      {[1, 2, 3].map((i) => (
        <span key={i} className={cx('w-[3px] rounded-full', i <= n ? 'bg-ink' : 'bg-ink/20')} style={{ height: 4 + i * 3 }} />
      ))}
    </span>
  )
}

function suggestion(c: CheckIn | undefined, topTask?: string) {
  if (!c?.energy && !c?.mood) return null
  if (c.mood !== undefined && c.mood <= 1) return { icon: '🤍', text: 'Dia pesado? Seja gentil com você. Escolha só uma coisa importante e reserve 10 minutos de pausa.' }
  if (c.energy === 'baixa') return { icon: '🌙', text: 'Energia baixa: hoje mostramos só as prioridades altas e médias. O resto pode esperar.' }
  if (c.energy === 'otima') return { icon: '⚡', text: topTask ? `Energia lá em cima! Comece pelo mais difícil: “${topTask}”.` : 'Energia lá em cima! Ótimo dia para adiantar um projeto.' }
  return { icon: '🌿', text: 'Dia equilibrado. Um passo de cada vez, na ordem da sua lista.' }
}

export default function Today() {
  const s = useStore()
  const { update, profile } = s
  const mods = useEnabledModules().map((m) => m.id)
  const t = today()
  const [selected, setSelected] = useState(t)
  const [showAll, setShowAll] = useState(false)
  const check = s.checkins[t]
  const setCheck = (fn: (c: CheckIn) => void) => update((d) => fn((d.checkins[t] ??= {})))
  const g = greeting()
  const doy = dayOfYear()
  const days = weekDays()
  const favs = s.vision.filter((v) => v.fav).slice(0, 6)
  const mood = favs.length ? favs.map((v) => v.image) : ['art:lisboa', 'art:cafe', 'art:casa', 'art:quarto', 'art:flores', 'art:mar']
  const top = s.tasks.find((x) => x.date === t && !x.done && x.priority === 1)?.title
  const sug = suggestion(check, top)
  const lowEnergy = check?.energy === 'baixa' && !showAll && selected === t
  const meal = nextMeal(s)
  const ms = moneySummary(s)
  const trip = nextTrip(s)
  const bday = s.people
    .filter((p) => p.birthday)
    .map((p) => ({ p, ...nextBirthday(p.birthday!) }))
    .sort((a, b) => a.days - b.days)[0]
  const challenge = s.challenges.find((c) => daysUntil(c.start) <= 0 && daysUntil(c.start) > -c.days)
  const sleptLast = s.sleep[t]

  return (
    <Stagger className="space-y-5">
      {/* moodboard */}
      <Item>
        <Link to="/vision-board" aria-label="Abrir vision board" className="no-scrollbar -mx-1 flex gap-3 overflow-x-auto px-1 pb-1">
          {mood.map((src, i) => (
            <motion.div key={i} whileHover={{ y: -3, rotate: i % 2 ? 1 : -1 }} className="h-24 w-28 shrink-0 overflow-hidden rounded-[22px] shadow-[0_12px_24px_-16px_var(--shadow)] md:h-32 md:flex-1">
              <Photo src={src} className="size-full" />
            </motion.div>
          ))}
        </Link>
      </Item>

      {/* saudação */}
      <Item className="flex items-center justify-between gap-4">
        <div className="min-w-0">
          <h1 className="serif text-[2.6rem] leading-[1.02] font-medium tracking-tight md:text-7xl">
            {g.lead} <em className="font-normal text-accent">{g.word},</em> {profile.name || 'você'}
          </h1>
          <p className="mt-3 flex flex-wrap items-center gap-3 text-sm text-muted">
            <span className="first-letter:uppercase">{fmt(new Date(), "EEEE, d 'de' MMMM")}</span>
            <Clock />
          </p>
        </div>
        <div className="glass hidden shrink-0 rounded-[26px] p-3 sm:block">
          <Ring value={(doy.day / doy.total) * 100} size={124} stroke={0} ticks>
            <div>
              <p className="text-xs text-muted">Dia</p>
              <p className="serif text-4xl leading-none">{doy.day}</p>
              <p className="text-[11px] text-muted">de {doy.total}</p>
            </div>
          </Ring>
        </div>
      </Item>

      {/* semana */}
      <Item>
        <div className="glass grid grid-cols-7 rounded-[26px] px-2 py-3">
          {days.map((d, i) => {
            const ds = iso(d)
            const items = s.tasks.filter((x) => x.date === ds)
            const isToday = ds === t
            return (
              <button key={ds} onClick={() => setSelected(ds)} className="focus-ring flex flex-col items-center gap-1 rounded-2xl py-1" aria-pressed={selected === ds} aria-label={fmt(ds, "EEEE, d 'de' MMMM")}>
                <span className={cx('text-[11px]', isToday ? 'font-semibold text-accent' : 'text-muted')}>{isToday ? 'Hoje' : WEEKDAYS_SHORT[i]}</span>
                <span className={cx('serif grid size-10 place-items-center rounded-full text-lg transition', selected === ds ? 'bg-ink text-ink-contrast' : isToday ? 'ring-1 ring-accent' : '')}>
                  {d.getDate()}
                </span>
                <span className="flex h-1.5 gap-[3px]">
                  {items.slice(0, 4).map((x, k) => (
                    <span key={k} className="size-1.5 rounded-full" style={{ background: x.done ? 'var(--muted)' : x.kind === 'evento' ? 'var(--chart-3)' : x.priority === 1 ? 'var(--accent)' : 'var(--chart-2)', opacity: x.done ? 0.4 : 1 }} />
                  ))}
                </span>
              </button>
            )
          })}
        </div>
      </Item>

      <div className="grid gap-5 xl:grid-cols-[1.35fr_1fr]">
        <div className="space-y-5">
          {/* check-in */}
          <Item>
            <Card icon={<Sun />} before="Como você está nesta" italic={`${period()}?`} subtitle="Três toques e o seu dia se reorganiza">
              <div className="grid gap-5 sm:grid-cols-2 2xl:grid-cols-[auto_auto_1fr]">
                <div>
                  <p className="mb-2 text-xs font-medium text-muted">Energia</p>
                  <div className="flex gap-2">
                    {ENERGY.map((e) => (
                      <Chip key={e.id} active={check?.energy === e.id} onClick={() => setCheck((c) => void (c.energy = c.energy === e.id ? undefined : e.id))}>
                        <Bars n={e.bars} /> {e.label}
                      </Chip>
                    ))}
                  </div>
                </div>
                <div>
                  <p className="mb-2 text-xs font-medium text-muted">Humor</p>
                  <div className="flex gap-1.5">
                    {MOODS.map((m, i) => (
                      <button
                        key={i}
                        aria-label={`Humor ${i + 1} de 5`}
                        aria-pressed={check?.mood === i}
                        onClick={() => setCheck((c) => void (c.mood = c.mood === i ? undefined : i))}
                        className={cx('focus-ring grid size-9 place-items-center rounded-full text-lg transition', check?.mood === i ? 'scale-110 bg-surface-strong ring-1 ring-accent/40' : 'bg-surface opacity-70 grayscale-[.6] hover:opacity-100 hover:grayscale-0')}
                      >
                        {m}
                      </button>
                    ))}
                  </div>
                </div>
                {profile.cycleOn && (
                  <div>
                    <p className="mb-2 text-xs font-medium text-muted">
                      Ciclo <span className="font-normal opacity-70">opcional</span>
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {CYCLE.map((c) => (
                        <Chip key={c.id} active={check?.cycle === c.id} onClick={() => setCheck((x) => void (x.cycle = x.cycle === c.id ? undefined : c.id))}>
                          {c.label}
                        </Chip>
                      ))}
                    </div>
                    <p className="mt-2 text-[11px] text-muted/80">Não é conselho médico. Fica só neste aparelho.</p>
                  </div>
                )}
              </div>
              {(sug || check?.cycle) && (
                <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="mt-5 space-y-2 rounded-2xl bg-accent-soft/50 p-4 text-sm text-ink">
                  {sug && (
                    <p className="flex gap-2">
                      <span>{sug.icon}</span>
                      {sug.text}
                    </p>
                  )}
                  {check?.cycle && (
                    <p className="flex gap-2">
                      <span>🌸</span>
                      {CYCLE.find((c) => c.id === check.cycle)!.tip}
                    </p>
                  )}
                </motion.div>
              )}
            </Card>
          </Item>

          {/* tarefas */}
          <Item>
            <Card
              icon={<ListChecks />}
              before={selected === t ? 'Prioridades de' : 'Tarefas de'}
              italic={selected === t ? 'hoje' : fmt(selected, "EEEE, d/MM")}
              subtitle={lowEnergy ? 'Modo leve ligado: só o essencial' : 'Arraste para reordenar · toque na bandeira para a prioridade'}
              action={
                lowEnergy ? (
                  <Chip onClick={() => setShowAll(true)}>Mostrar tudo</Chip>
                ) : undefined
              }
            >
              <TaskList date={selected} filter={lowEnergy ? (x) => x.priority < 3 : undefined} />
            </Card>
          </Item>
        </div>

        {/* mini-cards */}
        <div className="grid content-start gap-4 sm:grid-cols-2 xl:grid-cols-1">
          {mods.includes('cardapio') && (
            <Mini to="/cardapio" icon={<Soup />} label={meal ? `Próxima refeição · ${meal.slot}` : 'Cardápio'}>
              {meal ? (
                <span className="flex items-center gap-2">
                  <span className="text-2xl">{meal.recipe.emoji}</span> {meal.recipe.name}
                </span>
              ) : (
                'Planeje a semana'
              )}
            </Mini>
          )}
          {mods.includes('financas') && (
            <Mini to="/financas" icon={<Wallet />} label="Sobra este mês">
              <span className={ms.left < 0 ? 'text-red-600' : ''}>{money(ms.left, false)}</span>
            </Mini>
          )}
          {mods.includes('viagens') && trip && (
            <Mini to="/viagens" icon={<Plane />} label={`${trip.destination}, em breve`}>
              em {daysUntil(trip.date)} dias
            </Mini>
          )}
          {mods.includes('pessoas') && bday && bday.days <= 30 && (
            <Mini to="/pessoas" icon={<Cake />} label="Próximo aniversário">
              {bday.p.name} · {bday.days === 0 ? 'hoje! 🎉' : `em ${bday.days} dias`}
            </Mini>
          )}
          {mods.includes('desafios') && challenge && (
            <div className="glass flex items-center gap-3 rounded-[22px] p-4">
              <span className="glass-strong grid size-10 place-items-center rounded-full">
                <Trophy className="size-[18px]" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-xs text-muted">Desafio de hoje</p>
                <p className="truncate font-medium">
                  {challenge.emoji} {challenge.name}
                </p>
              </div>
              <Chip
                active={challenge.checked.includes(t)}
                onClick={() =>
                  update((d) => {
                    const c = d.challenges.find((x) => x.id === challenge.id)!
                    c.checked = c.checked.includes(t) ? c.checked.filter((x) => x !== t) : [...c.checked, t]
                  })
                }
              >
                {challenge.checked.includes(t) ? 'Feito ✓' : 'Marcar'}
              </Chip>
            </div>
          )}
          <div className="glass rounded-[22px] p-4">
            <div className="mb-2 flex items-center gap-3">
              <span className="glass-strong grid size-10 place-items-center rounded-full">
                <Moon className="size-[18px]" />
              </span>
              <div>
                <p className="text-xs text-muted">Quanto você dormiu?</p>
                <p className="font-medium">
                  {sleptLast ? `${Math.floor(sleptLast)}h${sleptLast % 1 ? String(Math.round((sleptLast % 1) * 60)).padStart(2, '0') : ''}` : '—'}{' '}
                  <span className="text-xs text-muted">meta {profile.sleepGoal}h</span>
                </p>
              </div>
            </div>
            <Stepper value={sleptLast ?? profile.sleepGoal} min={0} max={14} step={0.5} onChange={(v) => update((d) => void (d.sleep[t] = v))}>
              registrar a noite
            </Stepper>
          </div>
          <Link to="/metas" className="glass lift flex items-center gap-3 rounded-[22px] p-4">
            <span className="glass-strong grid size-10 place-items-center rounded-full">
              <Sparkles className="size-[18px]" />
            </span>
            <span className="flex-1 text-sm">
              <span className="block text-xs text-muted">Lembrete gentil</span>
              Um passo pequeno numa meta hoje?
            </span>
            <ChevronRight className="size-4 text-muted" />
          </Link>
        </div>
      </div>
    </Stagger>
  )
}

function Mini({ to, icon, label, children }: { to: string; icon: React.ReactNode; label: string; children: React.ReactNode }) {
  return (
    <Item>
      <Link to={to} className="glass lift flex items-center gap-3 rounded-[22px] p-4">
        <span className="glass-strong grid size-10 shrink-0 place-items-center rounded-full [&>svg]:size-[18px]">{icon}</span>
        <span className="min-w-0 flex-1">
          <span className="block text-xs text-muted">{label}</span>
          <span className="serif block truncate text-xl">{children}</span>
        </span>
        <ChevronRight className="size-4 text-muted" />
      </Link>
    </Item>
  )
}

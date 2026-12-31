import { Copy, Download, LayoutGrid, LifeBuoy, Mail, Moon, Palette, Smartphone, SlidersHorizontal, Sun, SunMoon, Upload, User, Database, Pipette } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Button, Card, Chip, Field, Modal, PageHeader, Photo, PhotoInput, Toggle, toast } from '@/components/ui'
import { APP } from '@/config'
import { fmt, iso, addDays } from '@/lib/dates'
import { cx } from '@/lib/util'
import { authEnabled, getSupabase } from '@/lib/supabase'
import { signOutAndClear } from '@/lib/sync'
import { useStore } from '@/store'
import { PRESETS, type Mode } from '@/theme/themes'
import { ThemeOrb } from '@/theme/ThemeOrb'
import { MODULES } from '@/app/modules'

/* ---------- Dial de sono (arrastável) ---------- */
function SleepDial({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  const ref = useRef<SVGSVGElement>(null)
  const MIN = 4, MAX = 10
  const W = 260, cx0 = W / 2, cy0 = 140, R = 105
  const toAngle = (v: number) => Math.PI - ((v - MIN) / (MAX - MIN)) * Math.PI // 180°→0°
  const a = toAngle(value)
  const hx = cx0 + Math.cos(a) * R
  const hy = cy0 - Math.sin(a) * R
  const fromPointer = (e: React.PointerEvent) => {
    const r = ref.current!.getBoundingClientRect()
    const x = ((e.clientX - r.left) / r.width) * W - cx0
    const y = cy0 - ((e.clientY - r.top) / r.height) * 170
    let ang = Math.atan2(Math.max(0, y), x)
    ang = Math.min(Math.PI, Math.max(0, ang))
    const v = MIN + ((Math.PI - ang) / Math.PI) * (MAX - MIN)
    onChange(Math.round(v * 4) / 4)
  }
  const h = Math.floor(value)
  const m = Math.round((value - h) * 60)
  return (
    <div className="select-none">
      <svg
        ref={ref}
        viewBox={`0 0 ${W} 170`}
        className="w-full touch-none"
        onPointerDown={(e) => { (e.target as Element).setPointerCapture?.(e.pointerId); fromPointer(e) }}
        onPointerMove={(e) => e.buttons && fromPointer(e)}
        role="slider"
        aria-label="Meta de sono"
        aria-valuemin={MIN}
        aria-valuemax={MAX}
        aria-valuenow={value}
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight' || e.key === 'ArrowUp') onChange(Math.min(MAX, value + 0.25))
          if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') onChange(Math.max(MIN, value - 0.25))
        }}
      >
        {Array.from({ length: 49 }, (_, i) => {
          const t = i / 48
          const ang = Math.PI - t * Math.PI
          const on = MIN + t * (MAX - MIN) <= value
          const r1 = R + 14, r2 = R - (i % 4 === 0 ? 6 : 2)
          return <line key={i} x1={cx0 + Math.cos(ang) * r1} y1={cy0 - Math.sin(ang) * r1} x2={cx0 + Math.cos(ang) * r2} y2={cy0 - Math.sin(ang) * r2} stroke={on ? 'var(--ink)' : 'currentColor'} className="text-ink/15" strokeWidth={2} strokeLinecap="round" />
        })}
        <circle cx={hx} cy={hy} r={13} fill="var(--surface-strong)" stroke="var(--ink)" strokeOpacity={0.25} strokeWidth={3} className="cursor-grab drop-shadow" />
        <text x={cx0} y={cy0 - 12} textAnchor="middle" className="serif fill-[var(--ink)]" fontSize="40">{h} h {m ? String(m).padStart(2, '0') : '00'}</text>
        <text x={cx0} y={cy0 + 10} textAnchor="middle" className="fill-[var(--muted)]" fontSize="11">meta de sono</text>
        <text x={cx0 - R - 4} y={cy0 + 24} textAnchor="middle" className="fill-[var(--muted)]" fontSize="11">4 h</text>
        <text x={cx0 + R + 4} y={cy0 + 24} textAnchor="middle" className="fill-[var(--muted)]" fontSize="11">10 h</text>
      </svg>
    </div>
  )
}

/* ---------- Seletor de cor livre (roda de matiz) ---------- */
function HueWheel({ value, onChange }: { value: string; onChange: (hex: string) => void }) {
  const hues = Array.from({ length: 24 }, (_, i) => i * 15)
  const toHex = (h: number, s = 55, l = 62) => {
    const a = (s / 100) * Math.min(l / 100, 1 - l / 100)
    const f = (n: number) => {
      const k = (n + h / 30) % 12
      const c = l / 100 - a * Math.max(-1, Math.min(k - 3, 9 - k, 1))
      return Math.round(c * 255).toString(16).padStart(2, '0')
    }
    return `#${f(0)}${f(8)}${f(4)}`
  }
  return (
    <div className="flex flex-col items-center gap-4">
      <div className="relative size-56">
        {hues.map((h) => {
          const a = (h - 90) * (Math.PI / 180)
          const hex = toHex(h)
          return (
            <button key={h} onClick={() => onChange(hex)} aria-label={`Matiz ${h}`} className={cx('absolute size-8 -translate-1/2 rounded-full transition hover:scale-125', value === hex && 'scale-125 ring-2 ring-ink')}
              style={{ left: `${50 + Math.cos(a) * 42}%`, top: `${50 + Math.sin(a) * 42}%`, background: hex }} />
          )
        })}
        <div className="absolute inset-[30%] rounded-full shadow-inner" style={{ background: value }} />
      </div>
      <label className="flex items-center gap-3 text-sm text-muted">
        <Pipette className="size-4" /> Ou escolha qualquer cor:
        <input type="color" value={value} onChange={(e) => onChange(e.target.value)} className="h-10 w-16 cursor-pointer rounded-lg border-0 bg-transparent" aria-label="Cor personalizada" />
      </label>
    </div>
  )
}

type BIP = Event & { prompt: () => Promise<void> }

export default function Profile() {
  const s = useStore()
  const p = s.profile
  const { update } = s
  const [customOpen, setCustomOpen] = useState(false)
  const [installEvt, setInstallEvt] = useState<BIP | null>(null)
  const [iosHelp, setIosHelp] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)
  const setP = (fn: (x: typeof p) => void) => update((d) => fn(d.profile))
  useEffect(() => {
    const on = (e: Event) => { e.preventDefault(); setInstallEvt(e as BIP) }
    window.addEventListener('beforeinstallprompt', on)
    return () => window.removeEventListener('beforeinstallprompt', on)
  }, [])

  const sleepWeek = Array.from({ length: 7 }, (_, i) => iso(addDays(new Date(), i - 6)))
  const [bh, bm] = p.bedtime.split(':').map(Number)
  const wake = new Date(2000, 0, 1, bh, bm + p.sleepGoal * 60)
  const wakeStr = `${String(wake.getHours()).padStart(2, '0')}:${String(wake.getMinutes()).padStart(2, '0')}`

  const exportFile = () => {
    const blob = new Blob([s.exportData()], { type: 'application/json' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `${APP.name.toLowerCase()}-backup-${iso(new Date())}.json`
    a.click()
    URL.revokeObjectURL(a.href)
    toast('Backup baixado 💾')
  }

  return (
    <div>
      <PageHeader before="Deixe do" italic="seu" after=" jeito" subtitle={`${p.name || 'Você'} · ${APP.name} ${APP.number} desde ${fmt(p.startDate, "d 'de' MMMM")}`} />
      <div className="grid gap-5 lg:grid-cols-[1.25fr_1fr]">
        <div className="space-y-5">
          <Card icon={<Palette />} before="Cor do" italic="tema" subtitle="O planner inteiro muda enquanto você escolhe">
            <div className="grid grid-cols-3 gap-y-2 sm:grid-cols-4 md:grid-cols-5">
              {PRESETS.map((t) => (
                <ThemeOrb key={t.id} size={52} color={t.seed} name={t.name} selected={p.themeId === t.id} onClick={() => setP((x) => void (x.themeId = t.id))} />
              ))}
              <ThemeOrb size={52} color={p.customColor ?? '#c48bb0'} name="Sua cor" selected={p.themeId === 'custom'} onClick={() => setCustomOpen(true)}>
                <span className="relative text-lg text-white drop-shadow">✦</span>
              </ThemeOrb>
            </div>
            <div className="mt-5 flex flex-wrap gap-2 border-t border-ink/[0.06] pt-4">
              {([['light', 'Claro', Sun], ['dark', 'Escuro', Moon], ['auto', 'Automático', SunMoon]] as [Mode, string, typeof Sun][]).map(([m, l, I]) => (
                <Chip key={m} active={p.mode === m} onClick={() => setP((x) => void (x.mode = m))}><I className="size-3.5" />{l}</Chip>
              ))}
            </div>
          </Card>

          <Card icon={<LayoutGrid />} before="Seus" italic="módulos" subtitle="Só se você precisar. Desligado, ele nunca aparece">
            <div className="grid gap-x-6 sm:grid-cols-2">
              {MODULES.filter((m) => m.optional).map((m) => (
                <div key={m.id} className="flex items-center gap-3 border-b border-ink/[0.05] py-2.5">
                  <m.icon className="size-[18px] text-accent" strokeWidth={1.7} />
                  <span className="flex-1 text-sm">{m.name}</span>
                  <Toggle label={m.name} checked={!p.modulesOff.includes(m.id)} onChange={(on) => setP((x) => void (x.modulesOff = on ? x.modulesOff.filter((y) => y !== m.id) : [...x.modulesOff, m.id]))} />
                </div>
              ))}
              <div className="flex items-center gap-3 border-b border-ink/[0.05] py-2.5">
                <span className="w-[18px] text-center">🌙</span>
                <span className="flex-1 text-sm">Ciclo no check-in</span>
                <Toggle label="Ciclo" checked={p.cycleOn} onChange={(v) => setP((x) => void (x.cycleOn = v))} />
              </div>
            </div>
          </Card>

          <Card icon={<SlidersHorizontal />} before="Preferências" subtitle="Pequenos ajustes">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Dia do pagamento" type="number" min={1} max={31} value={p.payday} onChange={(e) => setP((x) => void (x.payday = Math.min(31, Math.max(1, Number(e.target.value) || 1))))} />
              <Field label="Ano do planner" type="number" value={p.year} onChange={(e) => setP((x) => void (x.year = Number(e.target.value)))} />
              <div>
                <p className="mb-1.5 text-xs font-medium text-muted">Tamanho do texto</p>
                <div className="flex gap-2">
                  {[[0.92, 'A-'], [1, 'A'], [1.1, 'A+'], [1.2, 'A++']].map(([v, l]) => <Chip key={l} active={p.fontScale === v} onClick={() => setP((x) => void (x.fontScale = v as number))}>{l}</Chip>)}
                </div>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-sm">Reduzir animações</span>
                <Toggle label="Reduzir animações" checked={p.reduceMotion} onChange={(v) => setP((x) => void (x.reduceMotion = v))} />
              </div>
            </div>
          </Card>
        </div>

        <div className="space-y-5">
          <Card icon={<User />} before="Você">
            <div className="flex items-center gap-4">
              <PhotoInput onPick={(avatar) => setP((x) => void (x.avatar = avatar))} className="grid size-20 shrink-0 place-items-center overflow-hidden rounded-full bg-accent-soft text-3xl text-accent">
                {p.avatar ? <Photo src={p.avatar} className="size-full" /> : (p.name || '?').slice(0, 1).toUpperCase()}
              </PhotoInput>
              <Field className="flex-1" label="Seu nome" value={p.name} onChange={(e) => setP((x) => void (x.name = e.target.value))} />
            </div>
          </Card>

          <Card icon={<Moon />} before="" italic="Sono" subtitle="Arraste ou toque no dial">
            <SleepDial value={p.sleepGoal} onChange={(v) => setP((x) => void (x.sleepGoal = v))} />
            <div className="mt-2 flex items-center justify-between gap-3">
              <div>
                <p className="flex items-center gap-2 text-sm font-semibold">Na cama até as <input type="time" value={p.bedtime} onChange={(e) => setP((x) => void (x.bedtime = e.target.value))} className="rounded-lg bg-surface-strong px-1.5 py-0.5" aria-label="Horário de dormir" /></p>
                <p className="text-xs text-muted">Luzes apagadas às {p.bedtime} para acordar às {wakeStr}</p>
              </div>
              <Toggle label="Lembrete da hora de dormir" checked={p.bedtimeOn} onChange={(v) => setP((x) => void (x.bedtimeOn = v))} />
            </div>
            <div className="mt-5 flex h-20 items-end gap-2" aria-label="Sono nos últimos 7 dias">
              {sleepWeek.map((d) => {
                const v = s.sleep[d]
                return (
                  <div key={d} className="flex flex-1 flex-col items-center gap-1">
                    <div className="w-full rounded-lg transition-all" title={v ? `${v}h` : 'sem registro'}
                      style={{ height: `${v ? Math.max(12, (v / 10) * 64) : 6}px`, background: v ? (v >= p.sleepGoal ? 'var(--accent)' : 'color-mix(in oklch, var(--accent) 45%, transparent)') : 'var(--surface-strong)' }} />
                    <span className="text-[10px] text-muted">{fmt(d, 'EEEEE')}</span>
                  </div>
                )
              })}
            </div>
            <p className="mt-2 text-[11px] text-muted">Registre a noite na tela Hoje.</p>
          </Card>

          <Card icon={<Smartphone />} before="Instalar no" italic="celular" subtitle="Abre como app, funciona sem internet">
            {installEvt ? (
              <Button icon={<Download />} onClick={async () => { await installEvt.prompt(); setInstallEvt(null) }}>Instalar agora</Button>
            ) : (
              <Button variant="secondary" onClick={() => setIosHelp(true)}>Como instalar</Button>
            )}
          </Card>

          <Card icon={<Database />} before="Seus" italic="dados" subtitle={authEnabled ? 'Salvos na sua conta: aparecem em qualquer aparelho em que você entrar 💾' : 'Ficam só neste aparelho. Faça backup de vez em quando 💾'}>
            <div className="flex flex-wrap gap-2">
              <Button variant="secondary" icon={<Download />} onClick={exportFile}>Exportar backup</Button>
              <Button variant="secondary" icon={<Upload />} onClick={() => fileRef.current?.click()}>Importar</Button>
              <input ref={fileRef} type="file" accept="application/json" hidden onChange={async (e) => {
                const f = e.target.files?.[0]
                if (!f) return
                if (!confirm('Importar vai substituir todos os seus dados atuais. Continuar?')) return
                const r = s.importData(await f.text())
                toast(r.ok ? 'Backup restaurado ✨' : r.error!)
                e.target.value = ''
              }} />
            </div>
            <div className="mt-4 flex flex-wrap gap-2 border-t border-ink/[0.06] pt-4">
              {s.isSample && <Button size="sm" variant="ghost" onClick={() => { if (confirm('Apagar todos os dados de exemplo e começar do zero? Seu nome, cor e preferências ficam.')) { s.clearSample(); toast('Pronto! Página em branco 🤍') } }}>Apagar dados de exemplo</Button>}
              <Button size="sm" variant="danger" onClick={() => { if (confirm('Apagar TUDO deste aparelho? Isso não pode ser desfeito.') && confirm('Tem certeza mesmo? Faça um backup antes se tiver dúvida.')) s.resetAll() }}>Apagar tudo</Button>
              {authEnabled && <Button size="sm" variant="ghost" onClick={() => getSupabase().then((sb) => signOutAndClear(sb))}>Sair da conta</Button>}
            </div>
          </Card>
        </div>
      </div>

      <Card className="mt-5" icon={<LifeBuoy />} before="" italic="Suporte" subtitle="Precisa de ajuda ou quer pedir reembolso? Fale com a gente">
        <p className="text-sm text-muted">Para qualquer suporte necessário ou reembolso, entre em contato pelo email:</p>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <a href={`mailto:${APP.supportEmail}`} className="inline-flex items-center gap-2 rounded-xl bg-accent-soft px-3.5 py-2 text-sm font-semibold text-accent transition hover:brightness-95">
            <Mail className="size-4" />{APP.supportEmail}
          </a>
          <Button size="sm" variant="ghost" icon={<Copy />} onClick={() => navigator.clipboard?.writeText(APP.supportEmail).then(() => toast('Email copiado 📋'), () => toast(APP.supportEmail))}>Copiar</Button>
        </div>
      </Card>

      <Modal open={customOpen} onClose={() => setCustomOpen(false)} title={<span>Sua <em className="text-accent">cor</em></span>} footer={<Button onClick={() => setCustomOpen(false)}>Pronto</Button>}>
        <p className="mb-4 text-sm text-muted">Escolha uma cor e o app cria um tema inteiro, harmonizado, a partir dela.</p>
        <HueWheel value={p.customColor ?? '#c48bb0'} onChange={(hex) => setP((x) => { x.customColor = hex; x.themeId = 'custom' })} />
      </Modal>

      <Modal open={iosHelp} onClose={() => setIosHelp(false)} title="Instalar como app">
        <div className="space-y-5 text-sm">
          <div>
            <p className="serif mb-2 text-lg">iPhone (Safari)</p>
            <ol className="list-decimal space-y-1 pl-5 text-muted">
              <li>Abra o planner no <b className="text-ink">Safari</b>.</li>
              <li>Toque em <b className="text-ink">Compartilhar</b> (quadrado com seta ↑).</li>
              <li>Escolha <b className="text-ink">Adicionar à Tela de Início</b>.</li>
            </ol>
          </div>
          <div>
            <p className="serif mb-2 text-lg">Android (Chrome)</p>
            <ol className="list-decimal space-y-1 pl-5 text-muted">
              <li>Toque no menu <b className="text-ink">⋮</b>.</li>
              <li>Escolha <b className="text-ink">Instalar app</b> ou <b className="text-ink">Adicionar à tela inicial</b>.</li>
            </ol>
          </div>
        </div>
      </Modal>
    </div>
  )
}

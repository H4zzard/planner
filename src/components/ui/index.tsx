import { AnimatePresence, animate, motion, useMotionValue, useTransform } from 'framer-motion'
import { Check as CheckIcon, Minus, Plus, X } from 'lucide-react'
import { useEffect, useRef, useState, type ComponentProps, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { create } from 'zustand'
import { ART, isArt } from '@/data/art'
import { chart, compressImage, cx } from '@/lib/util'

/* ---------------- Tipografia ---------------- */

export function Title({
  before,
  italic,
  after,
  as: Tag = 'h2',
  className,
}: {
  before?: ReactNode
  italic?: ReactNode
  after?: ReactNode
  as?: 'h1' | 'h2' | 'h3'
  className?: string
}) {
  return (
    <Tag className={cx('serif tracking-tight text-ink', className)}>
      {before}
      {before && italic ? ' ' : ''}
      {italic && <em className="font-normal text-accent italic">{italic}</em>}
      {after}
    </Tag>
  )
}

export function PageHeader({
  before,
  italic,
  after,
  subtitle,
  right,
}: {
  before?: ReactNode
  italic?: ReactNode
  after?: ReactNode
  subtitle?: ReactNode
  right?: ReactNode
}) {
  return (
    <header className="mb-6 flex items-start justify-between gap-4 md:mb-8">
      <div className="min-w-0">
        <Title as="h1" before={before} italic={italic} after={after} className="text-[2.4rem] leading-[1.05] font-medium md:text-6xl" />
        {subtitle && <p className="mt-2 text-sm text-muted md:text-base">{subtitle}</p>}
      </div>
      {right}
    </header>
  )
}

/* ---------------- Card ---------------- */

export function Card({
  icon,
  before,
  italic,
  after,
  subtitle,
  action,
  children,
  className,
  pad = true,
}: {
  icon?: ReactNode
  before?: ReactNode
  italic?: ReactNode
  after?: ReactNode
  subtitle?: ReactNode
  action?: ReactNode
  children?: ReactNode
  className?: string
  pad?: boolean
}) {
  const hasHead = icon || before || italic || action
  return (
    <section className={cx('glass rounded-[26px]', pad && 'p-5 md:p-6', className)}>
      {hasHead && (
        <div className="mb-4 flex items-start gap-3">
          {icon && (
            <span className="glass-strong grid size-10 shrink-0 place-items-center rounded-full text-ink [&>svg]:size-[18px]">
              {icon}
            </span>
          )}
          <div className="min-w-0 flex-1">
            <Title as="h3" before={before} italic={italic} after={after} className="text-xl leading-tight md:text-[1.45rem]" />
            {subtitle && <p className="mt-0.5 text-[13px] text-muted">{subtitle}</p>}
          </div>
          {action}
        </div>
      )}
      {children}
    </section>
  )
}

/* ---------------- Botões ---------------- */

type BtnProps = ComponentProps<'button'> & {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger'
  size?: 'sm' | 'md' | 'lg'
  icon?: ReactNode
}
export function Button({ variant = 'primary', size = 'md', icon, className, children, ...p }: BtnProps) {
  return (
    <button
      type="button"
      {...p}
      className={cx(
        'focus-ring inline-flex items-center justify-center gap-2 rounded-full font-medium transition active:scale-[0.97] disabled:opacity-40 [&>svg]:size-4',
        size === 'sm' && 'h-9 px-3.5 text-[13px]',
        size === 'md' && 'h-11 px-5 text-sm',
        size === 'lg' && 'h-13 px-7 text-base',
        variant === 'primary' && 'bg-ink text-ink-contrast shadow-[0_10px_24px_-12px_var(--shadow)] hover:opacity-90',
        variant === 'secondary' && 'glass-strong text-ink hover:bg-surface-strong',
        variant === 'ghost' && 'text-muted hover:bg-surface hover:text-ink',
        variant === 'danger' && 'bg-red-500/10 text-red-700 hover:bg-red-500/15 dark:text-red-300',
        className,
      )}
    >
      {icon}
      {children}
    </button>
  )
}

export function IconButton({ label, className, children, ...p }: ComponentProps<'button'> & { label: string }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      {...p}
      className={cx(
        'focus-ring grid size-10 shrink-0 place-items-center rounded-full text-muted transition hover:bg-surface-strong hover:text-ink active:scale-95 [&>svg]:size-[18px]',
        className,
      )}
    >
      {children}
    </button>
  )
}

export function Chip({
  active,
  color,
  className,
  children,
  ...p
}: Omit<ComponentProps<'button'>, 'color'> & { active?: boolean; color?: number }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      {...p}
      className={cx(
        'focus-ring inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full px-3.5 text-[13px] font-medium transition active:scale-95',
        active ? 'bg-surface-strong text-ink shadow-[0_6px_18px_-10px_var(--shadow)] ring-1 ring-accent/30' : 'bg-surface text-muted hover:text-ink',
        className,
      )}
    >
      {color !== undefined && <span className="size-2 rounded-full" style={{ background: chart(color) }} />}
      {children}
    </button>
  )
}

/* ---------------- Controles ---------------- */

export function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={cx('focus-ring relative h-8 w-14 shrink-0 rounded-full transition-colors', checked ? 'bg-accent' : 'bg-ink/15')}
    >
      <motion.span
        layout
        transition={{ type: 'spring', stiffness: 500, damping: 32 }}
        className={cx('absolute top-1 size-6 rounded-full bg-white shadow', checked ? 'right-1' : 'left-1')}
      />
    </button>
  )
}

export function Check({
  checked,
  onChange,
  label,
  size = 26,
}: {
  checked: boolean
  onChange: (v: boolean) => void
  label: string
  size?: number
}) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      style={{ width: size, height: size }}
      className={cx(
        'focus-ring grid shrink-0 place-items-center rounded-full border-[1.5px] transition-colors',
        checked ? 'border-accent bg-accent text-accent-contrast' : 'border-ink/20 bg-surface-strong hover:border-accent',
      )}
    >
      <AnimatePresence>
        {checked && (
          <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} transition={{ type: 'spring', stiffness: 600, damping: 25 }}>
            <CheckIcon strokeWidth={3} style={{ width: size * 0.55, height: size * 0.55 }} />
          </motion.span>
        )}
      </AnimatePresence>
    </button>
  )
}

/** Linha com checkbox + texto riscado quando marcado. */
export function CheckRow({
  checked,
  onChange,
  children,
  right,
  className,
}: {
  checked: boolean
  onChange: (v: boolean) => void
  children: ReactNode
  right?: ReactNode
  className?: string
}) {
  return (
    <div className={cx('group flex min-h-12 items-center gap-3 border-b border-ink/[0.06] py-2 last:border-0', className)}>
      <div className={cx('min-w-0 flex-1 text-[15px] transition', checked && 'text-muted line-through decoration-ink/30')}>{children}</div>
      {right}
      <Check checked={checked} onChange={onChange} label={typeof children === 'string' ? children : 'marcar'} />
    </div>
  )
}

export function Progress({ value, color, className, height = 6 }: { value: number; color?: string; className?: string; height?: number }) {
  return (
    <div className={cx('w-full overflow-hidden rounded-full bg-ink/[0.07]', className)} style={{ height }}>
      <motion.div
        className="h-full rounded-full"
        style={{ background: color ?? 'linear-gradient(90deg, var(--accent-soft), var(--accent))' }}
        initial={false}
        animate={{ width: `${Math.max(0, Math.min(100, value))}%` }}
        transition={{ type: 'spring', stiffness: 120, damping: 20 }}
      />
    </div>
  )
}

export function Ring({
  value,
  size = 120,
  stroke = 8,
  ticks = false,
  color = 'var(--accent)',
  children,
}: {
  value: number
  size?: number
  stroke?: number
  ticks?: boolean
  color?: string
  children?: ReactNode
}) {
  const r = (size - stroke) / 2 - (ticks ? 8 : 0)
  const c = 2 * Math.PI * r
  return (
    <div className="relative grid place-items-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        {ticks &&
          Array.from({ length: 60 }, (_, i) => {
            const a = (i / 60) * Math.PI * 2
            const R1 = size / 2 - 2
            const R2 = size / 2 - (i % 5 === 0 ? 8 : 5)
            return (
              <line
                key={i}
                x1={size / 2 + Math.cos(a) * R1}
                y1={size / 2 + Math.sin(a) * R1}
                x2={size / 2 + Math.cos(a) * R2}
                y2={size / 2 + Math.sin(a) * R2}
                stroke={i / 60 <= value / 100 ? color : 'currentColor'}
                className="text-ink/15"
                strokeWidth={1.2}
              />
            )
          })}
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="currentColor" className="text-ink/[0.07]" strokeWidth={stroke} />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          initial={{ strokeDashoffset: c }}
          animate={{ strokeDashoffset: c - (c * Math.max(0, Math.min(100, value))) / 100 }}
          transition={{ duration: 1, ease: 'easeOut' }}
        />
      </svg>
      <div className="absolute inset-0 grid place-items-center text-center">{children}</div>
    </div>
  )
}

export function Stepper({
  value,
  onChange,
  min = 0,
  max = 9999,
  step = 1,
  children,
  hold = false,
}: {
  value: number
  onChange: (v: number) => void
  min?: number
  max?: number
  step?: number
  children?: ReactNode
  /** segurar o botão acelera */
  hold?: boolean
}) {
  const timer = useRef<number | undefined>(undefined)
  const val = useRef(value)
  val.current = value
  const bump = (dir: 1 | -1) => onChange(Math.min(max, Math.max(min, +(val.current + dir * step).toFixed(2))))
  const start = (dir: 1 | -1) => {
    if (!hold) return
    let speed = 220
    const tick = () => {
      bump(dir)
      speed = Math.max(40, speed * 0.85)
      timer.current = window.setTimeout(tick, speed)
    }
    timer.current = window.setTimeout(tick, 400)
  }
  const stop = () => window.clearTimeout(timer.current)
  const btn = (dir: 1 | -1) => (
    <button
      type="button"
      aria-label={dir > 0 ? 'Aumentar' : 'Diminuir'}
      onClick={() => bump(dir)}
      onPointerDown={() => start(dir)}
      onPointerUp={stop}
      onPointerLeave={stop}
      className="focus-ring glass-strong grid size-11 place-items-center rounded-full text-ink transition active:scale-90"
    >
      {dir > 0 ? <Plus className="size-4" /> : <Minus className="size-4" />}
    </button>
  )
  return (
    <div className="flex items-center justify-between gap-3">
      {btn(-1)}
      <div className="min-w-0 flex-1 text-center text-sm text-muted">{children}</div>
      {btn(1)}
    </div>
  )
}

/** Número que "conta" até o valor. */
export function AnimatedNumber({ value, format = (n: number) => Math.round(n).toString() }: { value: number; format?: (n: number) => string }) {
  const mv = useMotionValue(value)
  const text = useTransform(mv, (v) => format(v))
  useEffect(() => {
    const c = animate(mv, value, { duration: 0.9, ease: 'easeOut' })
    return () => c.stop()
  }, [value, mv])
  return <motion.span>{text}</motion.span>
}

/* ---------------- Formulários ---------------- */

export function Field({ label, className, ...p }: ComponentProps<'input'> & { label?: string }) {
  return (
    <label className={cx('block', className)}>
      {label && <span className="mb-1.5 block text-xs font-medium text-muted">{label}</span>}
      <input
        {...p}
        className="focus-ring h-11 w-full rounded-2xl border border-line bg-surface-strong px-4 text-[15px] text-ink placeholder:text-muted/70"
      />
    </label>
  )
}

export function TextArea({ label, className, ...p }: ComponentProps<'textarea'> & { label?: string }) {
  return (
    <label className={cx('block', className)}>
      {label && <span className="mb-1.5 block text-xs font-medium text-muted">{label}</span>}
      <textarea
        {...p}
        className="focus-ring min-h-24 w-full rounded-2xl border border-line bg-surface-strong px-4 py-3 text-[15px] text-ink placeholder:text-muted/70"
      />
    </label>
  )
}

export function Select({
  label,
  options,
  className,
  ...p
}: ComponentProps<'select'> & { label?: string; options: { value: string | number; label: string }[] }) {
  return (
    <label className={cx('block', className)}>
      {label && <span className="mb-1.5 block text-xs font-medium text-muted">{label}</span>}
      <select {...p} className="focus-ring h-11 w-full rounded-2xl border border-line bg-surface-strong px-3 text-[15px] text-ink">
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </label>
  )
}

/** Campo de "adicionar" com botão +. */
export function InlineAdd({ placeholder, onAdd, className }: { placeholder: string; onAdd: (v: string) => void; className?: string }) {
  const [v, setV] = useState('')
  const submit = () => {
    if (!v.trim()) return
    onAdd(v.trim())
    setV('')
  }
  return (
    <form
      className={cx('flex items-center gap-2 rounded-full bg-surface-strong p-1 pl-4 ring-1 ring-line', className)}
      onSubmit={(e) => {
        e.preventDefault()
        submit()
      }}
    >
      <input
        value={v}
        onChange={(e) => setV(e.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
        className="h-10 min-w-0 flex-1 bg-transparent text-[15px] text-ink outline-none placeholder:text-muted/70"
      />
      <button type="submit" aria-label="Adicionar" className="focus-ring grid size-10 place-items-center rounded-full bg-accent-soft text-accent transition active:scale-90">
        <Plus className="size-4" />
      </button>
    </form>
  )
}

/* ---------------- Modal / Sheet ---------------- */

export function Modal({
  open,
  onClose,
  title,
  children,
  footer,
  wide,
}: {
  open: boolean
  onClose: () => void
  title?: ReactNode
  children: ReactNode
  footer?: ReactNode
  wide?: boolean
}) {
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = prev
    }
  }, [open, onClose])
  return createPortal(
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-end justify-center md:items-center" role="dialog" aria-modal="true">
          <motion.div
            className="absolute inset-0 bg-ink/25 backdrop-blur-[3px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />
          <motion.div
            initial={{ y: 40, opacity: 0, scale: 0.98 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 40, opacity: 0, scale: 0.98 }}
            transition={{ type: 'spring', stiffness: 380, damping: 34 }}
            className={cx(
              'relative flex max-h-[92dvh] w-full flex-col overflow-hidden rounded-t-[30px] bg-[color-mix(in_oklch,var(--bg-to)_92%,white)] shadow-2xl md:rounded-[30px] dark:bg-[color-mix(in_oklch,var(--bg-from)_94%,black)]',
              wide ? 'md:max-w-3xl' : 'md:max-w-lg',
            )}
          >
            <div className="mx-auto mt-2 h-1.5 w-10 rounded-full bg-ink/15 md:hidden" />
            <div className="flex items-center gap-3 px-6 pt-4 pb-2">
              <div className="serif min-w-0 flex-1 text-2xl">{title}</div>
              <IconButton label="Fechar" onClick={onClose}>
                <X />
              </IconButton>
            </div>
            <div className="flex-1 overflow-y-auto px-6 pb-6">{children}</div>
            {footer && <div className="flex justify-end gap-2 border-t border-ink/[0.06] px-6 py-4 pb-[max(1rem,env(safe-area-inset-bottom))]">{footer}</div>}
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body,
  )
}

/* ---------------- Estado vazio ---------------- */

export function Empty({ emoji, title, text, action }: { emoji: string; title: string; text?: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center px-4 py-8 text-center">
      <div className="glass-strong mb-3 grid size-16 place-items-center rounded-full text-3xl">{emoji}</div>
      <p className="serif text-xl text-ink">{title}</p>
      {text && <p className="mt-1 max-w-xs text-sm text-muted">{text}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  )
}

/* ---------------- Foto ---------------- */

/** Mostra uma foto enviada (dataURL) ou uma das artes padrão (art:chave). */
export function Photo({ src, alt = '', className, emojiSize = '2.2rem' }: { src?: string; alt?: string; className?: string; emojiSize?: string }) {
  if (src && !isArt(src)) return <img src={src} alt={alt} className={cx('object-cover', className)} loading="lazy" />
  const art = ART[(src ?? 'art:flores').slice(4)] ?? ART.flores
  return (
    <div
      role="img"
      aria-label={alt || art.label}
      className={cx('relative grid place-items-center overflow-hidden', className)}
      style={{
        background: `radial-gradient(120% 90% at 20% 10%, color-mix(in oklch, ${chart(art.a - 1)} 55%, white), transparent 60%), linear-gradient(160deg, color-mix(in oklch, ${chart(art.a - 1)} 70%, white), color-mix(in oklch, ${chart(art.b - 1)} 80%, black 5%))`,
      }}
    >
      <span className="absolute -right-6 -bottom-8 size-24 rounded-full bg-white/25 blur-xl" />
      <span className="drop-shadow-[0_6px_10px_rgba(0,0,0,0.18)]" style={{ fontSize: emojiSize }}>
        {art.emoji}
      </span>
    </div>
  )
}

/* ---------------- Toast ---------------- */

type ToastT = { id: number; text: string; undo?: () => void }
const useToasts = create<{ list: ToastT[] }>(() => ({ list: [] }))
let tid = 0
export function toast(text: string, undo?: () => void) {
  const id = ++tid
  useToasts.setState((s) => ({ list: [...s.list, { id, text, undo }] }))
  setTimeout(() => useToasts.setState((s) => ({ list: s.list.filter((t) => t.id !== id) })), 4500)
}
export function Toaster() {
  const list = useToasts((s) => s.list)
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-24 z-[60] flex flex-col items-center gap-2 px-4 md:bottom-6">
      <AnimatePresence>
        {list.map((t) => (
          <motion.div
            key={t.id}
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 10, opacity: 0 }}
            className="pointer-events-auto flex items-center gap-4 rounded-full bg-ink px-5 py-3 text-sm text-ink-contrast shadow-xl"
            role="status"
          >
            {t.text}
            {t.undo && (
              <button
                className="font-semibold underline underline-offset-2"
                onClick={() => {
                  t.undo!()
                  useToasts.setState((s) => ({ list: s.list.filter((x) => x.id !== t.id) }))
                }}
              >
                Desfazer
              </button>
            )}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  )
}

/** Grade de cores (paleta do tema) para escolher a cor de um item. */
export function ColorPick({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  return (
    <div className="flex gap-2">
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <button
          key={i}
          type="button"
          aria-label={`Cor ${i + 1}`}
          onClick={() => onChange(i)}
          className={cx('focus-ring size-8 rounded-full transition', value === i && 'ring-2 ring-ink ring-offset-2 ring-offset-transparent')}
          style={{ background: chart(i) }}
        />
      ))}
    </div>
  )
}

/** Botão de upload de foto (já comprime). */
export function PhotoInput({ onPick, children, className }: { onPick: (dataUrl: string) => void; children: ReactNode; className?: string }) {
  const ref = useRef<HTMLInputElement>(null)
  return (
    <>
      <button type="button" className={className} onClick={() => ref.current?.click()}>
        {children}
      </button>
      <input
        ref={ref}
        type="file"
        accept="image/*"
        hidden
        onChange={async (e) => {
          const f = e.target.files?.[0]
          if (!f) return
          onPick(await compressImage(f))
          e.target.value = ''
        }}
      />
    </>
  )
}

/** Container com entrada escalonada dos filhos. */
export function Stagger({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <motion.div className={className} initial="hidden" animate="show" variants={{ show: { transition: { staggerChildren: 0.06 } } }}>
      {children}
    </motion.div>
  )
}
export function Item({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <motion.div
      className={className}
      variants={{ hidden: { opacity: 0, y: 14 }, show: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 260, damping: 26 } } }}
    >
      {children}
    </motion.div>
  )
}

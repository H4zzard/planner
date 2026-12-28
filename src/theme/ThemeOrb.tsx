import { motion } from 'framer-motion'
import { cx } from '@/lib/util'

/** Esfera 3D de cor, usada para escolher o tema. */
export function ThemeOrb({
  color,
  name,
  selected,
  onClick,
  size = 64,
  children,
}: {
  color: string
  name: string
  selected?: boolean
  onClick?: () => void
  size?: number
  children?: React.ReactNode
}) {
  return (
    <button type="button" onClick={onClick} aria-pressed={selected} aria-label={`Tema ${name}`} className="focus-ring group flex flex-col items-center gap-2 rounded-3xl p-1">
      <span className="relative grid place-items-center" style={{ width: size + 14, height: size + 14 }}>
        {selected && (
          <motion.span
            layoutId="orb-ring"
            className="absolute inset-0 rounded-full border-2 border-ink"
            transition={{ type: 'spring', stiffness: 400, damping: 30 }}
          />
        )}
        <span
          className={cx('relative grid place-items-center rounded-full transition duration-300 group-hover:scale-105 group-active:scale-95')}
          style={{
            width: size,
            height: size,
            background: `radial-gradient(circle at 32% 28%, color-mix(in oklch, ${color} 25%, white) 0%, ${color} 45%, color-mix(in oklch, ${color} 70%, black) 100%)`,
            boxShadow: `0 10px 22px -8px color-mix(in oklch, ${color} 70%, transparent), inset -4px -6px 12px rgba(0,0,0,0.12), inset 4px 4px 10px rgba(255,255,255,0.35)`,
          }}
        >
          <span className="absolute top-[14%] left-[22%] h-[22%] w-[30%] rotate-[-30deg] rounded-full bg-white/60 blur-[2px]" />
          {children}
        </span>
      </span>
      <span className={cx('text-[13px]', selected ? 'font-semibold text-ink' : 'text-muted')}>{name}</span>
    </button>
  )
}

import { AnimatePresence, motion } from 'framer-motion'
import { LayoutGrid, Plus, Settings2 } from 'lucide-react'
import { useEffect, useState } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { create } from 'zustand'
import { Modal, Photo, Toaster } from '@/components/ui'
import { APP } from '@/config'
import { cx } from '@/lib/util'
import { useStore } from '@/store'
import { GROUPS, MODULES } from './modules'
import { QuickAdd } from './QuickAdd'

export const useQuick = create<{ open: boolean; set: (v: boolean) => void }>((set) => ({ open: false, set: (open) => set({ open }) }))

export function useEnabledModules() {
  const off = useStore((s) => s.profile.modulesOff)
  return MODULES.filter((m) => !off.includes(m.id))
}

export function Brand({ className }: { className?: string }) {
  return (
    <span className={cx('serif text-[1.7rem] leading-none tracking-tight text-ink', className)}>
      {APP.name} <em className="text-accent">{APP.number}</em>
    </span>
  )
}

function Avatar({ size = 36 }: { size?: number }) {
  const p = useStore((s) => s.profile)
  return p.avatar ? (
    <span className="block shrink-0 overflow-hidden rounded-full" style={{ width: size, height: size }}>
      <Photo src={p.avatar} className="size-full" alt={p.name} />
    </span>
  ) : (
    <span className="grid place-items-center rounded-full bg-accent-soft font-semibold text-accent" style={{ width: size, height: size }}>
      {(p.name || 'V').slice(0, 1).toUpperCase()}
    </span>
  )
}

function Sidebar() {
  const mods = useEnabledModules()
  const openQuick = useQuick((s) => s.set)
  const name = useStore((s) => s.profile.name)
  return (
    <aside className="glass sticky top-4 hidden h-[calc(100dvh-2rem)] w-[248px] shrink-0 flex-col rounded-[28px] p-4 lg:flex">
      <div className="px-2 pt-2 pb-5">
        <Brand />
      </div>
      <button
        onClick={() => openQuick(true)}
        className="focus-ring mb-4 flex h-11 items-center justify-center gap-2 rounded-full bg-ink text-sm font-medium text-ink-contrast shadow-[0_12px_24px_-14px_var(--shadow)] transition hover:opacity-90 active:scale-[0.98]"
      >
        <Plus className="size-4" /> Adicionar rápido
        <kbd className="ml-1 rounded bg-white/15 px-1.5 text-[10px] opacity-70">⌘K</kbd>
      </button>
      <nav className="no-scrollbar -mx-1 flex-1 overflow-y-auto px-1" aria-label="Módulos">
        {GROUPS.map((g) => {
          const items = mods.filter((m) => m.group === g)
          if (!items.length) return null
          return (
            <div key={g} className="mb-3">
              <p className="px-3 pt-1 pb-1 text-[11px] font-medium tracking-wide text-muted/80">{g}</p>
              {items.map((m) => (
                <NavLink key={m.id} to={m.path} end={m.path === '/'} className="focus-ring relative block rounded-2xl">
                  {({ isActive }) => (
                    <span className={cx('relative flex h-10 items-center gap-3 rounded-2xl px-3 text-[14px] transition', isActive ? 'font-semibold text-ink' : 'text-ink/75 hover:text-ink')}>
                      {isActive && (
                        <motion.span layoutId="nav-active" className="glass-strong absolute inset-0 rounded-2xl" transition={{ type: 'spring', stiffness: 420, damping: 34 }} />
                      )}
                      <m.icon className="relative size-[17px]" strokeWidth={1.7} />
                      <span className="relative">{m.name}</span>
                    </span>
                  )}
                </NavLink>
              ))}
            </div>
          )
        })}
      </nav>
      <NavLink to="/perfil" className={({ isActive }) => cx('focus-ring mt-2 flex items-center gap-3 rounded-2xl p-2 transition hover:bg-surface-strong', isActive && 'bg-surface-strong')}>
        <Avatar />
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-medium text-ink">{name || 'Você'}</span>
          <span className="block text-xs text-muted">Deixe do seu jeito</span>
        </span>
        <Settings2 className="size-4 text-muted" />
      </NavLink>
    </aside>
  )
}

function MobileNav() {
  const mods = useEnabledModules()
  const openQuick = useQuick((s) => s.set)
  const [more, setMore] = useState(false)
  const loc = useLocation()
  useEffect(() => {
    setMore(false)
  }, [loc.pathname])
  const pick = ['hoje', 'semana', 'financas', 'metas', 'cardapio', 'notas']
  const quick = pick.map((id) => mods.find((m) => m.id === id)).filter(Boolean).slice(0, 4) as typeof mods
  const left = quick.slice(0, 2)
  const right = quick.slice(2, 3)
  const item = (m: (typeof mods)[number]) => (
    <NavLink key={m.id} to={m.path} end={m.path === '/'} className={({ isActive }) => cx('flex flex-1 flex-col items-center gap-0.5 py-1 text-[10.5px]', isActive ? 'text-accent' : 'text-muted')}>
      <m.icon className="size-[21px]" strokeWidth={1.7} />
      {m.name.split(' ')[0]}
    </NavLink>
  )
  return (
    <>
      <nav className="glass fixed inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-40 flex items-center rounded-[26px] px-2 py-1.5 lg:hidden" aria-label="Navegação">
        {left.map(item)}
        <div className="flex flex-1 justify-center">
          <button aria-label="Adicionar rápido" onClick={() => openQuick(true)} className="-mt-7 grid size-14 place-items-center rounded-full bg-ink text-ink-contrast shadow-[0_14px_26px_-10px_var(--shadow)] active:scale-95">
            <Plus className="size-6" />
          </button>
        </div>
        {right.map(item)}
        <button onClick={() => setMore(true)} className="flex flex-1 flex-col items-center gap-0.5 py-1 text-[10.5px] text-muted">
          <LayoutGrid className="size-[21px]" strokeWidth={1.7} />
          Mais
        </button>
      </nav>
      <Modal open={more} onClose={() => setMore(false)} title={<Brand />}>
        {GROUPS.map((g) => {
          const items = mods.filter((m) => m.group === g)
          if (!items.length) return null
          return (
            <div key={g} className="mb-4">
              <p className="mb-2 text-xs font-medium text-muted">{g}</p>
              <div className="grid grid-cols-3 gap-2">
                {items.map((m) => (
                  <NavLink key={m.id} to={m.path} end={m.path === '/'} className={({ isActive }) => cx('flex flex-col items-center gap-1.5 rounded-2xl p-3 text-center text-xs', isActive ? 'bg-surface-strong font-semibold text-ink' : 'bg-surface text-ink/80')}>
                    <m.icon className="size-5" strokeWidth={1.7} />
                    {m.name}
                  </NavLink>
                ))}
              </div>
            </div>
          )
        })}
        <NavLink to="/perfil" className="flex items-center gap-3 rounded-2xl bg-surface p-3">
          <Avatar />
          <span className="flex-1 text-sm font-medium">Perfil e personalizar</span>
          <Settings2 className="size-4 text-muted" />
        </NavLink>
      </Modal>
    </>
  )
}

export function Layout() {
  const loc = useLocation()
  const setQuick = useQuick((s) => s.set)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setQuick(true)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [setQuick])
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [loc.pathname])
  return (
    <div className="mx-auto flex max-w-[1500px] gap-5 p-3 md:p-4">
      <Sidebar />
      <main className="min-w-0 flex-1 px-1 pt-3 pb-32 md:px-4 lg:pt-6 lg:pb-12">
        <div className="mb-4 flex items-center justify-between lg:hidden">
          <Brand className="text-2xl" />
          <NavLink to="/perfil" aria-label="Perfil">
            <Avatar size={34} />
          </NavLink>
        </div>
        <AnimatePresence mode="wait">
          <motion.div key={loc.pathname} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.22 }}>
            <Outlet />
          </motion.div>
        </AnimatePresence>
      </main>
      <MobileNav />
      <QuickAdd />
      <Toaster />
    </div>
  )
}

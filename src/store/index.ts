import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import { produce, type Draft } from 'immer'
import { z } from 'zod'
import { defaultProfile, emptyData, sampleData } from './seed'
import type { Data } from './types'

/** Suba este número sempre que mudar o formato dos dados e escreva a migração abaixo. */
export const STORE_VERSION = 1

interface Store extends Data {
  /** Edita qualquer parte dos dados com "rascunho" mutável (immer). */
  update: (fn: (d: Draft<Data>) => void) => void
  startWithSample: () => void
  startEmpty: () => void
  clearSample: () => void
  resetAll: () => void
  importData: (json: string) => { ok: boolean; error?: string }
  exportData: () => string
}

export const pickData = (s: Store): Data => {
  // remove as funções, sobram só os dados
  const out: Record<string, unknown> = {}
  for (const [k, v] of Object.entries(s)) if (typeof v !== 'function') out[k] = v
  return out as unknown as Data
}

/** Validação mínima de um backup (garante que é um arquivo deste app). */
const BackupSchema = z.object({
  app: z.literal('florescer'),
  version: z.number(),
  data: z
    .object({
      profile: z.object({ name: z.string(), themeId: z.string() }).passthrough(),
      tasks: z.array(z.any()),
      expenses: z.array(z.any()),
    })
    .passthrough(),
})

export function migrate(persisted: unknown, version: number): Data {
  const s = (persisted ?? {}) as Partial<Data>
  // Exemplo de como migrar no futuro:
  // if (version < 2) { s.novoCampo = [] }
  void version
  // completa campos que possam faltar com os valores padrão
  const base = emptyData(defaultProfile())
  return { ...base, ...s, profile: { ...base.profile, ...(s.profile ?? {}) } } as Data
}

export const useStore = create<Store>()(
  persist(
    (set, get) => ({
      ...emptyData(),
      update: (fn) => set((s) => produce(pickData(s), fn)),
      startWithSample: () => set(() => sampleData({ ...get().profile, onboarded: true })),
      startEmpty: () => set(() => emptyData({ ...get().profile, onboarded: true })),
      clearSample: () => set(() => emptyData(get().profile)),
      resetAll: () => set(() => emptyData(defaultProfile())),
      exportData: () =>
        JSON.stringify({ app: 'florescer', version: STORE_VERSION, exportedAt: new Date().toISOString(), data: pickData(get()) }, null, 2),
      importData: (json) => {
        try {
          const parsed = BackupSchema.parse(JSON.parse(json))
          set(() => migrate(parsed.data, parsed.version))
          return { ok: true }
        } catch {
          return { ok: false, error: 'Este arquivo não parece um backup válido do planner.' }
        }
      },
    }),
    {
      name: 'florescer-data',
      version: STORE_VERSION,
      storage: createJSONStorage(() => localStorage),
      migrate: (p, v) => migrate(p, v) as unknown as Store,
      partialize: (s) => pickData(s as Store) as unknown as Store,
    },
  ),
)

export const useProfile = () => useStore((s) => s.profile)
export const update = (fn: (d: Draft<Data>) => void) => useStore.getState().update(fn)
export type { Data }

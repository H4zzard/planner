/**
 * Sistema de temas: cada tema nasce de UMA cor semente.
 * O gerador converte a cor para OKLCH e deriva fundo, vidro, destaque e
 * uma paleta de 6 cores harmônicas para gráficos, em claro e escuro.
 */

export type ThemePreset = { id: string; name: string; seed: string }

export const PRESETS: ThemePreset[] = [
  { id: 'rosa', name: 'Rosa', seed: '#d9809b' },
  { id: 'cereja', name: 'Cereja', seed: '#d65a6e' },
  { id: 'pessego', name: 'Pêssego', seed: '#e58e6a' },
  { id: 'manteiga', name: 'Manteiga', seed: '#d9ad3c' },
  { id: 'latte', name: 'Latte', seed: '#b98b70' },
  { id: 'salvia', name: 'Sálvia', seed: '#7fa77a' },
  { id: 'oliva', name: 'Oliva', seed: '#8a9455' },
  { id: 'ceu', name: 'Céu', seed: '#7aa0d4' },
  { id: 'oceano', name: 'Oceano', seed: '#3f8f9a' },
  { id: 'lilas', name: 'Lilás', seed: '#a888d8' },
  { id: 'terracota', name: 'Terracota', seed: '#c0674a' },
  { id: 'perola', name: 'Pérola', seed: '#a8a3a6' },
]

export type Tokens = Record<string, string>

// ---------- conversão de cor ----------
function hexToRgb(hex: string): [number, number, number] {
  let h = hex.replace('#', '')
  if (h.length === 3) h = h.split('').map((c) => c + c).join('')
  const n = parseInt(h, 16)
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]
}
const toLinear = (c: number) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)

export function hexToOklch(hex: string): { l: number; c: number; h: number } {
  const [r, g, b] = hexToRgb(hex).map(toLinear)
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b)
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b)
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b)
  const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s
  const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s
  const B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s
  const C = Math.sqrt(A * A + B * B)
  let H = (Math.atan2(B, A) * 180) / Math.PI
  if (H < 0) H += 360
  return { l: L, c: C, h: H }
}

const ok = (l: number, c: number, h: number, a?: number) =>
  `oklch(${l.toFixed(3)} ${c.toFixed(3)} ${(((h % 360) + 360) % 360).toFixed(1)}${a !== undefined ? ` / ${a}` : ''})`

/** Gera todos os tokens de um tema a partir de uma cor. */
export function buildTheme(seed: string, dark: boolean): Tokens {
  const { c: rawC, h } = hexToOklch(seed)
  const c = Math.min(rawC, 0.16)
  const neutral = c < 0.03 // Pérola e cores acinzentadas
  const cc = neutral ? 0.012 : c
  // paleta dos gráficos: gira a matiz de forma harmônica
  const offsets = [0, 38, -40, 75, 150, 200]
  const chart = offsets.map((o, i) =>
    neutral
      ? ok(dark ? 0.72 : 0.68, 0.06, h + o + i * 8)
      : ok(dark ? 0.74 : 0.7 - (i % 2) * 0.04, Math.max(0.07, cc * (i === 0 ? 0.9 : 0.6)), h + o),
  )

  const t: Tokens = dark
    ? {
        '--bg-from': ok(0.24, cc * 0.35, h),
        '--bg-to': ok(0.17, cc * 0.2, h + 25),
        '--bg-glow': ok(0.35, cc * 0.6, h, 0.55),
        '--surface': 'oklch(1 0 0 / 0.06)',
        '--surface-strong': 'oklch(1 0 0 / 0.12)',
        '--border': 'oklch(1 0 0 / 0.10)',
        '--ink': ok(0.96, 0.01, h),
        '--ink-contrast': ok(0.2, cc * 0.3, h),
        '--muted': ok(0.74, 0.02, h),
        '--accent': ok(0.78, neutral ? 0.02 : Math.min(cc * 1.1, 0.14), h),
        '--accent-soft': ok(0.38, cc * 0.5, h, 0.7),
        '--accent-contrast': ok(0.2, 0.02, h),
        '--shadow': 'oklch(0 0 0 / 0.35)',
      }
    : {
        '--bg-from': ok(0.93, cc * 0.32, h),
        '--bg-to': ok(0.975, cc * 0.12, h + 30),
        '--bg-glow': ok(0.88, cc * 0.5, h, 0.7),
        '--surface': 'oklch(1 0 0 / 0.58)',
        '--surface-strong': 'oklch(1 0 0 / 0.82)',
        '--border': 'oklch(1 0 0 / 0.75)',
        '--ink': ok(0.24, Math.min(cc * 0.25, 0.04), h),
        '--ink-contrast': ok(0.99, 0.005, h),
        '--muted': ok(0.5, Math.min(cc * 0.2, 0.03), h),
        '--accent': ok(neutral ? 0.45 : 0.55, neutral ? 0.02 : Math.min(cc * 1.05, 0.15), h),
        '--accent-soft': ok(0.9, cc * 0.35, h),
        '--accent-contrast': ok(0.99, 0.005, h),
        '--shadow': ok(0.45, cc * 0.4, h, 0.14),
      }
  chart.forEach((v, i) => (t[`--chart-${i + 1}`] = v))
  return t
}

export function seedFor(themeId: string, customColor?: string) {
  if (themeId === 'custom' && customColor) return customColor
  return (PRESETS.find((p) => p.id === themeId) ?? PRESETS[0]).seed
}

export type Mode = 'light' | 'dark' | 'auto'

export function isDark(mode: Mode) {
  if (mode === 'auto') return typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches
  return mode === 'dark'
}

export function applyTheme(themeId: string, mode: Mode, customColor?: string) {
  const dark = isDark(mode)
  const tokens = buildTheme(seedFor(themeId, customColor), dark)
  const root = document.documentElement
  Object.entries(tokens).forEach(([k, v]) => root.style.setProperty(k, v))
  root.classList.toggle('dark', dark)
  const meta = document.querySelector('meta[name="theme-color"]')
  if (meta) meta.setAttribute('content', tokens['--bg-from'])
  // cache para o script do index.html aplicar antes do primeiro paint (sem piscar)
  try {
    localStorage.setItem('flo-theme-cache', JSON.stringify({ tokens, dark }))
  } catch {
    /* modo privado */
  }
}

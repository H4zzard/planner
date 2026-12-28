export const uid = () =>
  (typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : Math.random().toString(36).slice(2) + Date.now().toString(36)
  ).slice(0, 12)

const brl = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })
const brl0 = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 })
export const money = (n: number, cents = true) => (cents ? brl : brl0).format(n)

/** "42,90" | "42.90" | "R$ 1.234,50" → número */
export function parseMoney(s: string): number {
  const clean = s.replace(/[^\d,.-]/g, '')
  if (!clean) return 0
  if (clean.includes(',')) return Number(clean.replace(/\./g, '').replace(',', '.')) || 0
  return Number(clean) || 0
}

export const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n))
export const pct = (a: number, b: number) => (b <= 0 ? 0 : clamp(Math.round((a / b) * 100), 0, 100))
export const chart = (i: number) => `var(--chart-${(((i % 6) + 6) % 6) + 1})`
export const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(' ')

/** Lê um arquivo de imagem e devolve um dataURL comprimido (webp). */
export function compressImage(file: File, max = 900, quality = 0.78): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    const url = URL.createObjectURL(file)
    img.onload = () => {
      const scale = Math.min(1, max / Math.max(img.width, img.height))
      const c = document.createElement('canvas')
      c.width = Math.round(img.width * scale)
      c.height = Math.round(img.height * scale)
      c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height)
      URL.revokeObjectURL(url)
      resolve(c.toDataURL('image/webp', quality))
    }
    img.onerror = reject
    img.src = url
  })
}

export async function confetti() {
  if (document.documentElement.classList.contains('reduce-motion')) return
  const { default: c } = await import('canvas-confetti')
  const s = getComputedStyle(document.documentElement)
  const colors = [1, 2, 3, 4].map((i) => s.getPropertyValue(`--chart-${i}`).trim())
  c({ particleCount: 90, spread: 75, origin: { y: 0.7 }, colors: colors.map(toHexSafe) })
}
// canvas-confetti não entende oklch: converte via canvas
function toHexSafe(color: string) {
  const c = document.createElement('canvas')
  c.width = c.height = 1
  const ctx = c.getContext('2d')!
  ctx.fillStyle = color
  ctx.fillRect(0, 0, 1, 1)
  const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data
  return '#' + [r, g, b].map((v) => v.toString(16).padStart(2, '0')).join('')
}

/**
 * "Fotos" padrão do app, desenhadas em CSS (gradiente da paleta do tema + emoji).
 * Assim o produto não depende de imagens de terceiros e combina com qualquer cor.
 * A usuária pode trocar por fotos próprias (upload) em qualquer lugar.
 */
export const ART: Record<string, { emoji: string; a: number; b: number; label: string }> = {
  lisboa: { emoji: '🚋', a: 4, b: 6, label: 'Viagem' },
  cafe: { emoji: '☕', a: 2, b: 4, label: 'Manhãs lentas' },
  casa: { emoji: '🪴', a: 5, b: 2, label: 'Casa' },
  quarto: { emoji: '🛏️', a: 1, b: 2, label: 'Descanso' },
  flores: { emoji: '💐', a: 1, b: 3, label: 'Flores' },
  mar: { emoji: '🌊', a: 6, b: 5, label: 'Mar' },
  pilates: { emoji: '🧘‍♀️', a: 3, b: 1, label: 'Movimento' },
  livros: { emoji: '📚', a: 4, b: 3, label: 'Leitura' },
  praia: { emoji: '🏝️', a: 6, b: 4, label: 'Praia' },
  montanha: { emoji: '🏔️', a: 5, b: 6, label: 'Serra' },
  dinheiro: { emoji: '🪙', a: 4, b: 5, label: 'Liberdade' },
  amor: { emoji: '💞', a: 1, b: 3, label: 'Amor' },
}
export const ART_KEYS = Object.keys(ART)
export const isArt = (s?: string) => !!s && s.startsWith('art:')

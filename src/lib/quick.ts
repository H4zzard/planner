import { addDays, nextDay, type Day } from 'date-fns'
import { iso } from './dates'
import { parseMoney } from './util'

export type QuickKind = 'tarefa' | 'evento' | 'gasto' | 'nota' | 'livro' | 'aniversario' | 'meta' | 'refeicao'

export interface QuickResult {
  kind: QuickKind
  title: string
  date?: string
  time?: string
  amount?: number
  categoryId?: string
  birthday?: string
}

const CATEGORY_WORDS: [string, RegExp][] = [
  ['comida', /(ifood|mercado|supermercado|feira|padaria|restaurante|lanche|almo[cç]o|jantar|caf[eé]|a[cç]ougue|pizza|comida)/i],
  ['casa', /(casa|aluguel|condom[ií]nio|luz|[aá]gua|internet|g[aá]s|limpeza|m[oó]vel|decora)/i],
  ['beleza', /(sal[aã]o|unha|esmalte|cabelo|maquiagem|batom|skincare|perfume|beleza|farm[aá]cia)/i],
  ['lazer', /(cinema|show|bar|passeio|uber|99|netflix|spotify|livro|presente|lazer)/i],
  ['viagem', /(passagem|hotel|airbnb|viagem|voo|mala)/i],
  ['poupanca', /(caixinha|poupan[cç]a|investi|reserva)/i],
]

const WEEKDAYS: [RegExp, Day][] = [
  [/\bdomingo\b/i, 0], [/\bsegunda\b/i, 1], [/\bter[cç]a\b/i, 2], [/\bquarta\b/i, 3],
  [/\bquinta\b/i, 4], [/\bsexta\b/i, 5], [/\bs[aá]bado\b/i, 6],
]

/** Interpreta uma frase solta e decide onde ela deve ser salva. Só regras, sem IA. */
export function parseQuick(input: string, now = new Date()): QuickResult {
  let text = input.trim()

  // nota
  const note = text.match(/^(ideia|nota|anotar|lembrar)\s*:?\s*(.+)$/i)
  if (note) return { kind: 'nota', title: note[2].trim() }

  // aniversário: "aniversário da Bia 12/03"
  const bday = text.match(/anivers[aá]rio\s+(?:d[aoe]s?\s+)?(.+?)\s+(\d{1,2})\/(\d{1,2})/i)
  if (bday) {
    return { kind: 'aniversario', title: bday[1].trim(), birthday: `${bday[3].padStart(2, '0')}-${bday[2].padStart(2, '0')}` }
  }

  // livro: "ler Torto Arado"
  const book = text.match(/^(ler|livro:?)\s+(.+)$/i)
  if (book) return { kind: 'livro', title: book[2].trim() }

  // meta
  const goal = text.match(/^(meta|objetivo)\s*:?\s*(.+)$/i)
  if (goal) return { kind: 'meta', title: goal[2].trim() }

  // gasto: "gastei 30 no ifood", "paguei R$ 42,90 mercado", "R$ 20 uber"
  const spent = text.match(/(gastei|paguei|comprei|gasto)?\s*(r\$\s*)?(\d+(?:[.,]\d{1,2})?)\s*(reais|conto)?/i)
  if (spent && (spent[1] || spent[2] || spent[4])) {
    const amount = parseMoney(spent[3])
    const cat = CATEGORY_WORDS.find(([, re]) => re.test(text))?.[0] ?? 'lazer'
    const desc = text.replace(spent[0], '').replace(/^\s*(no|na|em|de|com)\s+/i, '').trim()
    return { kind: 'gasto', title: capitalize(desc || 'Gasto'), amount, categoryId: cat, date: iso(now) }
  }

  // data
  let date: string | undefined
  if (/\bhoje\b/i.test(text)) { date = iso(now); text = text.replace(/\bhoje\b/i, '') }
  else if (/\bdepois de amanh[aã](?!\p{L})/iu.test(text)) { date = iso(addDays(now, 2)); text = text.replace(/\bdepois de amanh[aã](?!\p{L})/iu, '') }
  else if (/\bamanh[aã](?!\p{L})/iu.test(text)) { date = iso(addDays(now, 1)); text = text.replace(/\bamanh[aã](?!\p{L})/iu, '') }
  else {
    const dm = text.match(/\b(?:dia\s+)?(\d{1,2})\/(\d{1,2})\b/)
    if (dm) {
      let y = now.getFullYear()
      const cand = new Date(y, Number(dm[2]) - 1, Number(dm[1]))
      if (cand < new Date(now.getFullYear(), now.getMonth(), now.getDate())) y++
      date = iso(new Date(y, Number(dm[2]) - 1, Number(dm[1])))
      text = text.replace(dm[0], '')
    } else {
      for (const [re, day] of WEEKDAYS) {
        if (re.test(text)) {
          date = iso(nextDay(now, day))
          text = text.replace(re, '').replace(/\b(na|no|nesta|neste|pr[oó]xim[ao])\s*$/i, '')
          break
        }
      }
    }
  }

  // hora: 15h, 15:30, às 9h
  let time: string | undefined
  const tm = text.match(/\b(?:[àa]s\s+)?(\d{1,2})(?:h|:)(\d{2})?\b/i)
  if (tm) {
    time = `${tm[1].padStart(2, '0')}:${tm[2] ?? '00'}`
    text = text.replace(tm[0], '')
  }

  const title = capitalize(text.replace(/\s+/g, ' ').trim())
  const isEvent = !!time && /(reuni[aã]o|consulta|jantar|almo[cç]o|anivers|festa|aula|evento|encontro|dentista|m[eé]dico)/i.test(title)
  return { kind: isEvent ? 'evento' : 'tarefa', title, date: date ?? (time ? iso(now) : undefined), time }
}

const capitalize = (s: string) => (s ? s[0].toUpperCase() + s.slice(1) : s)

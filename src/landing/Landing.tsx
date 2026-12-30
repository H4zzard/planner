import { motion } from 'framer-motion'
import { ArrowRight, Check, ChevronDown, ShieldCheck, Smartphone, WifiOff, Lock } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { APP } from '@/config'
import { MODULES } from '@/app/modules'
import { applyTheme, PRESETS } from '@/theme/themes'
import { ThemeOrb } from '@/theme/ThemeOrb'
import { useStore } from '@/store'

const Buy = ({ big }: { big?: boolean }) => (
  <a href={APP.checkoutUrl} className={`focus-ring inline-flex items-center gap-2 rounded-full bg-ink font-medium text-ink-contrast shadow-[0_16px_30px_-14px_var(--shadow)] transition hover:opacity-90 active:scale-[0.98] ${big ? 'h-14 px-8 text-base' : 'h-12 px-6 text-sm'}`}>
    Quero o meu planner <ArrowRight className="size-4" />
  </a>
)

/** Miniatura viva da tela "Hoje", desenhada com os tokens do tema. */
function Mock() {
  return (
    <div className="glass relative mx-auto w-full max-w-3xl overflow-hidden rounded-[28px] p-3 shadow-2xl">
      <div className="flex gap-3">
        <div className="glass-strong hidden w-36 shrink-0 rounded-2xl p-3 sm:block">
          <p className="serif text-sm">{APP.name} <em className="text-accent">{APP.number}</em></p>
          <div className="my-2 h-6 rounded-full bg-ink" />
          {['Hoje', 'Semana', 'Cardápio', 'Finanças', 'Viagens', 'Metas', 'Biblioteca'].map((m, i) => (
            <p key={m} className={`rounded-lg px-2 py-1 text-[10px] ${i === 0 ? 'bg-surface-strong font-semibold' : 'text-muted'}`}>{m}</p>
          ))}
        </div>
        <div className="min-w-0 flex-1 space-y-2.5">
          <div className="grid grid-cols-6 gap-1.5">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="aspect-square rounded-xl" style={{ background: `linear-gradient(140deg, color-mix(in oklch, var(--chart-${i}) 60%, white), var(--chart-${((i + 1) % 6) + 1}))` }} />
            ))}
          </div>
          <p className="serif text-3xl sm:text-4xl">Bom <em className="text-accent">dia,</em> Ana</p>
          <div className="glass-strong grid grid-cols-7 rounded-2xl p-2 text-center text-[10px]">
            {['S', 'T', 'Q', 'Q', 'S', 'S', 'D'].map((d, i) => (
              <div key={i}><p className="text-muted">{d}</p><p className={`serif mx-auto grid size-6 place-items-center rounded-full text-xs ${i === 3 ? 'bg-ink text-ink-contrast' : ''}`}>{4 + i}</p></div>
            ))}
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div className="glass-strong rounded-2xl p-3">
              <p className="text-[10px] text-muted">Sobra este mês</p>
              <p className="serif text-xl">R$ 474</p>
              <div className="mt-2 h-1.5 rounded-full bg-ink/10"><div className="h-full w-2/3 rounded-full bg-accent" /></div>
            </div>
            <div className="glass-strong flex items-center gap-2 rounded-2xl p-3">
              <svg viewBox="0 0 36 36" className="size-12 -rotate-90"><circle cx="18" cy="18" r="15" fill="none" stroke="currentColor" className="text-ink/10" strokeWidth="4" /><circle cx="18" cy="18" r="15" fill="none" stroke="var(--accent)" strokeWidth="4" strokeDasharray="94" strokeDashoffset="30" strokeLinecap="round" /></svg>
              <div><p className="text-[10px] text-muted">Metas</p><p className="serif text-xl">67%</p></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

const FAQ = [
  ['Precisa de internet?', 'Só para entrar a primeira vez. Depois o planner funciona offline, como um app.'],
  ['Funciona no iPhone e no Android?', 'Sim! Funciona no navegador do celular, tablet e computador, e você pode instalar na tela inicial.'],
  ['Onde ficam os meus dados?', 'No seu próprio aparelho. Você pode exportar um backup quando quiser e importar em outro aparelho.'],
  ['É assinatura?', 'Não. Pagamento único, acesso ao planner do ano e às atualizações.'],
  ['Serve para quem não tem filhos?', 'Claro. Você liga e desliga os módulos: o que você não usa simplesmente não aparece.'],
  ['E se eu não gostar?', 'Você tem 7 dias de garantia. Se não amar, devolvemos 100% do valor.'],
]

export default function Landing() {
  const profile = useStore((s) => s.profile)
  const [theme, setTheme] = useState(profile.themeId === 'custom' ? 'rosa' : profile.themeId)
  const [faq, setFaq] = useState<number | null>(0)
  useEffect(() => {
    applyTheme(theme, 'light')
  }, [theme])
  // ao sair da landing, devolve o tema da usuária
  useEffect(() => () => {
    applyTheme(profile.themeId, profile.mode, profile.customColor)
  }, [profile])

  return (
    <div className="mx-auto max-w-6xl px-5">
      <nav className="flex items-center justify-between py-6">
        <span className="serif text-2xl">{APP.name} <em className="text-accent">{APP.number}</em></span>
        <div className="flex items-center gap-4 text-sm">
          <Link to="/" className="text-muted hover:text-ink">Já comprei</Link>
          <a href={APP.checkoutUrl} className="rounded-full bg-ink px-4 py-2 text-ink-contrast">Comprar</a>
        </div>
      </nav>

      <header className="grid items-center gap-10 py-10 lg:grid-cols-[1fr_1.1fr] lg:py-16">
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
          <p className="mb-4 inline-block rounded-full bg-accent-soft px-3 py-1 text-xs font-medium text-accent">Planner digital {APP.year}</p>
          <h1 className="serif text-5xl leading-[1.02] tracking-tight md:text-7xl">
            Sua vida inteira, em um <em className="text-accent">planner</em> só.
          </h1>
          <p className="mt-5 max-w-md text-lg text-muted">Rotina, casa, dinheiro, cardápio, viagens, metas e sonhos, tudo num app lindo que muda de cor com você.</p>
          <div className="mt-8 flex flex-wrap items-center gap-4">
            <Buy big />
            <span className="text-sm text-muted"><s>{APP.priceFrom}</s> <b className="text-ink">{APP.price}</b> · pagamento único</span>
          </div>
        </motion.div>
        <Mock />
      </header>

      <section className="glass my-10 rounded-[36px] p-8 text-center md:p-12">
        <h2 className="serif text-4xl md:text-5xl">Escolha a sua <em className="text-accent">cor</em></h2>
        <p className="mt-3 text-muted">Toque numa bolinha e veja a página inteira mudar. É assim dentro do app também.</p>
        <div className="mt-8 flex flex-wrap justify-center gap-2">
          {PRESETS.map((p) => <ThemeOrb key={p.id} color={p.seed} name={p.name} size={54} selected={theme === p.id} onClick={() => setTheme(p.id)} />)}
        </div>
      </section>

      <section className="py-10">
        <h2 className="serif mb-2 text-center text-4xl md:text-5xl">{MODULES.length} módulos, <em className="text-accent">um lugar</em></h2>
        <p className="mb-10 text-center text-muted">Ligue só o que faz sentido para a sua vida.</p>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {MODULES.map((m, i) => (
            <motion.div key={m.id} initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: (i % 3) * 0.06 }} className="glass flex items-center gap-4 rounded-3xl p-5">
              <span className="grid size-12 shrink-0 place-items-center rounded-full" style={{ background: `color-mix(in oklch, var(--chart-${(i % 6) + 1}) 35%, white)` }}>
                <m.icon className="size-5" strokeWidth={1.7} />
              </span>
              <span><span className="serif block text-xl">{m.name}</span><span className="text-sm text-muted">{m.hint}</span></span>
            </motion.div>
          ))}
        </div>
      </section>

      <section className="grid gap-4 py-10 md:grid-cols-3">
        {[
          [Smartphone, 'Instala como app', 'No iPhone, no Android e no computador.'],
          [WifiOff, 'Funciona offline', 'Seus dias não dependem do sinal.'],
          [Lock, 'Seus dados são seus', 'Salvos na sua conta, em qualquer aparelho, com backup em um toque.'],
        ].map(([I, t, d]) => {
          const Icon = I as typeof Smartphone
          return (
            <div key={t as string} className="glass rounded-3xl p-6">
              <Icon className="mb-3 size-6 text-accent" />
              <p className="serif text-2xl">{t as string}</p>
              <p className="mt-1 text-sm text-muted">{d as string}</p>
            </div>
          )
        })}
      </section>

      <section className="py-10">
        <h2 className="serif mb-8 text-center text-4xl">Quem já <em className="text-accent">usa</em></h2>
        <div className="grid gap-4 md:grid-cols-3">
          {/* TROQUE por depoimentos reais (com autorização) antes de anunciar */}
          {[1, 2, 3].map((i) => (
            <div key={i} className="glass rounded-3xl p-6">
              <p className="serif text-lg italic text-ink/80">“Espaço para um depoimento real da sua cliente.”</p>
              <p className="mt-4 text-sm text-muted">— Nome da cliente</p>
            </div>
          ))}
        </div>
      </section>

      <section className="glass my-10 grid items-center gap-8 rounded-[36px] p-8 md:grid-cols-2 md:p-12">
        <div>
          <h2 className="serif text-4xl md:text-5xl">Comece {APP.year} <em className="text-accent">leve</em></h2>
          <ul className="mt-6 space-y-2.5">
            {['Acesso completo aos 15 módulos', '12 temas + a sua cor personalizada', 'Funciona no celular, tablet e computador', 'Atualizações do ano inclusas', 'Garantia incondicional de 7 dias'].map((x) => (
              <li key={x} className="flex items-center gap-3"><span className="grid size-6 place-items-center rounded-full bg-accent text-accent-contrast"><Check className="size-3.5" /></span>{x}</li>
            ))}
          </ul>
        </div>
        <div className="text-center">
          <p className="text-muted"><s>{APP.priceFrom}</s></p>
          <p className="serif text-7xl">{APP.price}</p>
          <p className="mb-6 text-sm text-muted">pagamento único · Pix ou cartão</p>
          <Buy big />
          <p className="mt-4 flex items-center justify-center gap-2 text-xs text-muted"><ShieldCheck className="size-4" /> 7 dias de garantia</p>
        </div>
      </section>

      <section className="mx-auto max-w-2xl py-10">
        <h2 className="serif mb-6 text-center text-4xl">Perguntas <em className="text-accent">frequentes</em></h2>
        {FAQ.map(([q, a], i) => (
          <div key={q} className="glass mb-2 rounded-2xl">
            <button onClick={() => setFaq(faq === i ? null : i)} className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left font-medium" aria-expanded={faq === i}>
              {q}<ChevronDown className={`size-4 shrink-0 transition ${faq === i ? 'rotate-180' : ''}`} />
            </button>
            {faq === i && <p className="px-5 pb-4 text-sm text-muted">{a}</p>}
          </div>
        ))}
      </section>

      <footer className="py-16 text-center">
        <p className="serif mb-6 text-4xl">Seu ano merece um lugar <em className="text-accent">bonito</em>.</p>
        <Buy big />
        <p className="mt-10 text-xs text-muted">© {APP.year} {APP.name}. Todos os direitos reservados.</p>
      </footer>
    </div>
  )
}

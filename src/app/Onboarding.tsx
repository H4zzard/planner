import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { useState } from 'react'
import { Button, Field, Toggle } from '@/components/ui'
import { APP } from '@/config'
import { useStore } from '@/store'
import { PRESETS } from '@/theme/themes'
import { ThemeOrb } from '@/theme/ThemeOrb'
import { MODULES } from './modules'
import { Brand } from './Layout'

export function Onboarding() {
  const profile = useStore((s) => s.profile)
  const update = useStore((s) => s.update)
  const startWithSample = useStore((s) => s.startWithSample)
  const startEmpty = useStore((s) => s.startEmpty)
  const [step, setStep] = useState(0)
  const steps = 4
  const next = () => setStep((s) => Math.min(steps - 1, s + 1))
  const back = () => setStep((s) => Math.max(0, s - 1))

  return (
    <div className="grid min-h-dvh place-items-center p-4">
      <div className="glass w-full max-w-xl rounded-[32px] p-6 md:p-10">
        <div className="mb-8 flex items-center justify-between">
          <Brand />
          <div className="flex gap-1.5" aria-label={`Passo ${step + 1} de ${steps}`}>
            {Array.from({ length: steps }, (_, i) => (
              <span key={i} className={`h-1.5 rounded-full transition-all ${i <= step ? 'w-6 bg-accent' : 'w-1.5 bg-ink/15'}`} />
            ))}
          </div>
        </div>
        <AnimatePresence mode="wait">
          <motion.div key={step} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.25 }}>
            {step === 0 && (
              <form
                onSubmit={(e) => {
                  e.preventDefault()
                  if (profile.name.trim()) next()
                }}
              >
                <h1 className="serif text-4xl leading-tight md:text-5xl">
                  Oi! Este é o seu <em className="text-accent">{APP.year}</em>.
                </h1>
                <p className="mt-3 text-muted">Um lugar só para os seus dias, a sua casa, o seu dinheiro e os seus sonhos. Como posso te chamar?</p>
                <Field
                  autoFocus
                  className="mt-6"
                  label="Seu nome"
                  placeholder="ex.: Ana"
                  value={profile.name}
                  onChange={(e) => update((d) => void (d.profile.name = e.target.value))}
                />
                <div className="mt-8 flex justify-end">
                  <Button type="submit" disabled={!profile.name.trim()} icon={<ArrowRight />}>
                    Continuar
                  </Button>
                </div>
              </form>
            )}
            {step === 1 && (
              <div>
                <h1 className="serif text-4xl leading-tight">
                  Escolha a sua <em className="text-accent">cor</em>
                </h1>
                <p className="mt-3 text-muted">O planner inteiro muda enquanto você escolhe. Dá para trocar quando quiser no seu perfil.</p>
                <div className="mt-6 grid grid-cols-3 gap-y-3 sm:grid-cols-4">
                  {PRESETS.map((p) => (
                    <ThemeOrb key={p.id} color={p.seed} name={p.name} size={52} selected={profile.themeId === p.id} onClick={() => update((d) => void (d.profile.themeId = p.id))} />
                  ))}
                </div>
              </div>
            )}
            {step === 2 && (
              <div>
                <h1 className="serif text-4xl leading-tight">
                  O que entra no seu <em className="text-accent">planner</em>?
                </h1>
                <p className="mt-3 text-muted">Desligado, o módulo nunca aparece. Você pode mudar depois.</p>
                <div className="mt-5 max-h-[46vh] space-y-1 overflow-y-auto pr-1">
                  {MODULES.filter((m) => m.optional).map((m) => (
                    <div key={m.id} className="flex items-center gap-3 rounded-2xl px-2 py-2 hover:bg-surface">
                      <m.icon className="size-5 text-accent" strokeWidth={1.7} />
                      <div className="flex-1">
                        <p className="text-sm font-medium">{m.name}</p>
                        <p className="text-xs text-muted">{m.hint}</p>
                      </div>
                      <Toggle
                        label={m.name}
                        checked={!profile.modulesOff.includes(m.id)}
                        onChange={(on) =>
                          update((d) => {
                            d.profile.modulesOff = on ? d.profile.modulesOff.filter((x) => x !== m.id) : [...d.profile.modulesOff, m.id]
                          })
                        }
                      />
                    </div>
                  ))}
                  <div className="flex items-center gap-3 rounded-2xl px-2 py-2 hover:bg-surface">
                    <span className="w-5 text-center">🌙</span>
                    <div className="flex-1">
                      <p className="text-sm font-medium">Acompanhar o ciclo</p>
                      <p className="text-xs text-muted">Opcional, fica só neste aparelho</p>
                    </div>
                    <Toggle label="Ciclo" checked={profile.cycleOn} onChange={(v) => update((d) => void (d.profile.cycleOn = v))} />
                  </div>
                </div>
              </div>
            )}
            {step === 3 && (
              <div>
                <h1 className="serif text-4xl leading-tight">
                  Como você quer <em className="text-accent">começar</em>?
                </h1>
                <p className="mt-3 text-muted">Com exemplos você vê tudo funcionando e apaga quando quiser (Perfil → Seus dados).</p>
                <div className="mt-6 grid gap-3 sm:grid-cols-2">
                  <button onClick={startWithSample} className="glass-strong lift rounded-3xl p-5 text-left">
                    <span className="text-3xl">🌸</span>
                    <p className="serif mt-2 text-xl">Com exemplos</p>
                    <p className="text-sm text-muted">Receitas, metas, uma viagem… para inspirar.</p>
                  </button>
                  <button onClick={startEmpty} className="glass-strong lift rounded-3xl p-5 text-left">
                    <span className="text-3xl">🤍</span>
                    <p className="serif mt-2 text-xl">Do zero</p>
                    <p className="text-sm text-muted">Uma página em branco, só sua.</p>
                  </button>
                </div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
        {step > 0 && (
          <div className="mt-8 flex justify-between">
            <Button variant="ghost" onClick={back} icon={<ArrowLeft />}>
              Voltar
            </Button>
            {step < steps - 1 && (
              <Button onClick={next} icon={<ArrowRight />}>
                Continuar
              </Button>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

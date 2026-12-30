import type { Session, SupabaseClient } from '@supabase/supabase-js'
import { Mail } from 'lucide-react'
import { useEffect, useState, type ReactNode } from 'react'
import { Button, Field } from '@/components/ui'
import { APP } from '@/config'
import { authEnabled, getSupabase } from '@/lib/supabase'
import { signOutAndClear, startSync, stopSync } from '@/lib/sync'
import { Brand } from './Layout'

type Status = 'loading' | 'out' | 'inactive' | 'offline' | 'in'

/** Protege o planner: só entra quem tem compra ativa (tabela customers) e carrega os dados da conta. */
export function AuthGate({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<Status>(authEnabled ? 'loading' : 'in')
  const [session, setSession] = useState<Session | null>(null)
  const [sb, setSb] = useState<SupabaseClient | null>(null)
  const [retry, setRetry] = useState(0)

  useEffect(() => {
    if (!authEnabled) return
    let unsub = () => {}
    let alive = true
    let syncedUser: string | null = null
    getSupabase().then((supabase) => {
      if (!alive) return
      setSb(supabase)
      const check = async (s: Session | null) => {
        setSession(s)
        if (!s) {
          syncedUser = null
          stopSync()
          return setStatus('out')
        }
        if (syncedUser === s.user.id) return // só renovou o login: já está sincronizado
        setStatus('loading')
        try {
          const { data, error } = await supabase.from('customers').select('status').eq('email', s.user.email!.toLowerCase()).maybeSingle()
          if (error) throw error
          if (data?.status !== 'active') {
            stopSync()
            return setStatus('inactive')
          }
          await startSync(supabase, s.user.id)
          syncedUser = s.user.id
          setStatus('in')
        } catch (e) {
          console.warn(e)
          setStatus('offline')
        }
      }
      supabase.auth.getSession().then(({ data }) => check(data.session))
      const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => void check(s))
      unsub = () => sub.subscription.unsubscribe()
    })
    return () => {
      alive = false
      unsub()
    }
  }, [retry])

  if (status === 'in') return <>{children}</>
  if (status === 'loading' || !sb)
    return (
      <div className="grid min-h-dvh place-items-center">
        <span className="size-8 animate-spin rounded-full border-2 border-accent border-t-transparent" />
      </div>
    )
  if (status === 'offline')
    return (
      <div className="grid min-h-dvh place-items-center p-4">
        <div className="glass w-full max-w-md rounded-[32px] p-8 text-center">
          <Brand />
          <h1 className="serif mt-8 text-3xl">
            Sem <em className="text-accent">conexão</em>
          </h1>
          <p className="mt-3 text-sm text-muted">Não consegui carregar o seu planner agora. Confira a internet e tente de novo.</p>
          <Button className="mt-6 w-full" onClick={() => setRetry((n) => n + 1)}>
            Tentar de novo
          </Button>
        </div>
      </div>
    )
  return <Login sb={sb} inactive={status === 'inactive'} email={session?.user.email} />
}

/** Link mágico vencido ou já usado: o Supabase volta com #error_code=otp_expired na URL. */
function readLinkError(): '' | 'expired' {
  const h = new URLSearchParams(window.location.hash.slice(1))
  const q = new URLSearchParams(window.location.search)
  const code = h.get('error_code') ?? q.get('error_code') ?? h.get('error') ?? q.get('error')
  if (!code) return ''
  history.replaceState(null, '', window.location.pathname)
  return 'expired'
}
const linkError = readLinkError()

function Login({ sb, inactive, email: current }: { sb: SupabaseClient; inactive: boolean; email?: string }) {
  const [email, setEmail] = useState('')
  const [sent, setSent] = useState(false)
  const [sending, setSending] = useState(false)
  const [error, setError] = useState<'' | 'not-buyer' | 'rate' | 'expired' | 'generic'>(linkError)
  const send = async () => {
    setError('')
    setSending(true)
    const { error } = await sb.auth.signInWithOtp({
      email: email.trim().toLowerCase(),
      options: { emailRedirectTo: window.location.origin, shouldCreateUser: true },
    })
    setSending(false)
    if (!error) return setSent(true)
    const msg = `${error.message} ${error.code ?? ''}`.toLowerCase()
    // O gatilho no banco recusa quem não está em customers → o Supabase responde "Database error saving new user".
    if (msg.includes('database error') || msg.includes('email_nao_comprador') || msg.includes('signups not allowed')) setError('not-buyer')
    else if (error.status === 429 || msg.includes('rate limit') || msg.includes('security purposes')) setError('rate')
    else setError('generic')
  }
  return (
    <div className="grid min-h-dvh place-items-center p-4">
      <div className="glass w-full max-w-md rounded-[32px] p-8 text-center">
        <Brand />
        {inactive ? (
          <>
            <h1 className="serif mt-8 text-3xl">
              Quase <em className="text-accent">lá</em>
            </h1>
            <p className="mt-3 text-sm text-muted">
              Não encontramos uma compra ativa para <b>{current}</b>. Use o mesmo e-mail da compra ou garanta o seu acesso.
            </p>
            <div className="mt-6 flex flex-col gap-2">
              <a href={APP.checkoutUrl}>
                <Button className="w-full">Quero meu planner</Button>
              </a>
              <Button variant="ghost" onClick={() => void signOutAndClear(sb)}>
                Entrar com outro e-mail
              </Button>
            </div>
          </>
        ) : sent ? (
          <>
            <div className="glass-strong mx-auto mt-8 grid size-16 place-items-center rounded-full">
              <Mail className="size-7 text-accent" />
            </div>
            <h1 className="serif mt-4 text-3xl">
              Olhe o seu <em className="text-accent">e-mail</em>
            </h1>
            <p className="mt-3 text-sm text-muted">Enviamos um link mágico para {email}. É só tocar nele para entrar. Sem senha.</p>
          </>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault()
              send()
            }}
          >
            <h1 className="serif mt-8 text-3xl">
              Entre no seu <em className="text-accent">planner</em>
            </h1>
            <p className="mt-2 text-sm text-muted">Use o e-mail da compra. Mandamos um link, sem senha.</p>
            <Field className="mt-6 text-left" type="email" required label="E-mail" placeholder="voce@email.com" value={email} onChange={(e) => setEmail(e.target.value)} />
            {error === 'not-buyer' && (
              <div className="glass-strong mt-3 rounded-2xl p-4 text-left text-sm">
                <p>
                  Não encontramos uma compra com <b>{email}</b>. Use o mesmo e-mail que você colocou no pagamento.
                </p>
                <a href={APP.checkoutUrl} className="mt-2 inline-block font-medium text-accent underline">
                  Ainda não tenho → quero meu planner
                </a>
              </div>
            )}
            {error === 'rate' && <p className="mt-3 text-sm text-red-600">Muitas tentativas seguidas. Espere um minutinho e tente de novo.</p>}
            {error === 'expired' && <p className="mt-3 text-sm text-red-600">Esse link já foi usado ou expirou. Peça um novo aqui embaixo.</p>}
            {error === 'generic' && <p className="mt-3 text-sm text-red-600">Não consegui enviar agora. Confira o e-mail e tente de novo.</p>}
            <Button type="submit" disabled={sending} className="mt-5 w-full">
              {sending ? 'Enviando…' : 'Receber link de acesso'}
            </Button>
          </form>
        )}
      </div>
    </div>
  )
}

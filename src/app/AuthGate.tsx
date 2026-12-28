import type { Session, SupabaseClient } from '@supabase/supabase-js'
import { Mail } from 'lucide-react'
import { useEffect, useState, type ReactNode } from 'react'
import { Button, Field } from '@/components/ui'
import { APP } from '@/config'
import { authEnabled, getSupabase } from '@/lib/supabase'
import { Brand } from './Layout'

type Status = 'loading' | 'out' | 'inactive' | 'in'

/** Protege o planner: só entra quem tem compra ativa (tabela customers). */
export function AuthGate({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<Status>(authEnabled ? 'loading' : 'in')
  const [session, setSession] = useState<Session | null>(null)
  const [sb, setSb] = useState<SupabaseClient | null>(null)

  useEffect(() => {
    if (!authEnabled) return
    let unsub = () => {}
    getSupabase().then((supabase) => {
      setSb(supabase)
      const check = async (s: Session | null) => {
        setSession(s)
        if (!s) return setStatus('out')
        const { data } = await supabase.from('customers').select('status').eq('email', s.user.email!.toLowerCase()).maybeSingle()
        setStatus(data?.status === 'active' ? 'in' : 'inactive')
      }
      supabase.auth.getSession().then(({ data }) => check(data.session))
      const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => void check(s))
      unsub = () => sub.subscription.unsubscribe()
    })
    return () => unsub()
  }, [])

  if (status === 'in') return <>{children}</>
  if (status === 'loading' || !sb)
    return (
      <div className="grid min-h-dvh place-items-center">
        <span className="size-8 animate-spin rounded-full border-2 border-accent border-t-transparent" />
      </div>
    )
  return <Login sb={sb} inactive={status === 'inactive'} email={session?.user.email} />
}

function Login({ sb, inactive, email: current }: { sb: SupabaseClient; inactive: boolean; email?: string }) {
  const [email, setEmail] = useState('')
  const [sent, setSent] = useState(false)
  const [error, setError] = useState('')
  const send = async () => {
    setError('')
    const { error } = await sb.auth.signInWithOtp({ email: email.trim().toLowerCase(), options: { emailRedirectTo: window.location.origin } })
    if (error) setError('Não consegui enviar agora. Confira o e-mail e tente de novo.')
    else setSent(true)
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
              <Button variant="ghost" onClick={() => sb.auth.signOut()}>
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
            {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
            <Button type="submit" className="mt-5 w-full">
              Receber link de acesso
            </Button>
          </form>
        )}
      </div>
    </div>
  )
}

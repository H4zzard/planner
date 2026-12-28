// Edge Function do Supabase: recebe os webhooks da Kiwify e libera/bloqueia o acesso.
// Deploy:  supabase functions deploy kiwify-webhook --no-verify-jwt
// Segredos: supabase secrets set KIWIFY_TOKEN=seu_token_do_webhook
//
// Confira na documentação da Kiwify o formato atual do payload e da assinatura:
// aqui validamos o parâmetro ?signature= como HMAC-SHA1 do corpo com o token do webhook.

import { createClient } from 'npm:@supabase/supabase-js@2'

const supabase = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!)
const TOKEN = Deno.env.get('KIWIFY_TOKEN') ?? ''

async function hmacSha1(key: string, body: string) {
  const k = await crypto.subtle.importKey('raw', new TextEncoder().encode(key), { name: 'HMAC', hash: 'SHA-1' }, false, ['sign'])
  const sig = await crypto.subtle.sign('HMAC', k, new TextEncoder().encode(body))
  return [...new Uint8Array(sig)].map((b) => b.toString(16).padStart(2, '0')).join('')
}

Deno.serve(async (req) => {
  if (req.method !== 'POST') return new Response('ok')
  const body = await req.text()
  const signature = new URL(req.url).searchParams.get('signature') ?? ''
  if (!TOKEN || signature !== (await hmacSha1(TOKEN, body))) {
    return new Response('assinatura inválida', { status: 401 })
  }

  const p = JSON.parse(body)
  const email: string | undefined = (p.Customer?.email ?? p.customer?.email)?.toLowerCase()
  if (!email) return new Response('sem e-mail', { status: 400 })

  const status: string = p.order_status ?? p.webhook_event_type ?? ''
  const approved = ['paid', 'approved', 'order_approved'].includes(status)
  const revoked = ['refunded', 'chargedback', 'order_refunded', 'chargeback'].includes(status)
  if (!approved && !revoked) return new Response('ignorado')

  const { error } = await supabase.from('customers').upsert({
    email,
    name: p.Customer?.full_name ?? null,
    order_id: p.order_id ?? null,
    status: approved ? 'active' : 'refunded',
    updated_at: new Date().toISOString(),
  })
  if (error) return new Response(error.message, { status: 500 })
  return new Response('ok')
})

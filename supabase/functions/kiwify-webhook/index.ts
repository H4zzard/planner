// Edge Function do Supabase: recebe os webhooks da Kiwify e libera/bloqueia o acesso.
// Segredo necessário: KIWIFY_TOKEN = o token que a Kiwify mostra ao criar o webhook.
// A Kiwify manda ?signature=<HMAC-SHA1 do corpo usando o token>. Conferimos antes de aceitar.

import { createClient } from 'npm:@supabase/supabase-js@2'

// Chave de serviço: usa a nova (SUPABASE_SECRET_KEYS) e cai para a antiga se precisar.
function serviceKey() {
  try {
    const keys = JSON.parse(Deno.env.get('SUPABASE_SECRET_KEYS') ?? '{}')
    if (keys.default) return keys.default as string
  } catch {
    /* sem chaves novas */
  }
  return Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
}

const supabase = createClient(Deno.env.get('SUPABASE_URL')!, serviceKey())
const TOKEN = Deno.env.get('KIWIFY_TOKEN') ?? ''

async function hmacSha1(key: string, body: string) {
  const k = await crypto.subtle.importKey('raw', new TextEncoder().encode(key), { name: 'HMAC', hash: 'SHA-1' }, false, ['sign'])
  const sig = await crypto.subtle.sign('HMAC', k, new TextEncoder().encode(body))
  return [...new Uint8Array(sig)].map((b) => b.toString(16).padStart(2, '0')).join('')
}

const APPROVED = ['paid', 'approved', 'order_approved']
const REVOKED = ['refunded', 'chargedback', 'chargeback', 'order_refunded', 'order_chargedback', 'subscription_canceled']

Deno.serve(async (req) => {
  if (req.method !== 'POST') return new Response('ok')
  const body = await req.text()
  const signature = new URL(req.url).searchParams.get('signature') ?? ''
  if (!TOKEN || signature !== (await hmacSha1(TOKEN, body))) {
    console.warn('assinatura inválida')
    return new Response('assinatura inválida', { status: 401 })
  }

  const p = JSON.parse(body)
  const email: string | undefined = (p.Customer?.email ?? p.customer?.email)?.trim().toLowerCase()
  const event = String(p.webhook_event_type ?? '').toLowerCase()
  const status = String(p.order_status ?? '').toLowerCase()
  console.log('kiwify', { event, status, order: p.order_id })
  if (!email) return new Response('sem e-mail', { status: 400 })

  const approved = APPROVED.includes(event) || (!event && APPROVED.includes(status))
  const revoked = REVOKED.includes(event) || REVOKED.includes(status)
  if (!approved && !revoked) return new Response('ignorado') // pix gerado, boleto gerado, carrinho abandonado…

  const { error } = await supabase.from('customers').upsert({
    email,
    name: p.Customer?.full_name ?? p.Customer?.first_name ?? null,
    order_id: p.order_id ?? null,
    status: revoked ? 'refunded' : 'active',
    updated_at: new Date().toISOString(),
  })
  if (error) {
    console.error(error)
    return new Response(error.message, { status: 500 })
  }
  return new Response('ok')
})

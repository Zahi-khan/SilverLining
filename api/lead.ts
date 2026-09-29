type Lead = { name?: unknown; email?: unknown; phone?: unknown; date?: unknown; guests?: unknown; location?: unknown; vision?: unknown }

// Keep this handler self-contained: Vercel compiles API functions separately
// from the Vite app's TypeScript project references.
const contactEmail = 'info@slmarqueeandevents.uk'
const env = (globalThis as typeof globalThis & { process?: { env?: Record<string, string | undefined> } }).process?.env ?? {}
const dailyLimit = 100

async function updateDailyCounter(key: string, operation: 'reserve' | 'release', amount: number) {
  const url = env.UPSTASH_REDIS_REST_URL
  const token = env.UPSTASH_REDIS_REST_TOKEN
  if (!url || !token) throw new Error('Daily callback limit storage is not configured')
  const script = operation === 'reserve'
    ? "local current=tonumber(redis.call('GET',KEYS[1]) or '0'); local amount=tonumber(ARGV[1]); if current+amount>tonumber(ARGV[2]) then return 0 end; local count=redis.call('INCRBY',KEYS[1],amount); if current==0 then redis.call('EXPIREAT',KEYS[1],tonumber(ARGV[3])) end; return count"
    : "local count=redis.call('DECRBY',KEYS[1],tonumber(ARGV[1])); if count<=0 then redis.call('DEL',KEYS[1]); return 0 end; return count"
  const expiresAt = Math.floor(Date.UTC(new Date().getUTCFullYear(), new Date().getUTCMonth(), new Date().getUTCDate() + 1) / 1000)
  const response = await fetch(url, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(operation === 'reserve'
      ? ['EVAL', script, '1', key, String(amount), String(dailyLimit), String(expiresAt)]
      : ['EVAL', script, '1', key, String(amount)]),
    signal: AbortSignal.timeout(5_000),
  })
  if (!response.ok) throw new Error('Daily callback limit storage is unavailable')
  const result = await response.json() as { result?: unknown }
  return Number(result.result ?? 0)
}

const clean = (value: unknown, limit: number) => typeof value === 'string' ? value.trim().slice(0, limit) : ''
const encode = (value: string) => value.replace(/[&<>"']/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character] ?? character)

async function handleLead(request: Request) {
  if (request.method !== 'POST') return new Response('Method not allowed', { status: 405 })
  if (!request.headers.get('content-type')?.toLowerCase().startsWith('application/json')) return new Response('Expected JSON', { status: 415 })
  const contentLength = Number(request.headers.get('content-length') ?? 0)
  if (contentLength > 12_000) return new Response('Request too large', { status: 413 })
  let body: Lead
  try {
    const rawBody = await request.text()
    if (new TextEncoder().encode(rawBody).byteLength > 12_000) return new Response('Request too large', { status: 413 })
    body = JSON.parse(rawBody) as Lead
  } catch {
    return new Response('Invalid JSON', { status: 400 })
  }
  if (!body || typeof body !== 'object' || Array.isArray(body)) return new Response('Invalid callback request', { status: 400 })
  const name = clean(body.name, 80)
  const email = clean(body.email, 254)
  const phone = clean(body.phone, 40)
  const date = clean(body.date, 20)
  const guests = clean(body.guests, 10)
  const location = clean(body.location, 160)
  const vision = clean(body.vision, 1000)
  if (name.length < 2 || (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) || phone.length < 6 || !/^\d{4}-\d{2}-\d{2}$/.test(date) || !/^\d{1,6}$/.test(guests) || location.length < 2) return new Response('Invalid callback request', { status: 400 })
  const apiKey = env.RESEND_API_KEY
  const from = env.LEAD_FROM_EMAIL
  if (!apiKey || !from || !env.UPSTASH_REDIS_REST_URL || !env.UPSTASH_REDIS_REST_TOKEN || (email && !env.PUBLIC_SITE_URL)) return new Response('Callback delivery is not configured', { status: 503 })
  const visionHtml = vision ? `<p><strong>Event notes:</strong><br>${encode(vision).replace(/\n/g, '<br>')}</p>` : ''
  const requestSummary = `<p><strong>Name:</strong> ${encode(name)}</p><p><strong>Email:</strong> ${encode(email)}</p><p><strong>Phone:</strong> ${encode(phone)}</p><p><strong>Event date:</strong> ${encode(date)}</p><p><strong>Guests:</strong> ${encode(guests)}</p><p><strong>Venue or location:</strong> ${encode(location)}</p>${visionHtml}`
  // The mail provider fetches attachment URLs, so never derive one from the request Host header.
  const publicSiteUrl = env.PUBLIC_SITE_URL
  let posterUrl: string | undefined
  if (publicSiteUrl) {
    try {
      const site = new URL(publicSiteUrl)
      const hostname = site.hostname.toLowerCase()
      const isIpLiteral = /^\d{1,3}(?:\.\d{1,3}){3}$/.test(hostname) || hostname.includes(':')
      if (site.protocol === 'https:' && !site.username && !site.password && !site.port && hostname.includes('.') && !isIpLiteral && !/\.(local|internal|localhost|test|example)$/.test(hostname) && hostname !== 'localhost') {
        posterUrl = new URL('/silver-lining-event-packages.pdf', site.origin).toString()
      }
    } catch {
      posterUrl = undefined
    }
  }
  if (email && !posterUrl) return new Response('Callback email confirmation is not configured', { status: 503 })
  const attachment = posterUrl ? { attachments: [{ path: posterUrl, filename: 'silver-lining-event-packages.pdf' }] } : {}
  const key = `silverlining:callback-emails:${new Date().toISOString().slice(0, 10)}`
  const emailCount = email ? 2 : 1
  let reserved = false
  try {
    reserved = await updateDailyCounter(key, 'reserve', emailCount) > 0
  } catch (error) {
    console.error('Callback daily limit storage is unavailable', error)
    return Response.json({ error: 'callback_unavailable' }, { status: 503 })
  }
  if (!reserved) return Response.json({ error: 'daily_limit_reached' }, { status: 429 })
  let businessEmailSent = false
  try {
    const businessResponse = await fetch('https://api.resend.com/emails', {
      method: 'POST', redirect: 'error', signal: AbortSignal.timeout(10_000),
      headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from, to: [contactEmail], ...(email ? { reply_to: email } : {}), subject: `New callback request from ${name}`, html: `<h1>New callback request</h1>${requestSummary}`, ...attachment }),
    })
    if (!businessResponse.ok) {
      console.error('Callback business notification rejected by email provider', { status: businessResponse.status })
      try { await updateDailyCounter(key, 'release', emailCount) } catch (releaseError) { console.error('Could not release callback email reservation', releaseError) }
      return Response.json({ error: 'business_email_rejected' }, { status: 502 })
    }
    businessEmailSent = true
    if (!email) return Response.json({ ok: true })
    try {
      const customerResponse = await fetch('https://api.resend.com/emails', {
        method: 'POST', redirect: 'error', signal: AbortSignal.timeout(10_000),
        headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          from, to: [email], subject: 'Your Silver Lining callback request',
          html: `<h1>Your callback request has been received</h1><p>Hi ${encode(name)}, the team will get in touch with you soon.</p><h2>Your request</h2>${requestSummary}`,
          ...attachment,
        }),
      })
      if (!customerResponse.ok) {
        console.error('Callback customer confirmation rejected by email provider', { status: customerResponse.status })
        try { await updateDailyCounter(key, 'release', 1) } catch (releaseError) { console.error('Could not release callback email reservation', releaseError) }
        return Response.json({ ok: true, confirmationEmailSent: false })
      }
      return Response.json({ ok: true, confirmationEmailSent: true })
    } catch (error) {
      console.error('Callback customer confirmation request failed', error)
      // Keep the reserved slot because Resend may have accepted the confirmation.
      return Response.json({ ok: true, confirmationEmailSent: false })
    }
  } catch (error) {
    if (businessEmailSent) return Response.json({ ok: true, confirmationEmailSent: false })
    console.error('Callback business notification request failed', error)
    // A network timeout is ambiguous: Resend may have accepted the message, so keep
    // the reservation to ensure retries cannot push the daily total over the cap.
    return Response.json({ error: 'business_email_unavailable' }, { status: 502 })
  }
}

export default { fetch: handleLead }

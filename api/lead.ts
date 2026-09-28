type Lead = { name?: unknown; email?: unknown; phone?: unknown; date?: unknown; guests?: unknown; location?: unknown; vision?: unknown }

// Keep this handler self-contained: Vercel compiles API functions separately
// from the Vite app's TypeScript project references.
const contactEmail = 'lydiarodrigues85@gmail.com'
const env = (globalThis as typeof globalThis & { process?: { env?: Record<string, string | undefined> } }).process?.env ?? {}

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
  if (name.length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || phone.length < 6 || !/^\d{4}-\d{2}-\d{2}$/.test(date) || !/^\d{1,6}$/.test(guests) || location.length < 2) return new Response('Invalid callback request', { status: 400 })
  const apiKey = env.RESEND_API_KEY
  const recipient = contactEmail
  const from = env.LEAD_FROM_EMAIL
  if (!apiKey || !from) return new Response('Callback delivery is not configured', { status: 503 })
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
  const attachment = posterUrl ? { attachments: [{ path: posterUrl, filename: 'silver-lining-event-packages.pdf' }] } : {}
  const [businessResult, customerResult] = await Promise.allSettled([
    fetch('https://api.resend.com/emails', { method: 'POST', redirect: 'error', signal: AbortSignal.timeout(10_000), headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ from, to: [recipient], reply_to: email, subject: `New callback request from ${name}`, html: `<h1>New callback request</h1>${requestSummary}` }) }),
    fetch('https://api.resend.com/emails', { method: 'POST', redirect: 'error', signal: AbortSignal.timeout(10_000), headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ from, to: [email], subject: 'Your Silver Lining callback request', html: `<h1>Thank you for your callback request</h1><p>Hi ${encode(name)},</p><p>We have received your request and will be in touch soon.${posterUrl ? ' Our event packages poster is attached.' : ''}</p><h2>Your request</h2>${requestSummary}`, ...attachment }) }),
  ])
  if (businessResult.status === 'rejected') {
    console.error('Callback business notification request failed')
    return Response.json({ error: 'business_email_unavailable' }, { status: 502 })
  }
  if (!businessResult.value.ok) {
    console.error('Callback business notification rejected by email provider', { status: businessResult.value.status })
    return Response.json({ error: 'business_email_rejected' }, { status: 502 })
  }
  const confirmationEmailSent = customerResult.status === 'fulfilled' && customerResult.value.ok
  if (!confirmationEmailSent) {
    console.warn('Callback received but customer confirmation email was not accepted', { status: customerResult.status === 'fulfilled' ? customerResult.value.status : 'network_error' })
  }
  return Response.json({ ok: true, confirmationEmailSent })
}

export default { fetch: handleLead }

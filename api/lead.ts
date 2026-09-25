type Lead = { name?: unknown; phone?: unknown; date?: unknown; eventType?: unknown; guests?: unknown; location?: unknown; postcode?: unknown; vision?: unknown }

const clean = (value: unknown, limit: number) => typeof value === 'string' ? value.trim().slice(0, limit) : ''
const encode = (value: string) => value.replace(/[&<>"']/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character] ?? character)

export default async function handler(request: Request) {
  if (request.method !== 'POST') return new Response('Method not allowed', { status: 405 })
  const body = await request.json() as Lead
  const name = clean(body.name, 80)
  const phone = clean(body.phone, 40)
  const date = clean(body.date, 20)
  const eventType = clean(body.eventType, 80)
  const guests = clean(body.guests, 10)
  const location = clean(body.location, 160)
  const postcode = clean(body.postcode, 16)
  const vision = clean(body.vision, 1000)
  if (name.length < 2 || phone.length < 6 || !/^\d{4}-\d{2}-\d{2}$/.test(date) || eventType.length < 2 || !/^\d{1,6}$/.test(guests) || location.length < 2 || postcode.length < 3 || vision.length < 2) return new Response('Invalid callback request', { status: 400 })
  const apiKey = process.env.RESEND_API_KEY
  const recipient = process.env.LEAD_RECIPIENT_EMAIL
  const from = process.env.LEAD_FROM_EMAIL
  if (!apiKey || !recipient || !from) return new Response('Callback delivery is not configured', { status: 503 })
  const result = await fetch('https://api.resend.com/emails', { method: 'POST', headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ from, to: [recipient], subject: `New callback request from ${name}`, html: `<h1>New callback request</h1><p><strong>Name:</strong> ${encode(name)}</p><p><strong>Phone:</strong> ${encode(phone)}</p><p><strong>Event date:</strong> ${encode(date)}</p><p><strong>Event type:</strong> ${encode(eventType)}</p><p><strong>Guests:</strong> ${encode(guests)}</p><p><strong>Venue or location:</strong> ${encode(location)}</p><p><strong>Postcode:</strong> ${encode(postcode)}</p><p><strong>Event vision:</strong><br>${encode(vision).replace(/\n/g, '<br>')}</p>` }) })
  if (!result.ok) return new Response('Callback delivery failed', { status: 502 })
  return Response.json({ ok: true })
}

type Review = { name?: unknown; eventType?: unknown; review?: unknown }
const clean = (value: unknown, limit: number) => typeof value === 'string' ? value.trim().slice(0, limit) : ''
const encode = (value: string) => value.replace(/[&<>"']/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character] ?? character)
export default async function handler(request: Request) {
  if (request.method !== 'POST') return new Response('Method not allowed', { status: 405 })
  const body = await request.json() as Review
  const name = clean(body.name, 80), eventType = clean(body.eventType, 80), review = clean(body.review, 1000)
  if (name.length < 2 || eventType.length < 2 || review.length < 10) return new Response('Invalid review', { status: 400 })
  const apiKey = process.env.RESEND_API_KEY, recipient = process.env.REVIEW_RECIPIENT_EMAIL, from = process.env.REVIEW_FROM_EMAIL
  if (!apiKey || !recipient || !from) return new Response('Review delivery is not configured', { status: 503 })
  const delivery = await fetch('https://api.resend.com/emails', { method: 'POST', headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ from, to: [recipient], subject: `New website review from ${name}`, html: `<h1>New customer review</h1><p><strong>Name:</strong> ${encode(name)}</p><p><strong>Event type:</strong> ${encode(eventType)}</p><p><strong>Review:</strong></p><p>${encode(review).replace(/\n/g, '<br>')}</p>` }) })
  if (!delivery.ok) return new Response('Unable to deliver review', { status: 502 })
  return Response.json({ ok: true })
}

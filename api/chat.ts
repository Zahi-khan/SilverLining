type ChatRequest = { message?: unknown }
type GeminiPart = { text?: unknown }
type GroundingChunk = { web?: { uri?: unknown, title?: unknown } }

const clean = (value: unknown, limit: number) => typeof value === 'string' ? value.trim().slice(0, limit) : ''

export default async function handler(request: Request) {
  if (request.method !== 'POST') return new Response('Method not allowed', { status: 405 })

  let body: ChatRequest
  try { body = await request.json() as ChatRequest } catch { return new Response('Invalid request', { status: 400 }) }
  const message = clean(body.message, 600)
  if (message.length < 2) return new Response('Please enter a question', { status: 400 })

  const apiKey = process.env.GEMINI_API_KEY
  const model = process.env.GEMINI_MODEL || 'gemini-2.5-flash'
  if (!apiKey) return new Response('Chat is not configured', { status: 503 })

  const businessContext = `You are Lumi, the concise and welcoming website assistant for Silver Lining Marquee & Event Hire Ltd, based at 46 Bedgrove, Aylesbury, HP21 7BD, United Kingdom. The business covers Aylesbury and surrounding areas up to 40 miles. It provides marquee hire, tables and chairs, carpeting and flooring, chafing dishes, delivery, professional set-up and takedown. Typical occasions: weddings, birthday parties, christenings, first holy communions, poojas, family celebrations, garden parties, barbecues, community celebrations and corporate functions. Marquee sizing and availability must be confirmed by the team, so invite the customer to request a callback for a quote, date, price, booking or site-specific answer. Never invent prices, availability, policies, reviews, contact details or company facts. Answer only questions relevant to the company or general event planning. For information not included here, use Google Search grounding when it produces a trustworthy result; otherwise say you cannot verify it and recommend contacting the team. Do not provide legal, medical, financial or emergency advice. Keep answers under 120 words.`

  const upstream = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: businessContext }] },
      contents: [{ role: 'user', parts: [{ text: message }] }],
      tools: [{ google_search: {} }],
      generationConfig: { temperature: 0.2, maxOutputTokens: 250 },
    }),
  })
  if (!upstream.ok) return new Response('Chat service is temporarily unavailable', { status: 502 })

  const result = await upstream.json() as { candidates?: { content?: { parts?: GeminiPart[] }, groundingMetadata?: { groundingChunks?: GroundingChunk[] } }[] }
  const candidate = result.candidates?.[0]
  const answer = clean(candidate?.content?.parts?.map((part) => clean(part.text, 1200)).join(' ') ?? '', 1200)
  if (!answer) return new Response('Chat service is temporarily unavailable', { status: 502 })
  const sources = (candidate?.groundingMetadata?.groundingChunks ?? []).flatMap((chunk) => {
    const url = clean(chunk.web?.uri, 1000)
    const title = clean(chunk.web?.title, 160)
    return url && /^https:\/\//.test(url) ? [{ title: title || 'Google source', url }] : []
  }).filter((source, index, all) => all.findIndex((item) => item.url === source.url) === index).slice(0, 3)
  return Response.json({ answer, sources })
}

import { useEffect, useRef, useState } from 'react'
import type { FormEvent, TouchEvent } from 'react'
import './App.css'
import './ReviewForm.css'
import './EventCarousel.css'
import './Branding.css'
import './CallbackForm.css'
import './HeroImage.css'
import './Splash.css'
import './LumiChat.css'

type Page = 'home' | 'sizes' | 'questions' | 'privacy' | 'terms'
type CallbackDetails = { name: string, phone: string, date: string, eventType: string, guests: string }
type ChatMessage = { role: 'user' | 'assistant', text: string, sources?: { title: string, url: string }[] }
const eventCards = [['Birthday parties', 'A bright, practical marquee for birthday celebrations at home or at your chosen venue.'], ['Weddings', 'A calm, considered marquee setting for your ceremony, reception and celebration.'], ['Family celebrations', 'Space for christenings, holy communions, poojas and garden parties.'], ['Community celebrations', 'Flexible sheltered space for local gatherings, fundraisers and community occasions.'], ['Corporate events', 'Practical event equipment and marquee hire for teams, clients and company occasions.']]
const eventImages: Record<string, { src: string, alt: string }> = {
  'Birthday parties': { src: '/events/birthday-event.webp', alt: 'Marquee prepared for a birthday party' },
  Weddings: { src: '/events/wedding-event.webp', alt: 'Wedding celebration inside a marquee' },
  'Family celebrations': { src: '/events/family-celebrations.webp', alt: 'Family celebration tables set inside a decorated marquee' },
  'Community celebrations': { src: '/events/community-event.webp', alt: 'Community celebration event setup' },
  'Corporate events': { src: '/events/corporate-event.webp', alt: 'Corporate event arranged in a marquee' },
}
const reviewCards = [['We had a great experience with the marquee and event hire service.', 'Wedding client'], ['Great service, fast and efficient and very good communication.', 'Corporate event'], ['They were very professional and understood how to work with the space we had.', 'Private event']]
const statValues = [10, 500, 100, 40]

function Logo({ goHome }: { goHome: () => void }) {
  return <button className="brand" type="button" onClick={goHome} aria-label="Go to Silver Lining home"><img src="/silver-lining-logo-cropped.jpg" alt="Silver Lining Marquee and Events logo" /></button>
}
function BrandText() {
  return <span className="brand-text"><strong>Silver Lining</strong><small>Marquees and Events LTD</small></span>
}
function Back({ goHome }: { goHome: () => void }) { return <button className="back-button" type="button" onClick={goHome}>Back to home</button> }
function Stats() {
  const suffixes = ['+', '+', '%', '+']
  const labels = ['years of experience', 'events supported', 'client satisfaction', 'miles of coverage']
  const section = useRef<HTMLDivElement>(null)
  const [started, setStarted] = useState(false), [numbers, setNumbers] = useState([0, 0, 0, 0])
  useEffect(() => { const observer = new IntersectionObserver(([entry]) => { if (entry.isIntersecting) { setStarted(true); observer.disconnect() } }, { threshold: .3 }); if (section.current) observer.observe(section.current); return () => observer.disconnect() }, [])
  useEffect(() => { if (!started) return; const startedAt = performance.now(), duration = 1100; let frame = 0; const tick = (now: number) => { const progress = Math.min((now - startedAt) / duration, 1); setNumbers(statValues.map((value) => Math.round(value * progress))); if (progress < 1) frame = requestAnimationFrame(tick) }; frame = requestAnimationFrame(tick); return () => cancelAnimationFrame(frame) }, [started])
  return <div className="stats" ref={section}>{labels.map((label, index) => <div key={label}><strong>{numbers[index]}{suffixes[index]}</strong><span>{label}</span></div>)}</div>
}
function CardCarousel({ cards, type }: { cards: string[][], type: 'event' | 'review' }) {
  const [current, setCurrent] = useState(0)
  const touchStart = useRef<number | null>(null)
  useEffect(() => {
    if (type !== 'review') return
    const timer = window.setInterval(() => setCurrent((value) => (value + 1) % cards.length), 3000)
    return () => window.clearInterval(timer)
  }, [cards.length, type])
  const move = (direction: number) => setCurrent((value) => (value + direction + cards.length) % cards.length)
  const startSwipe = (event: TouchEvent<HTMLDivElement>) => { if (type === 'event') touchStart.current = event.changedTouches[0]?.clientX ?? null }
  const endSwipe = (event: TouchEvent<HTMLDivElement>) => {
    if (type !== 'event' || touchStart.current === null) return
    const distance = event.changedTouches[0].clientX - touchStart.current
    touchStart.current = null
    if (Math.abs(distance) >= 45) move(distance < 0 ? 1 : -1)
  }
  return <div className={'mobile-carousel ' + type + '-carousel'} aria-live="polite" onTouchStart={startSwipe} onTouchEnd={endSwipe}>{cards.map(([title, copy], index) => <article className={'rolling-card ' + (index === current ? 'active' : '')} key={title}>{type === 'event' && (eventImages[title] ? <img className="event-photo" src={eventImages[title].src} alt={eventImages[title].alt} /> : <div className="event-photo-placeholder" role="img" aria-label={'Photo space for ' + title}><span>Approved event photograph coming soon</span></div>)}{type === 'review' && <span className="quote-mark">“</span>}<h3>{title}</h3><p>{type === 'review' ? '— ' + copy : copy}</p></article>)}<div className="carousel-controls"><button type="button" onClick={() => move(-1)} aria-label="Previous slide">Previous</button><div className="carousel-dots" aria-hidden="true">{cards.map((card, index) => <i className={index === current ? 'active' : ''} key={card[0]} />)}</div><button type="button" onClick={() => move(1)} aria-label="Next slide">Next</button></div></div>
}
function ReviewForm() {
  const [message, setMessage] = useState('')
  async function sendReview(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    setMessage('Sending your review…')
    try {
      const response = await fetch('/api/review', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(Object.fromEntries(new FormData(form))) })
      if (!response.ok) throw new Error('Email delivery is unavailable')
      form.reset()
      setMessage('Thank you — your review has been sent to the team.')
    } catch { setMessage('Review email is not configured yet. Please try again later.') }
  }
  return <form className="review-form" onSubmit={sendReview}><h3>Leave a review</h3><p>Tell us about your experience. It is sent directly to the Silver Lining team.</p><label>Your name<input name="name" minLength={2} maxLength={80} required /></label><label>Event type<input name="eventType" maxLength={80} required /></label><label>Your review<textarea name="review" minLength={10} maxLength={1000} rows={4} required /></label><button className="button" type="submit">Send your review</button><p role="status">{message}</p></form>
}
function CallbackForm() {
  const cooldownKey = 'silver-lining-callback-requested-at'
  const [details, setDetails] = useState<CallbackDetails | null>(null)
  const [message, setMessage] = useState('')
  const [sending, setSending] = useState(false)
  function checkCooldown() {
    const previous = Number(window.localStorage.getItem(cooldownKey) ?? 0)
    const remaining = previous + 86_400_000 - Date.now()
    if (remaining <= 0) return false
    setMessage('You have already made a callback request from this browser. Please try again after 24 hours.')
    return true
  }
  function reviewRequest(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (checkCooldown()) return
    const form = new FormData(event.currentTarget)
    setDetails({ name: String(form.get('name') ?? ''), phone: String(form.get('phone') ?? ''), date: String(form.get('date') ?? ''), eventType: String(form.get('eventType') ?? ''), guests: String(form.get('guests') ?? '') })
    setMessage('')
  }
  async function confirmRequest() {
    if (!details || checkCooldown()) return
    setSending(true)
    try {
      const response = await fetch('/api/lead', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(details) })
      if (!response.ok) throw new Error('Lead delivery unavailable')
      window.localStorage.setItem(cooldownKey, String(Date.now()))
      setDetails(null)
      setMessage('Thank you, your callback has been registered.')
    } catch { setMessage('We could not register your callback request right now. Please try again later or contact the team directly.') } finally { setSending(false) }
  }
  if (details) return <section id="callback" className="section shell callback"><div className="section-title"><p className="eyebrow">Confirm callback request</p><h2>Please check your details</h2><p>Confirm only when the information below is correct.</p></div><div className="callback-summary"><dl><div><dt>Name</dt><dd>{details.name}</dd></div><div><dt>Phone</dt><dd>{details.phone}</dd></div><div><dt>Event date</dt><dd>{details.date}</dd></div><div><dt>Event type</dt><dd>{details.eventType}</dd></div><div><dt>Guests</dt><dd>{details.guests}</dd></div></dl><div className="summary-actions"><button className="button glow-button" type="button" onClick={confirmRequest} disabled={sending}>{sending ? 'Registering…' : 'Confirm callback request'}</button><button className="quiet-link dark" type="button" onClick={() => setDetails(null)}>Go back and edit</button></div><p role="status">{message}</p></div></section>
  return <section id="callback" className="section shell callback"><div className="section-title"><p className="eyebrow">Request a callback</p><h2>Tell us about your event</h2><p>Share a few details and the team will get in touch to discuss your marquee hire.</p></div><div><form className="callback-form" onSubmit={reviewRequest}><label>Name<input name="name" required minLength={2} /></label><label>Phone number<input name="phone" type="tel" required /></label><label>Event date<input name="date" type="date" required /></label><label>Event type<select name="eventType" required defaultValue=""><option value="" disabled>Select an event type</option><option>Wedding</option><option>Family celebration</option><option>Corporate event</option><option>Community event</option><option>Other</option></select></label><label className="wide">How many guests?<input name="guests" type="number" min="1" required /></label><label className="wide consent"><input type="checkbox" required />I agree to be contacted about this enquiry.</label><button className="button glow-button wide">Review callback request</button></form><p className="callback-message" role="status">{message}</p></div></section>
}
function LumiChat({ close, goHome, goTo }: { close: () => void, goHome: () => void, goTo: (page: Page) => void }) {
  const [messages, setMessages] = useState<ChatMessage[]>([{ role: 'assistant', text: 'Hi, I’m Lumi. Ask me about marquee hire, events, coverage, or the business.' }])
  const [question, setQuestion] = useState('')
  const [sending, setSending] = useState(false)
  async function sendQuestion(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const text = question.trim()
    if (!text || sending) return
    setQuestion('')
    setMessages((items) => [...items, { role: 'user', text }])
    setSending(true)
    try {
      const response = await fetch('/api/chat', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ message: text }) })
      const body = await response.json() as { answer?: string, sources?: { title: string, url: string }[] }
      if (!response.ok || !body.answer) throw new Error('Chat is unavailable')
      setMessages((items) => [...items, { role: 'assistant', text: body.answer ?? '', sources: body.sources }])
    } catch { setMessages((items) => [...items, { role: 'assistant', text: 'I can help with marquee sizes, events, coverage and callbacks. For anything else, please contact the Silver Lining team directly.' }]) } finally { setSending(false) }
  }
  return <aside className="lumi-panel" aria-label="Lumi AI assistant"><button onClick={close} aria-label="Close Lumi">×</button><p><strong>Lumi</strong><br />Answers are based on the website and, when needed, current Google Search sources.</p><div className="chat-messages" aria-live="polite">{messages.map((message, index) => <div className={'chat-message ' + message.role} key={index}><p>{message.text}</p>{message.sources?.length ? <p className="chat-sources">Sources: {message.sources.map((source, sourceIndex) => <a href={source.url} target="_blank" rel="noreferrer" key={source.url}>{sourceIndex ? ', ' : ''}{source.title}</a>)}</p> : null}</div>)}{sending && <div className="chat-message assistant"><p>Thinking…</p></div>}</div><form className="chat-form" onSubmit={sendQuestion}><label className="sr-only" htmlFor="lumi-question">Ask Lumi a question</label><input id="lumi-question" value={question} onChange={(event) => setQuestion(event.target.value)} maxLength={600} placeholder="Ask a question…" required /><button type="submit" disabled={sending}>Send</button></form><div className="lumi-actions"><button onClick={() => { close(); goTo('sizes') }}>Marquee sizes</button><button onClick={() => { close(); goHome(); window.setTimeout(() => document.getElementById('callback')?.scrollIntoView({ behavior: 'smooth' }), 0) }}>Request a callback</button></div></aside>
}
function Home({ goTo }: { goTo: (page: Page) => void }) {
  return <><section className="hero"><div className="shell hero-grid"><div><p className="eyebrow">Aylesbury marquee & event hire</p><h1>Room for every reason to gather.</h1><p className="lead">Marquees, furniture, flooring and event equipment for celebrations across Aylesbury and up to 40 miles beyond.</p><div className="actions"><a className="button glow-button" href="#callback">Request a callback</a><button className="quiet-link" onClick={() => goTo('sizes')}>Explore marquee sizes</button></div></div><div className="hero-art hero-image"><img src="/main.webp" alt="White marquee prepared for an outdoor event" width="1100" height="1100" /></div></div></section>
    <section className="section shell"><div className="section-title"><p className="eyebrow">Events we cover</p><h2>Everything you need, made straightforward</h2><p>From a garden celebration to a large community occasion, we help create a comfortable space around your plans.</p></div><CardCarousel cards={eventCards} type="event" /></section>
    <section className="section cream-panel"><div className="shell why-grid"><div className="section-title"><p className="eyebrow">Why choose us</p><h2>Careful planning. Friendly, practical service.</h2><p>We provide premium marquee hire tailored to your guest count and available space, with delivery, set-up and takedown included in the plan.</p></div><Stats /></div></section>
    <section className="section shell review-section"><div className="section-title"><p className="eyebrow">Kind words from our clients</p><h2>Five-star feedback, shared with thanks</h2><p className="rating-line"><span>★★★★★</span> 5.0 customer rating</p></div><CardCarousel cards={reviewCards} type="review" /></section>
    <section className="section cream-panel"><div className="shell"><ReviewForm /></div></section>
    <section className="section map-section"><div className="shell map-layout"><div className="section-title"><p className="eyebrow">Find us</p><h2>Based in Aylesbury</h2><p>46 Bedgrove, Aylesbury, HP21 7BD, United Kingdom.</p></div><div className="map-embed"><iframe title="Map showing 46 Bedgrove, Aylesbury" src="https://www.google.com/maps?q=46+Bedgrove,+Aylesbury,+HP21+7BD,+United+Kingdom&output=embed" loading="lazy" referrerPolicy="no-referrer-when-downgrade" /></div></div></section>
    <CallbackForm /></>
}
function SizesPage({ goHome }: { goHome: () => void }) {
  const options = [['Small gathering', 'An intimate setup for close family and friends.', 'We’ll discuss guest numbers, furniture and space.'], ['Celebration space', 'For weddings, birthdays and larger garden occasions.', 'We’ll plan seating, flooring and the flow of your event.'], ['Large event', 'For corporate or community occasions with more room to plan.', 'We’ll discuss access, equipment and your complete event layout.']]
  return <main className="detail-page"><div className="shell"><Back goHome={goHome} /><div className="page-intro"><p className="eyebrow">Marquee sizes</p><h1>Find a marquee that feels right for your guests.</h1><p>Every marquee plan is tailored to your venue, guest count and occasion. This page gives you a comfortable starting point; the team confirms every layout with you.</p></div><div className="size-stack">{options.map(([title, copy, detail]) => <article key={title}><h2>{title}</h2><p>{copy}</p><span>{detail}</span></article>)}</div><a className="button glow-button" href="#callback" onClick={goHome}>Request a callback</a></div></main>
}
function QuestionsPage({ goHome, goTo }: { goHome: () => void, goTo: (page: Page) => void }) {
  const questions = [['How do I choose a marquee size?', 'Guest numbers, the type of event and your available space all help determine the right setup.'], ['Can I check a date?', 'Yes. Send a callback request with your preferred date. The team confirms availability after discussing your event.'], ['What can I hire besides a marquee?', 'We also provide tables and chairs, carpeting and flooring, chafing dishes, delivery, set-up and takedown.'], ['How far do you travel?', 'We cover Aylesbury and surrounding areas, up to 40 miles away.']]
  return <main className="detail-page"><div className="shell"><Back goHome={goHome} /><div className="page-intro"><p className="eyebrow">Ask a question</p><h1>Helpful answers before you get in touch.</h1><p>Lumi can point you to the right information, or you can request a callback for a question about your event.</p></div><div className="faq-cards">{questions.map(([question, answer]) => <details key={question}><summary>{question}</summary><p>{answer}</p></details>)}</div><div className="page-actions"><button className="button glow-button" onClick={() => { goHome(); window.setTimeout(() => document.getElementById('callback')?.scrollIntoView({ behavior: 'smooth' }), 0) }}>Request a callback</button><button className="quiet-link dark" onClick={() => goTo('sizes')}>See marquee sizes</button></div></div></main>
}
function LegalPage({ type, goHome }: { type: 'privacy' | 'terms', goHome: () => void }) {
  const privacy = type === 'privacy'
  return <main className="detail-page"><div className="shell legal-page"><Back goHome={goHome} /><p className="eyebrow">{privacy ? 'Privacy policy' : 'Terms and conditions'}</p><h1>{privacy ? 'How we handle your information' : 'Terms for marquee and event hire'}</h1>{privacy ? <><p>Silver Lining Marquee &amp; Event Hire Ltd collects the information you provide in a callback or review form so we can respond to your enquiry and provide our services.</p><h2>What we collect</h2><p>This may include your name, phone number, event date, event type, guest numbers and any review you choose to send.</p><h2>How we use it</h2><p>We use your information to contact you about your enquiry, plan services you request, and manage customer feedback. We do not use it for unrelated marketing without your separate permission.</p><h2>Your choices</h2><p>You can ask us to access, correct or delete your personal information by contacting the business directly. Callback requests from this website are limited to one per browser in a 24-hour period to reduce spam.</p></> : <><p>These website terms explain the basis on which we discuss marquee and event equipment hire. They do not replace the written hire agreement provided for your event.</p><h2>Quotes and availability</h2><p>Quotes depend on your date, location, guest numbers, access and chosen equipment. A callback request does not confirm availability or create a booking.</p><h2>Event requirements</h2><p>Site access, ground conditions, utilities, weather, delivery and set-up requirements are confirmed before hire. The final terms, payment schedule, cancellation arrangements and responsibilities are set out in the written hire agreement.</p><h2>Contact</h2><p>For questions about these terms or your hire, contact Silver Lining Marquee &amp; Event Hire Ltd directly.</p></>}</div></main>
}
function App() {
  const [page, setPage] = useState<Page>('home')
  const [menuOpen, setMenuOpen] = useState(false)
  const [chatOpen, setChatOpen] = useState(false)
  const [splash, setSplash] = useState(true)
  useEffect(() => { const timer = window.setTimeout(() => setSplash(false), window.innerWidth > 800 ? 1500 : 750); return () => window.clearTimeout(timer) }, [])
  const goHome = () => { setPage('home'); setMenuOpen(false); window.scrollTo({ top: 0, behavior: 'smooth' }) }
  const goTo = (next: Page) => { setPage(next); setMenuOpen(false); window.scrollTo({ top: 0, behavior: 'smooth' }) }
  return <>
    {splash && <div className="splash" aria-hidden="true"><div className="splash-brand"><img src="/silver-lining-logo-cropped.jpg" alt="" /><BrandText /></div></div>}
    <header className="site-header"><div className="shell nav"><div className="brand-lockup"><Logo goHome={goHome} /><BrandText /></div><nav className="desktop-nav"><button onClick={goHome}>Home</button><button onClick={() => goTo('sizes')}>Marquee sizes</button><button onClick={() => goTo('questions')}>Ask a question</button><a className="button mini glow-button" href="#callback" onClick={goHome}>Request a callback</a></nav><button className="menu-button" onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? 'Close' : 'Menu'}</button></div>{menuOpen && <nav className="mobile-nav"><button onClick={goHome}>Home</button><button onClick={() => goTo('sizes')}>Marquee sizes</button><button onClick={() => goTo('questions')}>Ask a question</button><a href="#callback" onClick={goHome}>Request a callback</a></nav>}</header>
    {page === 'home' ? <Home goTo={goTo} /> : page === 'sizes' ? <SizesPage goHome={goHome} /> : page === 'questions' ? <QuestionsPage goHome={goHome} goTo={goTo} /> : <LegalPage type={page} goHome={goHome} />}
    <footer><div className="shell"><Logo goHome={goHome} /><p>Silver Lining Marquee &amp; Event Hire Ltd</p><p>46 Bedgrove, Aylesbury, HP21 7BD</p><div className="legal-links"><button onClick={() => goTo('privacy')}>Privacy policy</button><button onClick={() => goTo('terms')}>Terms and conditions</button></div></div></footer>
    <button className="lumi" onClick={() => setChatOpen(!chatOpen)} aria-expanded={chatOpen}><span>✦</span><b>Ask Lumi</b></button>
    {chatOpen && <LumiChat close={() => setChatOpen(false)} goHome={goHome} goTo={goTo} />}
  </>
}
export default App

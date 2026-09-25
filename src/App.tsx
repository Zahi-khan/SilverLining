import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import './App.css'
import './ReviewForm.css'
import './EventCarousel.css'
import './Branding.css'

type Page = 'home' | 'sizes' | 'questions'
const eventCards = [['Birthday parties', 'A bright, practical marquee for birthday celebrations at home or at your chosen venue.'], ['Weddings', 'A calm, considered marquee setting for your ceremony, reception and celebration.'], ['Family celebrations', 'Space for christenings, holy communions, poojas and garden parties.'], ['Community celebrations', 'Flexible sheltered space for local gatherings, fundraisers and community occasions.'], ['Corporate events', 'Practical event equipment and marquee hire for teams, clients and company occasions.']]
const eventImages: Record<string, { src: string, alt: string }> = {
  'Birthday parties': { src: '/events/birthday-parties.jpg', alt: 'White marquee set up beside a home for a birthday party' },
  'Family celebrations': { src: '/events/family-celebrations.webp', alt: 'Family celebration tables set inside a decorated marquee' },
  'Community celebrations': { src: '/events/community-celebrations.jpg', alt: 'Community celebration event setup' },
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
  useEffect(() => { const timer = window.setInterval(() => setCurrent((value) => (value + 1) % cards.length), type === 'event' ? 5000 : 3000); return () => window.clearInterval(timer) }, [cards.length, type])
  const move = (direction: number) => setCurrent((value) => (value + direction + cards.length) % cards.length)
  return <div className={'mobile-carousel ' + type + '-carousel'} aria-live="polite">{cards.map(([title, copy], index) => <article className={'rolling-card ' + (index === current ? 'active' : '')} key={title}>{type === 'event' && (eventImages[title] ? <img className="event-photo" src={eventImages[title].src} alt={eventImages[title].alt} /> : <div className="event-photo-placeholder" role="img" aria-label={'Photo space for ' + title}><span>Approved event photograph coming soon</span></div>)}{type === 'review' && <span className="quote-mark">“</span>}<h3>{title}</h3><p>{type === 'review' ? '— ' + copy : copy}</p></article>)}<div className="carousel-controls"><button type="button" onClick={() => move(-1)} aria-label="Previous slide">Previous</button><div className="carousel-dots" aria-hidden="true">{cards.map((card, index) => <i className={index === current ? 'active' : ''} key={card[0]} />)}</div><button type="button" onClick={() => move(1)} aria-label="Next slide">Next</button></div></div>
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
function Home({ goTo }: { goTo: (page: Page) => void }) {
  const [sent, setSent] = useState(false)
  function handleSubmit(event: FormEvent<HTMLFormElement>) { event.preventDefault(); setSent(true) }
  return <><section className="hero"><div className="shell hero-grid"><div><p className="eyebrow">Aylesbury marquee & event hire</p><h1>Room for every reason to gather.</h1><p className="lead">Marquees, furniture, flooring and event equipment for celebrations across Aylesbury and up to 40 miles beyond.</p><div className="actions"><a className="button glow-button" href="#callback">Request a callback</a><button className="quiet-link" onClick={() => goTo('sizes')}>Explore marquee sizes</button></div></div><div className="hero-art" aria-hidden="true"><div className="sun" /><div className="marquee-shape"><i /><b /><em /></div></div></div></section>
    <section className="section shell"><div className="section-title"><p className="eyebrow">Events we cover</p><h2>Everything you need, made straightforward</h2><p>From a garden celebration to a large community occasion, we help create a comfortable space around your plans.</p></div><CardCarousel cards={eventCards} type="event" /></section>
    <section className="section cream-panel"><div className="shell why-grid"><div className="section-title"><p className="eyebrow">Why choose us</p><h2>Careful planning. Friendly, practical service.</h2><p>We provide premium marquee hire tailored to your guest count and available space, with delivery, set-up and takedown included in the plan.</p></div><Stats /></div></section>
    <section className="section shell review-section"><div className="section-title"><p className="eyebrow">Kind words from our clients</p><h2>Five-star feedback, shared with thanks</h2><p className="rating-line"><span>★★★★★</span> 5.0 customer rating</p></div><CardCarousel cards={reviewCards} type="review" /><div className="review-desktop"><blockquote>“{reviewCards[0][0]}”</blockquote><p>— {reviewCards[0][1]}</p></div></section>
    <section className="section cream-panel"><div className="shell"><ReviewForm /></div></section>
    <section className="section map-section"><div className="shell map-layout"><div className="section-title"><p className="eyebrow">Find us</p><h2>Based in Aylesbury</h2><p>46 Bedgrove, Aylesbury, HP21 7BD, United Kingdom.</p><a className="button secondary-button" href="https://www.google.com/maps/search/?api=1&query=46+Bedgrove,+Aylesbury,+HP21+7BD,+United+Kingdom" target="_blank" rel="noreferrer">Open in Maps</a></div><div className="map-embed"><iframe title="Map showing 46 Bedgrove, Aylesbury" src="https://www.google.com/maps?q=46+Bedgrove,+Aylesbury,+HP21+7BD,+United+Kingdom&output=embed" loading="lazy" referrerPolicy="no-referrer-when-downgrade" /></div></div></section>
    <section id="callback" className="section shell callback"><div className="section-title"><p className="eyebrow">Request a callback</p><h2>Tell us about your event</h2><p>Share a few details and the team will get in touch to discuss your marquee hire.</p></div>{sent ? <p className="confirmation">Thanks — your request is ready to send once lead delivery is connected.</p> : <form className="callback-form" onSubmit={handleSubmit}><label>Name<input required minLength={2} /></label><label>Phone number<input type="tel" required /></label><label>Event date<input type="date" required /></label><label>Event type<select required defaultValue=""><option value="" disabled>Select an event type</option><option>Wedding</option><option>Family celebration</option><option>Corporate event</option><option>Community event</option><option>Other</option></select></label><label className="wide">How many guests?<input type="number" min="1" required /></label><label className="wide consent"><input type="checkbox" required />I agree to be contacted about this enquiry.</label><button className="button glow-button wide">Send request</button></form>}</section></>
}
function SizesPage({ goHome }: { goHome: () => void }) {
  const options = [['Small gathering', 'An intimate setup for close family and friends.', 'We’ll discuss guest numbers, furniture and space.'], ['Celebration space', 'For weddings, birthdays and larger garden occasions.', 'We’ll plan seating, flooring and the flow of your event.'], ['Large event', 'For corporate or community occasions with more room to plan.', 'We’ll discuss access, equipment and your complete event layout.']]
  return <main className="detail-page"><div className="shell"><Back goHome={goHome} /><div className="page-intro"><p className="eyebrow">Marquee sizes</p><h1>Find a marquee that feels right for your guests.</h1><p>Every marquee plan is tailored to your venue, guest count and occasion. This page gives you a comfortable starting point; the team confirms every layout with you.</p></div><div className="size-stack">{options.map(([title, copy, detail]) => <article key={title}><h2>{title}</h2><p>{copy}</p><span>{detail}</span></article>)}</div><a className="button glow-button" href="#callback" onClick={goHome}>Request a callback</a></div></main>
}
function QuestionsPage({ goHome, goTo }: { goHome: () => void, goTo: (page: Page) => void }) {
  const questions = [['How do I choose a marquee size?', 'Guest numbers, the type of event and your available space all help determine the right setup.'], ['Can I check a date?', 'Yes. Send a callback request with your preferred date. The team confirms availability after discussing your event.'], ['What can I hire besides a marquee?', 'We also provide tables and chairs, carpeting and flooring, chafing dishes, delivery, set-up and takedown.'], ['How far do you travel?', 'We cover Aylesbury and surrounding areas, up to 40 miles away.']]
  return <main className="detail-page"><div className="shell"><Back goHome={goHome} /><div className="page-intro"><p className="eyebrow">Ask a question</p><h1>Helpful answers before you get in touch.</h1><p>Lumi can point you to the right information, or you can request a callback for a question about your event.</p></div><div className="faq-cards">{questions.map(([question, answer]) => <details key={question}><summary>{question}</summary><p>{answer}</p></details>)}</div><div className="page-actions"><button className="button glow-button" onClick={() => { goHome(); window.setTimeout(() => document.getElementById('callback')?.scrollIntoView({ behavior: 'smooth' }), 0) }}>Request a callback</button><button className="quiet-link dark" onClick={() => goTo('sizes')}>See marquee sizes</button></div></div></main>
}
function App() {
  const [page, setPage] = useState<Page>('home'), [menuOpen, setMenuOpen] = useState(false), [chatOpen, setChatOpen] = useState(false), [splash, setSplash] = useState(true)
  useEffect(() => { const timer = window.setTimeout(() => setSplash(false), 1500); return () => window.clearTimeout(timer) }, [])
  const goHome = () => { setPage('home'); setMenuOpen(false); window.scrollTo({ top: 0, behavior: 'smooth' }) }
  const goTo = (next: Page) => { setPage(next); setMenuOpen(false); window.scrollTo({ top: 0, behavior: 'smooth' }) }
  return <>{splash && <div className="splash" aria-hidden="true"><div className="splash-brand"><img src="/silver-lining-logo-cropped.jpg" alt="" /><BrandText /></div></div>}<header className="site-header"><div className="shell nav"><div className="brand-lockup"><Logo goHome={goHome} /><BrandText /></div><nav className="desktop-nav"><button onClick={goHome}>Home</button><button onClick={() => goTo('sizes')}>Marquee sizes</button><button onClick={() => goTo('questions')}>Ask a question</button><a className="button mini glow-button" href="#callback" onClick={goHome}>Request a callback</a></nav><button className="menu-button" onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? 'Close' : 'Menu'}</button></div>{menuOpen && <nav className="mobile-nav"><button onClick={goHome}>Home</button><button onClick={() => goTo('sizes')}>Marquee sizes</button><button onClick={() => goTo('questions')}>Ask a question</button><a href="#callback" onClick={goHome}>Request a callback</a></nav>}</header>{page === 'home' ? <Home goTo={goTo} /> : page === 'sizes' ? <SizesPage goHome={goHome} /> : <QuestionsPage goHome={goHome} goTo={goTo} />}<footer><div className="shell"><Logo goHome={goHome} /><p>Silver Lining Marquee &amp; Event Hire Ltd</p><p>46 Bedgrove, Aylesbury, HP21 7BD</p></div></footer><button className="lumi" onClick={() => setChatOpen(!chatOpen)} aria-expanded={chatOpen}><span>✦</span><b>Ask Lumi</b></button>{chatOpen && <aside className="lumi-panel" aria-label="Lumi AI assistant"><button onClick={() => setChatOpen(false)} aria-label="Close Lumi">×</button><p><strong>Lumi</strong><br />I’m an AI assistant. Where would you like to go?</p><button onClick={() => { setChatOpen(false); goTo('sizes') }}>Marquee sizes</button><button onClick={() => { setChatOpen(false); goTo('questions') }}>Ask a question</button><button onClick={() => { setChatOpen(false); goHome(); window.setTimeout(() => document.getElementById('callback')?.scrollIntoView({ behavior: 'smooth' }), 0) }}>Request a callback</button></aside>}</>
}
export default App

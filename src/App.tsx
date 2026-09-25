import { useEffect, useRef, useState } from 'react'
import type { FormEvent, TouchEvent } from 'react'
import './App.css'
import './EventCarousel.css'
import './Branding.css'
import './CallbackForm.css'
import './HeroImage.css'
import './Splash.css'
import './SiteRefresh.css'
import './GoogleReview.css'

type Page = 'home' | 'sizes' | 'questions' | 'gallery' | 'privacy' | 'terms'
type CallbackDetails = { name: string, phone: string, date: string, eventType: string, guests: string, location: string, postcode: string, vision: string }
const eventImages: Record<string, { src: string, alt: string }> = {
  'Birthday parties': { src: '/events/birthday-event.webp', alt: 'Marquee prepared for a birthday party' },
  Weddings: { src: '/events/wedding-event.webp', alt: 'Wedding celebration inside a marquee' },
  'Family celebrations': { src: '/events/family-celebrations.webp', alt: 'Family celebration tables set inside a decorated marquee' },
  'Community celebrations': { src: '/events/community-event.webp', alt: 'Community celebration event setup' },
  'Corporate events': { src: '/events/corporate-event.webp', alt: 'Corporate event arranged in a marquee' },
}
const serviceCards = [
  ['Marquee hire', 'Tailored marquee layouts for a celebration that feels comfortably yours.', '/services/marquee-hire.webp', '/events/wedding-event.webp'],
  ['Furniture hire', 'Stylish tables, chairs and practical finishing touches for your guests.', '/services/furniture-hire.webp', '/events/family-celebrations.webp'],
  ['Décor coordination', 'A considered look that brings the details of your celebration together.', '/services/decor-coordination.webp', '/events/birthday-event.webp'],
  ['Lighting design', 'Warm lighting choices to shape the mood from arrival through evening.', '/services/lighting-design.webp', '/events/community-event.webp'],
  ['Event coordination', 'Calm planning, delivery, set-up and takedown around your plans.', '/services/event-coordination.webp', '/events/corporate-event.webp'],
  ['Catering support', 'Chafing dishes and event equipment to help hospitality run smoothly.', '/services/catering-support.webp', '/main.webp'],
]
const reviewCards = [['We had a great experience with the marquee and event hire service.', 'Wedding client'], ['Great service, fast and efficient and very good communication.', 'Corporate event'], ['They were very professional and understood how to work with the space we had.', 'Private event']]
const galleryItems = [
  ['Recent event 1', 'Recently conducted event', '/gallery/1.webp'],
  ['Recent event 2', 'Recently conducted event', '/gallery/2.webp'],
  ['Recent event 3', 'Recently conducted event', '/gallery/3.webp'],
  ['Recent event 4', 'Recently conducted event', '/gallery/4.webp'],
  ['Recent event 5', 'Recently conducted event', '/gallery/5.webp'],
  ['Recent event 6', 'Recently conducted event', '/gallery/6.webp'],
  ['Recent event 7', 'Recently conducted event', '/gallery/7.webp'],
  ['Recent event 8', 'Recently conducted event', '/gallery/8.webp'],
  ['Recent event 9', 'Recently conducted event', '/gallery/9.webp'],
  ['Recent event 10', 'Recently conducted event', '/gallery/10.webp'],
  ['Recent event 11', 'Recently conducted event', '/gallery/11.webp'],
  ['Recent event 12', 'Recently conducted event', '/gallery/12.webp'],
  ['Recent event 13', 'Recently conducted event', '/gallery/13.webp'],
]
const statValues = [200, 5, 100, 40]

function Logo({ goHome }: { goHome: () => void }) {
  return <button className="brand" type="button" onClick={goHome} aria-label="Go to Silver Lining home"><img src="/silver-lining-logo-cropped.jpg" alt="Silver Lining Marquee and Events logo" /></button>
}
function BrandText() {
  return <span className="brand-text"><strong>Silver Lining</strong><small>Marquees and Events LTD</small></span>
}
function Back({ goHome }: { goHome: () => void }) { return <button className="back-button" type="button" onClick={goHome}>Back to home</button> }
function Stats() {
  const suffixes = ['+', '★', '%', '+']
  const labels = ['events completed', 'customer rating', 'client satisfaction', 'miles of coverage']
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
function LocationCard() {
  return <aside className="location-card"><p className="eyebrow">Visit or collect</p><h3>Find Silver Lining</h3><p>46 Bedgrove, Aylesbury, HP21 7BD, United Kingdom</p><p><strong>Working hours:</strong><br />09:00–21:00 daily<br />Sundays by appointment</p><a className="quiet-link" href="https://www.google.com/maps/search/?api=1&query=46+Bedgrove%2C+Aylesbury%2C+HP21+7BD" target="_blank" rel="noreferrer">Open in Maps</a><div className="map-embed"><iframe title="Map showing 46 Bedgrove, Aylesbury" src="https://www.google.com/maps?q=46+Bedgrove,+Aylesbury,+HP21+7BD,+United+Kingdom&output=embed" loading="lazy" referrerPolicy="no-referrer-when-downgrade" /></div></aside>
}
function CallbackForm() {
  const cooldownKey = 'silver-lining-callback-request-times'
  const [details, setDetails] = useState<CallbackDetails | null>(null)
  const [message, setMessage] = useState('')
  const [sending, setSending] = useState(false)
  function recentRequests() {
    try {
      const saved = JSON.parse(window.localStorage.getItem(cooldownKey) ?? '[]') as unknown
      const cutoff = Date.now() - 86_400_000
      return Array.isArray(saved) ? saved.filter((value): value is number => typeof value === 'number' && Number.isFinite(value) && value > cutoff) : []
    } catch { return [] }
  }
  function checkCooldown() {
    const requests = recentRequests()
    if (requests.length < 5) return false
    const nextAvailable = new Date(Math.min(...requests) + 86_400_000)
    setMessage(`This browser has reached the limit of 5 callback requests in 24 hours. Please try again after ${nextAvailable.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}.`)
    return true
  }
  function reviewRequest(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (checkCooldown()) return
    const form = new FormData(event.currentTarget)
    setDetails({ name: String(form.get('name') ?? ''), phone: String(form.get('phone') ?? ''), date: String(form.get('date') ?? ''), eventType: String(form.get('eventType') ?? ''), guests: String(form.get('guests') ?? ''), location: String(form.get('location') ?? ''), postcode: String(form.get('postcode') ?? ''), vision: String(form.get('vision') ?? '') })
    setMessage('')
  }
  async function confirmRequest() {
    if (!details || checkCooldown()) return
    setSending(true)
    try {
      const response = await fetch('/api/lead', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(details) })
      if (!response.ok) throw new Error('Lead delivery unavailable')
      window.localStorage.setItem(cooldownKey, JSON.stringify([...recentRequests(), Date.now()]))
      setDetails(null)
      setMessage('Thank you, your callback has been registered.')
    } catch { setMessage('We could not register your callback request right now. Please try again later or contact the team directly.') } finally { setSending(false) }
  }
  if (details) return <section id="callback" className="section callback-contact scroll-reveal"><div className="shell"><div className="section-title"><p className="eyebrow">Confirm callback request</p><h2>Please check your details</h2><p>Confirm only when the information below is correct.</p></div><div className="callback-contact-grid"><div className="callback-summary"><dl><div><dt>Name</dt><dd>{details.name}</dd></div><div><dt>Phone</dt><dd>{details.phone}</dd></div><div><dt>Event date</dt><dd>{details.date}</dd></div><div><dt>Event type</dt><dd>{details.eventType}</dd></div><div><dt>Guests</dt><dd>{details.guests}</dd></div><div><dt>Location</dt><dd>{details.location}, {details.postcode}</dd></div><div className="wide"><dt>Your event vision</dt><dd>{details.vision}</dd></div></dl><div className="summary-actions"><button className="button glow-button" type="button" onClick={confirmRequest} disabled={sending}>{sending ? 'Registering…' : 'Confirm callback request'}</button><button className="quiet-link dark" type="button" onClick={() => setDetails(null)}>Go back and edit</button></div><p role="status">{message}</p></div><LocationCard /></div></div></section>
  return <section id="callback" className="section callback-contact scroll-reveal"><div className="shell"><div className="section-title"><p className="eyebrow">Request a callback</p><h2>Tell us about your event</h2><p>Venue, the look you’re dreaming of, and the details that will make it feel like yours.</p></div><div className="callback-contact-grid"><div><form className="callback-form" onSubmit={reviewRequest}><label>Name<input name="name" required minLength={2} /></label><label>Phone number<input name="phone" type="tel" required /></label><label>Event date<input name="date" type="date" required /></label><label>Event type<select name="eventType" required defaultValue=""><option value="" disabled>Select an event type</option><option>Wedding</option><option>Family celebration</option><option>Corporate event</option><option>Community event</option><option>Other</option></select></label><label>Venue or location<input name="location" required minLength={2} /></label><label>Postcode<input name="postcode" required minLength={3} /></label><label className="wide">How many guests?<input name="guests" type="number" min="1" required /></label><label className="wide">Tell us about your event <span>Venue, the look you’re dreaming of, or anything important to your plans.</span><textarea name="vision" rows={4} maxLength={1000} required /></label><label className="wide consent"><input type="checkbox" required />I agree to be contacted about this enquiry.</label><button className="button glow-button wide">Review callback request</button></form><p className="callback-message" role="status">{message}</p></div><LocationCard /></div></div></section>
}
function LumiGuide({ close, goHome, goTo }: { close: () => void, goHome: () => void, goTo: (page: Page) => void }) {
  return <aside className="lumi-panel lumi-guide" aria-label="Lumi assistant"><button onClick={close} aria-label="Close Lumi">×</button><p><strong>Lumi</strong><br />I’ll point you to the right place.</p><button onClick={() => { close(); goTo('questions') }}>Browse common questions</button><button onClick={() => { close(); goTo('sizes') }}>Explore marquee sizes</button><button onClick={() => { close(); goTo('gallery') }}>View recent events</button><button onClick={() => { close(); goHome(); window.setTimeout(() => document.getElementById('callback')?.scrollIntoView({ behavior: 'smooth' }), 0) }}>Request a callback</button></aside>
}
function Home({ goTo }: { goTo: (page: Page) => void }) {
  return <main className="home-page"><section className="hero hero-wedding scroll-reveal"><div className="shell hero-grid"><div><p className="eyebrow">Aylesbury marquee & event hire</p><h1>Room for every reason to gather.</h1><p className="lead">Marquees, furniture, flooring and event equipment for celebrations across Aylesbury and up to 40 miles beyond.</p><div className="actions"><a className="button glow-button" href="#callback">Request a callback</a><button className="quiet-link" onClick={() => goTo('gallery')}>See recent events</button></div></div></div></section>
    <section className="section shell services-section scroll-reveal"><div className="section-title"><p className="eyebrow">What we do</p><h2>Beautifully practical support for your event</h2><p>From the marquee itself to the last finishing detail, choose the help that makes your plans feel easy.</p></div><div className="services-grid">{serviceCards.map(([title, copy, image, fallback], index) => <article className={'service-bubble bubble-' + (index + 1)} key={title}><img src={image} onError={(event) => { event.currentTarget.src = fallback }} alt="" /><div><h3>{title}</h3><p>{copy}</p></div></article>)}</div></section>
    <section className="section gallery-teaser scroll-reveal"><div className="shell gallery-teaser-inner"><div><p className="eyebrow">Recently conducted events</p><h2>See celebrations taking shape</h2><p>Take a look through a selection of marquee settings, family occasions and thoughtful finishing details.</p><button className="button glow-button" onClick={() => goTo('gallery')}>Visit the gallery</button></div><div className="gallery-teaser-images"><img src="/events/family-celebrations.webp" alt="Family celebration inside a marquee" /><img src="/events/wedding-event.webp" alt="Wedding marquee setting" /></div></div></section>
    <section className="section cream-panel scroll-reveal"><div className="shell why-grid"><div className="section-title"><p className="eyebrow">Why choose us</p><h2>Careful planning. Friendly, practical service.</h2><p>We provide premium marquee hire tailored to your guest count and available space, with delivery, set-up and takedown included in the plan.</p></div><Stats /></div></section>
    <section className="section shell review-section scroll-reveal"><div className="section-title"><p className="eyebrow">Kind words from our clients</p><h2>Five-star feedback, shared with thanks</h2><p className="rating-line"><span>★★★★★</span> 5.0 customer rating</p></div><CardCarousel cards={reviewCards} type="review" /></section>
    <section className="section cream-panel scroll-reveal"><div className="shell google-review-cta"><div><p className="eyebrow">Share your experience</p><h2>Leave a review on Google</h2><p>Your feedback helps future customers feel confident in their plans with Silver Lining.</p></div><a className="button glow-button" href="https://g.page/r/CdW-yaN7Pg4jEAE/review" target="_blank" rel="noreferrer">Review us on Google</a></div></section>
    <CallbackForm /></main>
}
function SizesPage({ goHome }: { goHome: () => void }) {
  const options = [['Small gathering', 'An intimate setup for close family and friends.', 'We’ll discuss guest numbers, furniture and space.'], ['Celebration space', 'For weddings, birthdays and larger garden occasions.', 'We’ll plan seating, flooring and the flow of your event.'], ['Large event', 'For corporate or community occasions with more room to plan.', 'We’ll discuss access, equipment and your complete event layout.']]
  return <main className="detail-page"><div className="shell"><Back goHome={goHome} /><div className="page-intro"><p className="eyebrow">Marquee sizes</p><h1>Find a marquee that feels right for your guests.</h1><p>Every marquee plan is tailored to your venue, guest count and occasion. This page gives you a comfortable starting point; the team confirms every layout with you.</p></div><div className="size-stack">{options.map(([title, copy, detail]) => <article key={title}><h2>{title}</h2><p>{copy}</p><span>{detail}</span></article>)}</div><a className="button glow-button" href="#callback" onClick={goHome}>Request a callback</a></div></main>
}
function GalleryGrid() {
  const [current, setCurrent] = useState(0)
  const [mobile, setMobile] = useState(false)
  const [timerReset, setTimerReset] = useState(0)
  const touchStart = useRef<{ x: number, y: number } | null>(null)
  useEffect(() => { const update = () => setMobile(window.matchMedia('(max-width: 800px)').matches); update(); window.addEventListener('resize', update); return () => window.removeEventListener('resize', update) }, [])
  useEffect(() => { if (!mobile) return; const timer = window.setInterval(() => setCurrent((value) => (value + 1) % galleryItems.length), 3000); return () => window.clearInterval(timer) }, [mobile, timerReset])
  const move = (direction: number) => { setCurrent((value) => (value + direction + galleryItems.length) % galleryItems.length); setTimerReset((value) => value + 1) }
  const beginSwipe = (event: TouchEvent<HTMLDivElement>) => { const touch = event.changedTouches[0]; touchStart.current = touch ? { x: touch.clientX, y: touch.clientY } : null }
  const finishSwipe = (event: TouchEvent<HTMLDivElement>) => {
    const start = touchStart.current
    const touch = event.changedTouches[0]
    touchStart.current = null
    if (!start || !touch) return
    const horizontal = touch.clientX - start.x
    const vertical = touch.clientY - start.y
    const distance = Math.abs(horizontal) > Math.abs(vertical) ? horizontal : vertical
    if (Math.abs(distance) >= 45) move(distance < 0 ? 1 : -1)
  }
  return <div className="gallery-carousel" onTouchStart={beginSwipe} onTouchEnd={finishSwipe} aria-live="polite"><div className="gallery-grid">{galleryItems.map(([title, subtitle, src], index) => <figure className={'gallery-item gallery-item-' + (index + 1) + (index === current ? ' active' : '')} key={src}><img src={src} alt={title} /><figcaption><strong>{title}</strong><span>{subtitle}</span></figcaption></figure>)}</div><div className="gallery-mobile-controls"><button type="button" onClick={() => move(-1)} aria-label="Previous gallery image">Previous</button><span>{current + 1} / {galleryItems.length}</span><button type="button" onClick={() => move(1)} aria-label="Next gallery image">Next</button></div></div>
}
function GalleryPage({ goHome }: { goHome: () => void }) {
  return <main className="detail-page gallery-page"><div className="shell"><Back goHome={goHome} /><div className="page-intro"><p className="eyebrow">Recently conducted events</p><h1>Celebrations, carefully brought together.</h1><p>A small glimpse of the types of event spaces and occasions Silver Lining helps create.</p></div><GalleryGrid /></div></main>
}
function QuestionsPage({ goHome, goTo }: { goHome: () => void, goTo: (page: Page) => void }) {
  const questions = [['How do I choose a marquee size?', 'Guest numbers, the type of event and your available space all help determine the right setup.'], ['Can I check a date?', 'Yes. Send a callback request with your preferred date. The team confirms availability after discussing your event.'], ['What can I hire besides a marquee?', 'We also provide tables and chairs, carpeting and flooring, chafing dishes, delivery, set-up and takedown.'], ['How far do you travel?', 'We cover Aylesbury and surrounding areas, up to 40 miles away.']]
  return <main className="detail-page"><div className="shell"><Back goHome={goHome} /><div className="page-intro"><p className="eyebrow">Ask a question</p><h1>Helpful answers before you get in touch.</h1><p>Lumi can point you to the right information, or you can request a callback for a question about your event.</p></div><div className="faq-cards">{questions.map(([question, answer]) => <details key={question}><summary>{question}</summary><p>{answer}</p></details>)}</div><div className="page-actions"><button className="button glow-button" onClick={() => { goHome(); window.setTimeout(() => document.getElementById('callback')?.scrollIntoView({ behavior: 'smooth' }), 0) }}>Request a callback</button><button className="quiet-link dark" onClick={() => goTo('sizes')}>See marquee sizes</button></div></div></main>
}
function LegalPage({ type, goHome }: { type: 'privacy' | 'terms', goHome: () => void }) {
  const privacy = type === 'privacy'
  return <main className="detail-page"><div className="shell legal-page"><Back goHome={goHome} /><p className="eyebrow">{privacy ? 'Privacy policy' : 'Terms and conditions'}</p><h1>{privacy ? 'How we handle your information' : 'Terms for marquee and event hire'}</h1>{privacy ? <><p>Silver Lining Marquee &amp; Event Hire Ltd collects the information you provide in a callback form so we can respond to your enquiry and provide our services.</p><h2>What we collect</h2><p>This may include your name, phone number, event date, event type, guest numbers, venue information, postcode and event requirements.</p><h2>How we use it</h2><p>We use your information to contact you about your enquiry and plan services you request. We do not use it for unrelated marketing without your separate permission.</p><h2>Google reviews</h2><p>Our review link takes you to Google. Reviews submitted there are governed by Google’s own privacy terms and policies.</p><h2>Your choices</h2><p>You can ask us to access, correct or delete your personal information by contacting the business directly. Callback requests from this website are limited to five per browser in a rolling 24-hour period to reduce spam.</p></> : <><p>These website terms explain the basis on which we discuss marquee and event equipment hire. They do not replace the written hire agreement provided for your event.</p><h2>Quotes and availability</h2><p>Quotes depend on your date, location, guest numbers, access and chosen equipment. A callback request does not confirm availability or create a booking.</p><h2>Event requirements</h2><p>Site access, ground conditions, utilities, weather, delivery and set-up requirements are confirmed before hire. The final terms, payment schedule, cancellation arrangements and responsibilities are set out in the written hire agreement.</p><h2>Contact</h2><p>For questions about these terms or your hire, contact Silver Lining Marquee &amp; Event Hire Ltd directly.</p></>}</div></main>
}
function App() {
  const [page, setPage] = useState<Page>('home')
  const [menuOpen, setMenuOpen] = useState(false)
  const [chatOpen, setChatOpen] = useState(false)
  const [splash, setSplash] = useState(true)
  const [scrolled, setScrolled] = useState(false)
  useEffect(() => { const timer = window.setTimeout(() => setSplash(false), 2000); return () => window.clearTimeout(timer) }, [])
  useEffect(() => { const updateHeader = () => setScrolled(window.scrollY > 24); updateHeader(); window.addEventListener('scroll', updateHeader, { passive: true }); return () => window.removeEventListener('scroll', updateHeader) }, [])
  useEffect(() => {
    const sections = document.querySelectorAll<HTMLElement>('.scroll-reveal')
    const observer = new IntersectionObserver((entries) => entries.forEach((entry) => { if (entry.isIntersecting) { entry.target.classList.add('is-visible'); observer.unobserve(entry.target) } }), { threshold: .14 })
    sections.forEach((section) => observer.observe(section))
    return () => observer.disconnect()
  }, [page])
  const goHome = () => { setPage('home'); setMenuOpen(false); window.scrollTo({ top: 0, behavior: 'smooth' }) }
  const goTo = (next: Page) => { setPage(next); setMenuOpen(false); window.scrollTo({ top: 0, behavior: 'smooth' }) }
  return <>
    {splash && <div className="splash" aria-hidden="true"><div className="splash-brand"><img src="/silver-lining-logo-cropped.jpg" alt="" /><BrandText /></div></div>}
    <header className={'site-header ' + (page === 'home' && !scrolled ? 'hero-header' : '')}><div className="shell nav"><div className="brand-lockup"><Logo goHome={goHome} /><BrandText /></div><nav className="desktop-nav"><button onClick={goHome}>Home</button><button onClick={() => goTo('sizes')}>Marquee sizes</button><button onClick={() => goTo('gallery')}>Gallery</button><a className="button mini glow-button" href="#callback" onClick={goHome}>Request a callback</a></nav><button className="menu-button" onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? 'Close' : 'Menu'}</button></div>{menuOpen && <nav className="mobile-nav"><button onClick={goHome}>Home</button><button onClick={() => goTo('sizes')}>Marquee sizes</button><button onClick={() => goTo('gallery')}>Gallery</button><a href="#callback" onClick={goHome}>Request a callback</a></nav>}</header>
    {page === 'home' ? <Home goTo={goTo} /> : page === 'sizes' ? <SizesPage goHome={goHome} /> : page === 'questions' ? <QuestionsPage goHome={goHome} goTo={goTo} /> : page === 'gallery' ? <GalleryPage goHome={goHome} /> : <LegalPage type={page} goHome={goHome} />}
    <footer><div className="shell"><Logo goHome={goHome} /><p>Silver Lining Marquee &amp; Event Hire Ltd</p><p>46 Bedgrove, Aylesbury, HP21 7BD</p><div className="legal-links"><button onClick={() => goTo('privacy')}>Privacy policy</button><button onClick={() => goTo('terms')}>Terms and conditions</button></div></div></footer>
    <button className="lumi" onClick={() => setChatOpen(!chatOpen)} aria-expanded={chatOpen}><span>✦</span><b>Ask Lumi</b></button>
    {chatOpen && <LumiGuide close={() => setChatOpen(false)} goHome={goHome} goTo={goTo} />}
  </>
}
export default App

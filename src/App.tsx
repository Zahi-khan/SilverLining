import { useCallback, useEffect, useRef, useState } from 'react'
import type { FormEvent, MouseEvent, TouchEvent } from 'react'
import './App.css'
import './EventCarousel.css'
import './Branding.css'
import './CallbackForm.css'
import './HeroImage.css'
import './Splash.css'
import './SiteRefresh.css'
import './GoogleReview.css'
import './PrivacyCookies.css'
import { siteConfig } from './config/site.config'

type Page = 'home' | 'sizes' | 'questions' | 'gallery' | 'packages' | 'privacy' | 'terms'
type CallbackDetails = { name: string, email: string, phone: string, date: string, guests: string, location: string, vision: string }
const emptyCallbackDetails: CallbackDetails = { name: '', email: '', phone: '', date: '', guests: '', location: '', vision: '' }
type CookieChoice = 'accepted' | 'rejected' | 'essential'
const cookiePreferenceKey = 'silver-lining-cookie-choice-v1'
const callbackCooldownKey = 'silver-lining-callback-accepted-until-v1'
const callbackCooldownMs = 6 * 60 * 60 * 1000
const callbackLimitKey = 'silver-lining-callback-daily-limit-until-v1'
const termsSections = [
  ['Enquiries and quotations', ['Information submitted through our website is treated as an enquiry and does not automatically constitute a confirmed booking.', 'Any quotation provided by Silver Lining Marquee & Event Hire Ltd will set out the services, equipment and pricing applicable to your proposed event.', 'A booking will only be considered confirmed once the quotation has been accepted and any required deposit or payment has been received.', 'Unless otherwise stated in writing, quotations are valid for 7 days and are subject to availability.']],
  ['Event details', ['Customers are responsible for providing accurate information about their event, including the event date, location, guest numbers, access requirements and any other information reasonably required to plan the hire.', 'Changes to event details may affect the availability, equipment required or price of the services.', 'We will make reasonable efforts to accommodate requested changes, but cannot guarantee that changes can be made after a booking has been confirmed.']],
  ['Prices and payment', ['The total price for your booking will be confirmed in your quotation.', 'A deposit of 50% may be required to secure your booking.', 'The remaining balance must be paid on the day services are provided, unless otherwise agreed in writing.', 'We reserve the right to withhold delivery, setup or hire services where required payments have not been received by the agreed deadline.']],
  ['Cancellation by the customer', ['If you need to cancel your booking, please notify us as soon as possible.', 'Cancellation charges and any refund of amounts already paid will depend on how far in advance the cancellation is made and the terms stated in your quotation or booking confirmation.', 'For cancellations within 30 days, 50% of the deposit is refundable. For cancellations within 14 days, the deposit is non-refundable.']],
  ['Cancellation or changes by Silver Lining', ['We reserve the right to cancel or substantially change a booking where circumstances outside our reasonable control make it impossible or unsafe to provide the agreed services.', 'Where we cancel a confirmed booking and you are entitled to a refund, we will refund the applicable amount paid to us in accordance with the booking terms.']],
  ['Weather and outdoor events', ['For outdoor events, customers acknowledge that weather conditions may affect the safe installation or use of marquees and event equipment.', 'Where severe weather or other conditions create a safety risk, Silver Lining Marquee & Event Hire Ltd may need to delay, modify or cancel installation or use of equipment.', 'We will communicate with the customer as soon as reasonably possible if weather conditions are expected to affect the booking.', 'Any specific weather-related cancellation or refund arrangements will be set out in the quotation or booking confirmation.']],
  ['Access and installation', ['Customers are responsible for ensuring that the agreed event location is reasonably accessible for delivery, installation and collection.', 'The customer must inform us in advance of any relevant access restrictions, uneven ground, narrow entrances, parking restrictions, underground services or other site conditions that could affect installation.', 'We may need to modify the planned setup where site conditions make the original arrangement impractical or unsafe.', 'Additional charges may apply where unexpected access or site conditions result in additional labour, equipment or time, where agreed with the customer.']],
  ['Hire equipment and damage', ['All hired equipment remains the property of Silver Lining Marquee & Event Hire Ltd unless otherwise stated.', 'Customers are responsible for taking reasonable care of hired equipment while it is at the event location.', 'Customers may be responsible for reasonable repair or replacement costs resulting from damage, loss or misuse of equipment, except where the damage results from normal use or circumstances outside the customer’s reasonable control.', 'Any applicable damage deposit or specific liability arrangements will be stated in the quotation or booking confirmation.']],
  ['Customer responsibilities', ['Customers must ensure that:', 'Customers must notify us of any relevant restrictions or requirements affecting the event location before the booking.'], ['The event location is suitable for the agreed setup.', 'We are provided with accurate event and site information.', 'Any necessary permissions or access arrangements are obtained.', 'Guests and other persons at the event use hired equipment responsibly.', 'No alterations are made to our equipment without our permission.']],
  ['Our responsibilities', ['We will provide the agreed services and equipment with reasonable care and skill.', 'We will make reasonable efforts to deliver, install and collect equipment at the agreed times.', 'Event timings may occasionally be affected by circumstances outside our reasonable control, including traffic, weather, venue access, safety issues or other unforeseen circumstances.']],
  ['Third-party venues and suppliers', ['Where an event takes place at a third-party venue, the customer remains responsible for complying with the venue’s rules and requirements.', 'Customers are responsible for obtaining any permissions or approvals required by the venue, landowner or relevant authority unless we have expressly agreed in writing to arrange these on their behalf.']],
  ['Liability', ['Nothing in these Terms & Conditions excludes or limits any liability that cannot legally be excluded or limited under UK law.', 'Subject to this, Silver Lining Marquee & Event Hire Ltd will not be responsible for losses caused by circumstances outside our reasonable control.', 'We will not be responsible for indirect or consequential losses where such exclusion is permitted by law.', 'Nothing in these Terms & Conditions affects your statutory rights as a consumer.']],
  ['Events outside our reasonable control', ['We will not be liable for failure or delay in providing services where this results from circumstances outside our reasonable control.', 'This may include severe weather, natural events, fire, flooding, transport disruption, government restrictions, venue closure, utility failure or other circumstances that could not reasonably have been prevented.', 'We will take reasonable steps to minimise the impact and communicate with the customer where possible.']],
  ['Website information', ['We aim to ensure that information on our website is accurate and up to date.', 'Images shown on the website are provided for illustrative purposes. Actual event setups, colours, layouts and equipment may vary depending on availability, venue conditions and the requirements of the individual booking.', 'A website enquiry does not guarantee the availability of a particular date, product or setup.']],
  ['Privacy', ['Personal information submitted through our website is handled in accordance with our Privacy Policy.', 'Our Privacy Policy explains what information we collect, why we collect it and how we use it.']],
  ['Complaints', ['If you have a concern regarding our services, please contact us as soon as possible so that we can investigate the issue and attempt to resolve it.']],
  ['Governing law', ['These Terms & Conditions are governed by the laws of England and Wales.', 'Any disputes will be subject to the jurisdiction of the courts of England and Wales, subject to any mandatory consumer rights that apply.']],
  ['Changes to these Terms & Conditions', ['We may update these Terms & Conditions from time to time.', 'The Terms & Conditions applicable to a confirmed booking will be those provided or agreed with the customer at the time of booking, unless a change is required by law or otherwise agreed between the parties.']],
] as const
const eventImages: Record<string, { src: string, alt: string }> = {
  'Birthday parties': { src: '/events/birthday-event.webp', alt: 'Marquee prepared for a birthday party' },
  Weddings: { src: '/events/wedding-event.webp', alt: 'Wedding celebration inside a marquee' },
  'Family celebrations': { src: '/events/family-celebrations.webp', alt: 'Family celebration tables set inside a decorated marquee' },
  'Community celebrations': { src: '/events/community-event.webp', alt: 'Community celebration event setup' },
  'Corporate events': { src: '/events/corporate-event.webp', alt: 'Corporate event arranged in a marquee' },
}
const serviceCards = [
  ['Marquee Hire', 'Stylish and versatile spaces for any occasion.', '/services/marquee-hire.jpg', '/events/wedding-event.webp'],
  ['Tables and Chair Hire', 'Everything you need for a beautiful setting.', '/services/tables-and-chairs-hire.jpg', '/events/family-celebrations.webp'],
  ['Cocktail Tables', 'Perfect for drinks receptions and social events.', '/services/cocktail-tables.jpg', '/events/birthday-event.webp'],
  ['Lighting and Decor', 'Chandeliers, fairy lights and more to set the scene.', '/services/lighting-and-decor.jpg', '/events/community-event.webp'],
  ['Chafing Dishes on Hire', 'Keep your food perfectly served.', '/services/chafing-dishes-hire.jpg', '/events/corporate-event.webp'],
  ['Maintenance and Cleaning', 'Keeping your own party tents spotless, sturdy and ready for any event.', '/services/maintenance-and-cleaning.png', '/main.webp'],
  ['Furniture Hire', 'Practical, stylish furniture to complete your event setting.', '/services/furniture-hire.jpg', '/events/family-celebrations.webp'],
]
const packageCards = [
  { title: 'The Essentials', tagline: 'Simple. Stylish. Stress-Free.', description: 'Great for small gatherings, family get-togethers, and more.', includes: ['Marquee hire', 'Tables & chairs', 'Standard lighting', 'Standard set up & collection'], image: '/packages/the-essentials.png', fallback: '/events/family-celebrations.webp' },
  { title: 'The Celebration', tagline: 'Perfect for parties & special occasions.', description: 'Ideal for birthdays, anniversaries, and private parties.', includes: ['Marquee hire', 'Tables & chairs', 'Lighting (Standard or Festoon)', 'Heaters', 'Set up & collection', 'Make it your own with customised options'], image: '/packages/the-celebration.jpg', fallback: '/events/birthday-event.webp' },
  { title: 'The Elegance', tagline: 'Ideal for weddings, christenings & anniversaries.', description: 'A beautiful setting for life’s special moments.', includes: ['Marquee hire', 'Tables & chairs with covers', 'Lighting (Standard, Festoon, Fairy Lights or Chandeliers)', 'Heaters', 'Backdrops & lighting', 'Chaffing dishes', 'Set up & collection', 'Styled to your theme and fully customised'], image: '/packages/the-elegance.jpg', fallback: '/events/wedding-event.webp' },
  { title: 'The Premium', tagline: 'The complete experience for truly unforgettable events.', description: 'Perfect for weddings, large celebrations, and corporate events.', includes: ['Marquee hire', 'Cocktail tables', 'Tables & chairs with covers and sashes', 'Lighting (Standard, Festoon, Fairy Lights or Chandeliers)', 'Heaters', 'Backdrops & lighting', 'Chaffing dishes (with fuel)', 'Set up & collection', 'Everything customised to your requirements'], image: '/packages/the-essentials.jpg', fallback: '/events/corporate-event.webp' },
  { title: 'The Bespoke Blueprint (Custom Package)', tagline: 'Crafted around you, down to the last detail.', description: 'Built entirely from scratch after a chat with the team so you can design the setup, layout, and style exactly how you want it.', includes: ['Fully personalised marquee sizing and layout planning', 'Choice of custom seating arrangements, themes, and decor', 'Tailored lighting, heating, and catering equipment setup', 'Dedicated event coordination from start to finish'], image: '/packages/fully-custom.png', fallback: '/main.webp' },
]
const reviewCards = [['We had a great experience with the marquee and event hire service.', 'Wedding client'], ['Great service, fast and efficient and very good communication.', 'Corporate event'], ['They were very professional and understood how to work with the space we had.', 'Private event']]
const galleryItems = [
  ['Birthday', '/gallery/1.webp'],
  ['Car themed birthday', '/gallery/2.webp'],
  ['Communion', '/gallery/3.webp'],
  ['Intimate celebration', '/gallery/5.webp'],
  ['Event entrance styling', '/gallery/6.webp'],
  ['Backyard entertainment', '/gallery/7.webp'],
  ['Community celebration', '/gallery/9.webp'],
  ['Garden event', '/gallery/13.webp'],
]
const statValues = [200, 5, 100, 40]
const pagePaths: Record<Page, string> = { home: '/', sizes: '/sizes', questions: '/questions', gallery: '/gallery', packages: '/packages', privacy: '/privacy', terms: '/terms' }
const pageSeo: Record<Page, { title: string, description: string }> = {
  home: { title: 'Silver Lining | Marquee Hire in Aylesbury', description: 'Marquee and event hire for weddings, parties and celebrations in Aylesbury and Buckinghamshire. Call Silver Lining to plan your event.' },
  sizes: { title: 'Marquee Sizes & Capacity | Silver Lining Aylesbury', description: 'Explore marquee sizes and guest capacities for events in Aylesbury and Buckinghamshire. Get help choosing a setup for your space.' },
  questions: { title: 'Marquee Hire FAQs | Silver Lining Aylesbury', description: 'Answers about marquee sizes, availability, event equipment and delivery from Silver Lining Marquee & Event Hire in Aylesbury.' },
  gallery: { title: 'Marquee & Event Hire Gallery | Silver Lining', description: 'Browse event setups and marquee inspiration from Silver Lining Marquee & Event Hire in Aylesbury, Buckinghamshire.' },
  packages: { title: 'Marquee Hire Packages | Silver Lining Aylesbury', description: 'Compare Essentials, Celebration, Elegance, Premium and bespoke marquee hire packages for your event in Aylesbury.' },
  privacy: { title: 'Privacy Policy | Silver Lining Marquee & Event Hire', description: 'Read how Silver Lining Marquee & Event Hire handles personal information submitted through this website.' },
  terms: { title: 'Terms & Conditions | Silver Lining Marquee & Event Hire', description: 'Read the website, enquiry and event-hire terms for Silver Lining Marquee & Event Hire Ltd.' },
}
const pageForPath = (path: string): Page => (Object.entries(pagePaths).find(([, route]) => route === path.replace(/\/$/, '') || (path === '/' && route === '/'))?.[0] as Page | undefined) ?? 'home'

function Logo({ goHome }: { goHome: () => void }) {
  return <button className="brand" type="button" onClick={goHome} aria-label="Go to Silver Lining home"><img src="/silver-lining-logo-cropped.jpg" alt="Silver Lining Marquee and Events logo" /></button>
}
function BrandText() {
  return <span className="brand-text"><strong>Silver Lining</strong><small>Marquee and Event LTD</small></span>
}
function Back({ goHome }: { goHome: () => void }) { return <button className="back-button" type="button" onClick={goHome}>Back to home</button> }
function PackageCard({ pack, index, isOpen, onToggle, onClose }: { pack: typeof packageCards[number], index: number, isOpen: boolean, onToggle: (index: number) => void, onClose: (index: number) => void }) {
  const imageButton = useRef<HTMLButtonElement>(null)
  const detailsId = `package-details-${index + 1}`
  return <article className={'package-card package-' + (index + 1) + (isOpen ? ' is-open' : '')}>
    <button ref={imageButton} className="package-image ai-labeled" type="button" style={{ backgroundImage: `url("${pack.image}"), url("${pack.fallback}")` }} aria-expanded={isOpen} aria-controls={detailsId} onClick={() => onToggle(index)}>
      <span className="package-front-copy"><span className="package-image-title">{pack.title}</span><span className="package-image-prompt">{isOpen ? 'Click to return' : 'Click to see details'}</span></span>
    </button>
    <div className="package-details" id={detailsId} aria-hidden={!isOpen} inert={!isOpen}><div className="package-details-content"><p className="package-tagline">{pack.tagline}</p><p>{pack.description}</p><h4>Includes</h4><ul>{pack.includes.map((item) => <li key={item}>{item}</li>)}</ul><button className="package-return" type="button" onClick={() => { onClose(index); imageButton.current?.focus() }}>Click to return</button></div></div>
  </article>
}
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
  return <div className={'mobile-carousel ' + type + '-carousel'} aria-live="polite" onTouchStart={startSwipe} onTouchEnd={endSwipe}>{cards.map(([title, copy], index) => <article className={'rolling-card ' + (type === 'event' ? 'ai-labeled ' : '') + (index === current ? 'active' : '')} key={title}>{type === 'event' && (eventImages[title] ? <img className="event-photo" src={eventImages[title].src} alt={eventImages[title].alt} /> : <div className="event-photo-placeholder" role="img" aria-label={'Photo space for ' + title}><span>Approved event photograph coming soon</span></div>)}{type === 'review' && <span className="quote-mark">“</span>}<h3>{title}</h3><p>{type === 'review' ? '— ' + copy : copy}</p></article>)}<div className="carousel-controls"><button type="button" onClick={() => move(-1)} aria-label="Previous slide">Previous</button><div className="carousel-dots" aria-hidden="true">{cards.map((card, index) => <i className={index === current ? 'active' : ''} key={card[0]} />)}</div><button type="button" onClick={() => move(1)} aria-label="Next slide">Next</button></div></div>
}
function LocationCard() {
  return <aside className="location-card"><h3>Find Silver Lining</h3><p>46 Bedgrove, Aylesbury, HP21 7BD, United Kingdom</p><p className="location-detail"><span aria-hidden="true">☎</span><span><strong>Phone:</strong><br /><a href="tel:+447448730543">+44 7448 730543</a></span></p><p className="location-detail"><span aria-hidden="true">◷</span><span><strong>Working hours:</strong><br />09:00–21:00 daily<br />Sundays by appointment</span></p><a className="quiet-link location-map-link" href="https://www.google.com/maps/search/?api=1&query=46+Bedgrove%2C+Aylesbury%2C+HP21+7BD" target="_blank" rel="noreferrer"><span aria-hidden="true">⌖</span>Open in Maps</a></aside>
}
function CallbackForm({ goTo }: { goTo: (page: Page) => void }) {
  const [details, setDetails] = useState<CallbackDetails | null>(null)
  const [draft, setDraft] = useState<CallbackDetails>(emptyCallbackDetails)
  const [message, setMessage] = useState('')
  const [closedMessage, setClosedMessage] = useState(() => {
    if (typeof window === 'undefined') return ''
    const acceptedUntil = Number(window.localStorage.getItem(callbackCooldownKey) ?? 0)
    if (acceptedUntil > Date.now()) return 'Your callback request has been accepted. The team will get in touch with you soon.'
    window.localStorage.removeItem(callbackCooldownKey)
    const limitUntil = Number(window.localStorage.getItem(callbackLimitKey) ?? 0)
    if (limitUntil > Date.now()) return 'Sorry, we are unable to generate your request at the moment. Kindly call the team directly during working hours. Thank you for understanding.'
    window.localStorage.removeItem(callbackLimitKey)
    return ''
  })
  const [sending, setSending] = useState(false)
  function reviewRequest(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const submittedDetails = { name: String(form.get('name') ?? ''), email: String(form.get('email') ?? ''), phone: String(form.get('phone') ?? ''), date: String(form.get('date') ?? ''), guests: String(form.get('guests') ?? ''), location: String(form.get('location') ?? ''), vision: String(form.get('vision') ?? '') }
    setDraft(submittedDetails)
    setDetails(submittedDetails)
    setMessage('')
    window.requestAnimationFrame(() => document.getElementById('callback')?.scrollIntoView({ block: 'start' }))
  }
  async function confirmRequest() {
    if (!details) return
    setSending(true)
    try {
      const response = await fetch('/api/lead', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(details) })
      if (!response.ok) {
        if (response.status === 429) {
          const nextUtcDay = new Date()
          nextUtcDay.setUTCHours(24, 0, 0, 0)
          window.localStorage.setItem(callbackLimitKey, String(nextUtcDay.getTime()))
          setClosedMessage('Sorry, we are unable to generate your request at the moment. Kindly call the team directly during working hours. Thank you for understanding.')
          setMessage('')
        } else if (response.status === 400) {
          setMessage('Please check your name, phone number, event date, guest count and venue, then try again.')
        } else {
          setClosedMessage('Sorry, we are unable to generate your request at the moment. Kindly call the team directly during working hours. Thank you for understanding.')
          setMessage('')
        }
        return
      }
      const result = await response.json() as { confirmationEmailSent?: boolean }
      setDetails(null)
      setDraft(emptyCallbackDetails)
      window.localStorage.setItem(callbackCooldownKey, String(Date.now() + callbackCooldownMs))
      setClosedMessage(result.confirmationEmailSent === false
        ? 'Your callback request has been accepted. The team will get in touch with you soon, but we could not send the email copy.'
        : 'Your callback request has been accepted. The team will get in touch with you soon.')
      setMessage('')
    } catch {
      setClosedMessage('Sorry, we are unable to generate your request at the moment. Kindly call the team directly during working hours. Thank you for understanding.')
      setMessage('')
    } finally { setSending(false) }
  }
  if (closedMessage) return <section id="callback" className="section callback-contact"><div className="shell"><div className="section-title"><p className="eyebrow">Request a callback</p><div className="callback-result-box" role="status"><p>{closedMessage}</p>{closedMessage.startsWith('Sorry') && <p><a href="tel:+447448730543">Call +44 7448 730543</a></p>}</div></div></div></section>
  if (details) return <section id="callback" className="section callback-contact"><div className="shell"><div className="section-title"><p className="eyebrow">Confirm callback request</p><h2>Please check your details</h2><p>Confirm only when the information below is correct.</p></div><div className="callback-contact-grid"><div className="callback-summary"><dl><div><dt>Name</dt><dd>{details.name}</dd></div><div><dt>Email</dt><dd>{details.email || 'Not provided'}</dd></div><div><dt>Phone</dt><dd>{details.phone}</dd></div><div><dt>Event date</dt><dd>{details.date}</dd></div><div><dt>Guests</dt><dd>{details.guests}</dd></div><div><dt>Location</dt><dd>{details.location}</dd></div>{details.vision && <div className="wide"><dt>Your event vision</dt><dd>{details.vision}</dd></div>}</dl><div className="summary-actions"><button className="button glow-button" type="button" onClick={confirmRequest} disabled={sending}>{sending ? 'Registering…' : 'Confirm callback request'}</button><button className="quiet-link dark" type="button" onClick={() => setDetails(null)}>Go back and edit</button></div><p role="status">{message}</p></div><LocationCard /></div></div></section>
  return <section id="callback" className="section callback-contact"><div className="shell"><div className="section-title"><p className="eyebrow">Request a callback</p><h2>Tell us about your event</h2><p>Venue, the look you’re dreaming of, and the details that will make it feel like yours.</p></div><div className="callback-contact-grid"><div><form className="callback-form" onSubmit={reviewRequest}><label>Name<input name="name" required minLength={2} defaultValue={draft.name} /></label><label>Email address <span>Optional — leave blank if you don’t need an email copy.</span><input name="email" type="email" defaultValue={draft.email} /></label><label>Phone number<input name="phone" type="tel" required defaultValue={draft.phone} /></label><label>Event date<input name="date" type="date" required defaultValue={draft.date} /></label><label>Venue or location<input name="location" required minLength={2} defaultValue={draft.location} /></label><label className="wide">How many guests?<input name="guests" type="number" min="1" required defaultValue={draft.guests} /></label><label className="wide">Tell us about your event <span>Optional — share anything important to your plans.</span><textarea name="vision" rows={4} maxLength={1000} defaultValue={draft.vision} /></label><label className="wide consent"><input type="checkbox" required />I agree to be contacted about this enquiry.</label><p className="wide form-privacy-note">Read our <button type="button" onClick={() => goTo('privacy')}>privacy policy</button>.</p><button className="button glow-button wide">Review callback request</button></form><p className="callback-message" role="status">{message}</p></div><LocationCard /></div></div></section>
}
function LumiGuide({ close, goHome, goTo }: { close: () => void, goHome: () => void, goTo: (page: Page) => void }) {
  return <aside className="lumi-panel lumi-guide" aria-label="Lumi assistant"><button onClick={close} aria-label="Close Lumi">×</button><p><strong>Lumi</strong><br />I’ll point you to the right place.</p><button onClick={() => { close(); goTo('questions') }}>Browse common questions</button><button onClick={() => { close(); goTo('sizes') }}>Explore marquee sizes</button><button onClick={() => { close(); goTo('gallery') }}>View recent events</button><button onClick={() => { close(); goHome(); window.setTimeout(() => document.getElementById('callback')?.scrollIntoView({ behavior: 'smooth' }), 0) }}>Request a callback</button></aside>
}
function Home({ goTo, intro }: { goTo: (page: Page) => void, intro: boolean }) {
  return <main className={'home-page ' + (intro ? 'home-intro' : '')}><section className="hero hero-wedding ai-labeled"><div className="shell hero-grid"><div><p className="eyebrow">Aylesbury marquee & event hire</p><h1>Room for every reason to gather.</h1><p className="lead">Marquees, furniture, flooring and event equipment for celebrations across Aylesbury and up to 40 miles beyond.</p><div className="actions"><a className="button glow-button" href="#callback">Request a callback</a><button className="quiet-link" onClick={() => goTo('packages')}>Explore packages</button></div></div></div></section>
    <section className="section shell services-section scroll-reveal"><div className="section-title"><p className="eyebrow">What we offer</p><h2>Beautifully practical support for your event</h2><p>From the marquee itself to the last finishing detail, choose the help that makes your plans feel easy.</p></div><div className="services-grid">{serviceCards.map(([title, copy, image, fallback], index) => <article className={'service-bubble ai-labeled bubble-' + (index + 1)} key={title}><img src={image} onError={(event) => { event.currentTarget.src = fallback }} alt="" /><div><h3>{title}</h3><p>{copy}</p></div></article>)}</div></section>
    <section className="section packages-teaser scroll-reveal"><div className="shell packages-teaser-inner"><div><p className="eyebrow">Packages offered</p><h2>Choose the package that fits your plans</h2><p>Explore flexible starting points for every type of gathering, from essentials to fully tailored celebrations.</p><button className="button glow-button" onClick={() => goTo('packages')}>Explore packages</button></div><div className="packages-teaser-images ai-labeled"><img src="/packages/the-elegance.jpg" alt="Elegant marquee package setting" /><img src="/packages/the-premium.jpg" alt="Premium package celebration setting" /></div></div></section>
    <section className="section gallery-teaser scroll-reveal"><div className="shell gallery-teaser-inner"><div><p className="eyebrow">Recently conducted events</p><h2>See celebrations taking shape</h2><p>Take a look through a selection of marquee settings, family occasions and thoughtful finishing details.</p><button className="button glow-button" onClick={() => goTo('gallery')}>Visit the gallery</button></div><div className="gallery-teaser-images"><img src="/events/family-celebrations.webp" alt="Family celebration inside a marquee" /><img src="/events/wedding-event.webp" alt="Wedding marquee setting" /></div></div></section>
    <section className="section cream-panel scroll-reveal"><div className="shell why-grid"><div className="section-title"><p className="eyebrow">Why choose us</p><h2>Careful planning. Friendly, practical service with a professional and welcoming touch.</h2><p>We provide premium marquee hire tailored to your guest count and available space, with delivery, set-up and takedown included in the plan.</p></div><Stats /></div></section>
    <section className="section shell review-section scroll-reveal"><div className="section-title"><p className="eyebrow">Kind words from our clients</p><h2>Five-star feedback, shared with thanks</h2><p className="rating-line"><span>★★★★★</span> 5.0 customer rating</p></div><CardCarousel cards={reviewCards} type="review" /></section>
    <section className="section cream-panel review-cta-section scroll-reveal"><div className="shell google-review-cta"><div><p className="eyebrow">Share your experience</p><h2>Leave a review on Google</h2><p>Your feedback helps future customers feel confident in their plans with Silver Lining.</p></div><a className="button glow-button" href="https://g.page/r/CdW-yaN7Pg4jEAE/review" target="_blank" rel="noreferrer">Review us on Google</a></div></section>
    <CallbackForm goTo={goTo} /></main>
}
function SizesPage({ goHome }: { goHome: () => void }) {
  const options = [['Small gathering', 'An intimate setup for close family and friends.', 'We’ll discuss guest numbers, furniture and space.'], ['Celebration space', 'For weddings, birthdays and larger garden occasions.', 'We’ll plan seating, flooring and the flow of your event.'], ['Large event', 'For corporate or community occasions with more room to plan.', 'We’ll discuss access, equipment and your complete event layout.']]
  return <main className="detail-page"><div className="shell"><Back goHome={goHome} /><div className="page-intro"><p className="eyebrow">Marquee sizes</p><h1>Find a marquee that feels right for your guests.</h1><p>Every marquee plan is tailored to your venue, guest count and occasion. This page gives you a comfortable starting point; the team confirms every layout with you.</p></div><div className="size-stack">{options.map(([title, copy, detail]) => <article key={title}><h2>{title}</h2><p>{copy}</p><span>{detail}</span></article>)}</div><a className="button glow-button" href="#callback" onClick={goHome}>Request a callback</a></div></main>
}
function GalleryGrid() {
  const [current, setCurrent] = useState(0)
  const [trackIndex, setTrackIndex] = useState(1)
  const [trackAnimating, setTrackAnimating] = useState(false)
  const [mobile, setMobile] = useState(false)
  const [expandedImage, setExpandedImage] = useState<number | null>(null)
  const touchStart = useRef<{ x: number, y: number } | null>(null)
  const ignoreClick = useRef(false)
  useEffect(() => { const update = () => setMobile(window.matchMedia('(max-width: 800px)').matches); update(); window.addEventListener('resize', update); return () => window.removeEventListener('resize', update) }, [])
  const move = useCallback((nextDirection: number) => {
    setTrackAnimating(true)
    setTrackIndex((value) => value + nextDirection)
    setCurrent((value) => (value + nextDirection + galleryItems.length) % galleryItems.length)
  }, [])
  useEffect(() => {
    if (!mobile || expandedImage !== null || current === galleryItems.length - 1) return
    const timer = window.setInterval(() => move(1), 5000)
    return () => window.clearInterval(timer)
  }, [mobile, expandedImage, current, move])
  const moveExpandedImage = (direction: number) => setExpandedImage((value) => {
    if (value === null) return value
    const next = (value + direction + galleryItems.length) % galleryItems.length
    setCurrent(next)
    setTrackAnimating(false)
    setTrackIndex(next + 1)
    return next
  })
  const beginSwipe = (event: TouchEvent<HTMLDivElement>) => { const touch = event.changedTouches[0]; touchStart.current = touch ? { x: touch.clientX, y: touch.clientY } : null }
  const finishSwipe = (event: TouchEvent<HTMLDivElement>) => {
    const start = touchStart.current
    const touch = event.changedTouches[0]
    touchStart.current = null
    if (!start || !touch) return
    const horizontal = touch.clientX - start.x
    if (Math.abs(horizontal) >= 45) { ignoreClick.current = true; move(horizontal < 0 ? 1 : -1) }
  }
  const clickImage = (event: MouseEvent<HTMLButtonElement>, imageIndex: number) => {
    if (ignoreClick.current) { ignoreClick.current = false; return }
    if (!mobile) { setExpandedImage(imageIndex); return }
    const bounds = event.currentTarget.getBoundingClientRect()
    const position = (event.clientX - bounds.left) / bounds.width
    if (position < .28) { move(-1); return }
    if (position > .72) { move(1); return }
    setExpandedImage(imageIndex)
  }
  const carouselItems = mobile ? [galleryItems[galleryItems.length - 1], ...galleryItems, galleryItems[0]] : galleryItems
  const finishSlide = () => {
    if (!mobile) return
    if (trackIndex === 0 || trackIndex === galleryItems.length + 1) {
      setTrackAnimating(false)
      setTrackIndex(trackIndex === 0 ? galleryItems.length : 1)
      window.requestAnimationFrame(() => window.requestAnimationFrame(() => setTrackAnimating(true)))
      return
    }
    setTrackAnimating(false)
  }
  return <div className="gallery-carousel" onTouchStart={beginSwipe} onTouchEnd={finishSwipe} aria-live="polite"><div className="gallery-grid" style={mobile ? { transform: `translateX(-${trackIndex * 100}%)`, transition: trackAnimating ? 'transform 420ms cubic-bezier(.22,.8,.32,1)' : 'none' } : undefined} onTransitionEnd={finishSlide}>{carouselItems.map(([title, src], index) => { const imageIndex = mobile ? (index - 1 + galleryItems.length) % galleryItems.length : index; return <figure className={'gallery-item gallery-item-' + (imageIndex + 1)} key={mobile ? src + '-' + index : src}><button className="gallery-image-button" type="button" onClick={(event) => clickImage(event, imageIndex)} aria-label={'Open, or navigate from, image: ' + title}><img src={src} alt={title} /></button><figcaption><strong>{title}</strong></figcaption></figure> })}</div><div className="gallery-mobile-controls"><button type="button" onClick={() => move(-1)} aria-label="Previous gallery image">Previous</button><span>{current + 1} / {galleryItems.length}</span><button type="button" onClick={() => move(1)} aria-label="Next gallery image">Next</button></div>{expandedImage !== null && <div className="gallery-lightbox" role="dialog" aria-modal="true" aria-label="Full-size event image" onClick={() => setExpandedImage(null)}><div className="gallery-lightbox-content" onClick={(event) => event.stopPropagation()}><button className="gallery-lightbox-close" type="button" onClick={() => setExpandedImage(null)} aria-label="Close full-size image">×</button><img src={galleryItems[expandedImage][1]} alt={galleryItems[expandedImage][0]} /><div className="gallery-lightbox-controls"><button type="button" onClick={() => moveExpandedImage(-1)}>Previous</button><button type="button" onClick={() => moveExpandedImage(1)}>Next</button></div></div></div>}</div>
}
function GalleryPage({ goHome }: { goHome: () => void }) {
  return <main className="detail-page gallery-page"><div className="shell"><Back goHome={goHome} /><div className="page-intro"><p className="eyebrow">Recently conducted events</p><h1>Celebrations, carefully brought together.</h1><p>A small glimpse of the types of event spaces and occasions Silver Lining helps create.</p></div><GalleryGrid /></div></main>
}
function PackagesPage({ goHome }: { goHome: () => void }) {
  const [openPackage, setOpenPackage] = useState<number | null>(null)
  const togglePackage = (index: number) => setOpenPackage((current) => current === index ? null : index)
  const closePackage = (index: number) => setOpenPackage((current) => current === index ? null : current)
  return <main className="detail-page packages-page"><div className="shell"><Back goHome={goHome} /><div className="page-intro"><p className="eyebrow">Packages offered</p><h1>Celebration packages, ready to make your own.</h1><p>Choose a starting point below, then tailor the details around your event.</p></div><div className="packages-grid">{packageCards.map((pack, index) => <PackageCard pack={pack} index={index} key={pack.title} isOpen={openPackage === index} onToggle={togglePackage} onClose={closePackage} />)}</div></div></main>
}
function QuestionsPage({ goHome, goTo }: { goHome: () => void, goTo: (page: Page) => void }) {
  const questions = [['How do I choose a marquee size?', 'Guest numbers, the type of event and your available space all help determine the right setup.'], ['Can I check a date?', 'Yes. Send a callback request with your preferred date. The team confirms availability after discussing your event.'], ['What can I hire besides a marquee?', 'We also provide tables and chairs, carpeting and flooring, chafing dishes, delivery, set-up and takedown.'], ['How far do you travel?', 'We cover Aylesbury and surrounding areas, up to 40 miles away.']]
  return <main className="detail-page"><div className="shell"><Back goHome={goHome} /><div className="page-intro"><p className="eyebrow">Ask a question</p><h1>Helpful answers before you get in touch.</h1><p>Lumi can point you to the right information, or you can request a callback for a question about your event.</p></div><div className="faq-cards">{questions.map(([question, answer]) => <details key={question}><summary>{question}</summary><p>{answer}</p></details>)}</div><div className="page-actions"><button className="button glow-button" onClick={() => { goHome(); window.setTimeout(() => document.getElementById('callback')?.scrollIntoView({ behavior: 'smooth' }), 0) }}>Request a callback</button><button className="quiet-link dark" onClick={() => goTo('sizes')}>See marquee sizes</button></div></div></main>
}
function TermsContent() {
  return <><p>These Terms &amp; Conditions apply to the use of our website and to enquiries, quotations and event-hire services provided by Silver Lining Marquee &amp; Event Hire Ltd.</p><p>By requesting our services or accepting a quotation, you agree to these Terms &amp; Conditions.</p>{termsSections.map(([title, paragraphs, items], index) => <section key={title}><h2>{index + 1}. {title}</h2>{paragraphs.slice(0, items ? -1 : undefined).map((paragraph) => <p key={paragraph}>{paragraph}</p>)}{items && <><ul>{items.map((item) => <li key={item}>{item}</li>)}</ul><p>{paragraphs[paragraphs.length - 1]}</p></>}</section>)}<p><strong>Last updated:</strong> 28 September 2026</p><p>Silver Lining Marquee &amp; Event Hire Ltd</p></>
}
function LegalPage({ type, goHome }: { type: 'privacy' | 'terms', goHome: () => void }) {
  const privacy = type === 'privacy'
  return <main className="detail-page"><div className="shell legal-page"><Back goHome={goHome} /><p className="eyebrow">{privacy ? 'Privacy policy' : 'Terms and conditions'}</p><h1>{privacy ? 'How we handle your information' : 'Terms for marquee and event hire'}</h1>{privacy ? <><p>Silver Lining Marquee &amp; Event Hire Ltd respects your privacy and is committed to protecting your personal information.</p><p>When you submit an enquiry, callback request or review through our website, we collect the information you provide so that we can respond to you, arrange an appointment and provide our services.</p><h2>What we collect</h2><p>Depending on the form you use, this may include:</p><ul><li>Your name</li><li>Phone number</li><li>Email address</li><li>Event date</li><li>Event type</li><li>Approximate number of guests</li><li>Information you provide about your event or requirements</li><li>Any review or feedback you choose to submit</li></ul><p>We only collect information that is reasonably necessary for these purposes.</p><h2>How we use your information</h2><p>We use your information to:</p><ul><li>Respond to your enquiry or callback request</li><li>Contact you regarding an appointment</li><li>Discuss your event requirements</li><li>Provide information and quotations for our services</li><li>Arrange and manage services you request</li><li>Manage customer reviews and feedback</li></ul><p>We do not use your information for unrelated marketing purposes without the appropriate permission or lawful basis.</p><h2>Use of AI</h2><p>We use AI-assisted tools during website development and may use AI-generated or AI-assisted illustrative pictures on this site. Pictures marked “AI” are illustrative and may not show actual Silver Lining equipment, venues or events. The current website does not send enquiry details to an AI service, use AI to make decisions about visitors, or use AI to assess callback requests. Callback enquiries are handled by the website and email delivery provider.</p><h2>AI risk assessment</h2><p>We considered the risk that AI-created pictures could be inaccurate or be mistaken for real event photography, and the risk that AI tools could produce biased or inappropriate content. We identify AI imagery with a light “AI” watermark, use it only as illustrative material, and review public-facing content before publication. We do not intentionally provide customer enquiry information or identifiable customer photographs to AI tools. If these uses change, we will review the risks and update this notice.</p><p>This is a summary of the safeguards used for this website; it is not a claim that a formal data protection impact assessment has been completed.</p><h2>How we contact you</h2><p>Where you request a callback or appointment, we may use the contact details you provide to contact you by telephone or email.</p><p>Your information is used for the purpose of responding to your enquiry and managing your appointment or potential booking.</p><h2>Our lawful basis</h2><p>We process your personal information where this is necessary to respond to your request, take steps at your request before entering into a contract, provide services you have requested, comply with legal obligations, or where we have a legitimate interest in operating our business and responding to customer enquiries.</p><p>Where we rely on legitimate interests, we consider your privacy rights and ensure that our use of your information is proportionate.</p><h2>Who we share your information with</h2><p>We do not sell your personal information.</p><p>Your information is primarily used by Silver Lining Marquee &amp; Event Hire Ltd to respond to your enquiry and provide our services.</p><p>Callback request details are emailed to Silver Lining using Resend, our transactional email provider, and may be handled by the hosting service that operates this website. These providers process information to deliver and operate the requested service.</p><h2>How long we keep your information</h2><p>We keep your personal information only for as long as reasonably necessary for the purpose for which it was collected, including managing enquiries, appointments, bookings and appropriate business records.</p><p>When information is no longer required, we will securely delete it or anonymise it where appropriate.</p><h2>Your rights</h2><p>Under UK data protection law, you may have the right to:</p><ul><li>Request access to the personal information we hold about you</li><li>Ask us to correct inaccurate information</li><li>Ask us to delete your personal information where applicable</li><li>Ask us to restrict how we process your information in certain circumstances</li><li>Object to certain types of processing</li><li>Withdraw consent where we rely on your consent</li></ul><p>Some rights apply only in particular circumstances or depending on the legal basis for processing your information.</p><p>To exercise your rights, please contact us using the details below.</p><h2>Cookies and browser storage</h2><p>This site stores your cookie choice in your browser using local storage so the choice can be remembered. This storage is used only for the consent preference and site operation. Optional analytics and advertising cookies are not currently active, so all three choices currently keep the site to essential storage. You can change your choice at any time using “Cookie settings” in the footer. “Accept cookies”, “Reject cookies” and “Accept essential cookies” are recorded separately; essential storage remains necessary for the site and for remembering your selection.</p><h2>Spam prevention</h2><p>The callback endpoint validates submitted fields and limits request size. The site does not currently store a browser identifier for rate limiting.</p><h2>Keeping your information secure</h2><p>We take reasonable measures to protect your personal information against unauthorised access, loss, misuse or disclosure.</p><p>However, no method of transmitting or storing information online can be guaranteed to be completely secure.</p><h2>Contact us</h2><p>If you have questions about this privacy policy, how we use your information, or wish to exercise your data protection rights, please contact:</p><p>Silver Lining Marquee &amp; Event Hire Ltd<br />46 Bedgrove, Aylesbury, HP21 7BD<br /><a href={`mailto:${siteConfig.contactEmail}`}>{siteConfig.contactEmail}</a><br /><a href="tel:+447448730543">+44 7448 730543</a></p><h2>Complaints</h2><p>If you have concerns about how we handle your personal information, please contact us first so that we can try to resolve the issue.</p><p>You also have the right to complain to the Information Commissioner’s Office (ICO), the UK’s independent supervisory authority for data protection.</p><h2>Changes to this policy</h2><p>We may update this privacy policy from time to time. The latest version will be published on this page.</p><p><strong>Last updated:</strong> 29 September 2026</p></> : <TermsContent />}</div></main>
}
function CookieConsent({ open, choose }: { open: boolean, choose: (choice: CookieChoice) => void }) {
  if (!open) return null
  return <aside className="cookie-consent" role="dialog" aria-modal="false" aria-labelledby="cookie-title">
    <div><h2 id="cookie-title">Cookie choices</h2><p>Essential browser storage keeps the site working and remembers your choice. Optional analytics and advertising cookies are not currently active.</p></div>
    <div className="cookie-consent-actions"><button type="button" onClick={() => choose('accepted')}>Accept cookies</button><button type="button" onClick={() => choose('rejected')}>Reject cookies</button><button type="button" onClick={() => choose('essential')}>Accept essential cookies</button></div>
  </aside>
}
function App() {
  const [page, setPage] = useState<Page>(() => pageForPath(window.location.pathname))
  const [menuOpen, setMenuOpen] = useState(false)
  const [chatOpen, setChatOpen] = useState(false)
  const [splash, setSplash] = useState(true)
  const [scrolled, setScrolled] = useState(false)
  const [cookiePromptOpen, setCookiePromptOpen] = useState(false)
  useEffect(() => {
    try {
      const savedChoice = window.localStorage.getItem(cookiePreferenceKey)
      if (savedChoice !== 'accepted' && savedChoice !== 'rejected' && savedChoice !== 'essential') setCookiePromptOpen(true)
    } catch { setCookiePromptOpen(true) }
  }, [])
  const chooseCookies = (choice: CookieChoice) => {
    try { window.localStorage.setItem(cookiePreferenceKey, choice) } catch { /* Keep the choice for this visit if storage is unavailable. */ }
    setCookiePromptOpen(false)
  }
  useEffect(() => { const timer = window.setTimeout(() => setSplash(false), 2650); return () => window.clearTimeout(timer) }, [])
  useEffect(() => { const updateHeader = () => setScrolled(window.scrollY > 24); updateHeader(); window.addEventListener('scroll', updateHeader, { passive: true }); return () => window.removeEventListener('scroll', updateHeader) }, [])
  useEffect(() => {
    const sections = document.querySelectorAll<HTMLElement>('.scroll-reveal')
    const observer = new IntersectionObserver((entries) => entries.forEach((entry) => { if (entry.isIntersecting) { entry.target.classList.add('is-visible'); observer.unobserve(entry.target) } }), { threshold: .14 })
    sections.forEach((section) => observer.observe(section))
    return () => observer.disconnect()
  }, [page])
  useEffect(() => {
    const onPopState = () => setPage(pageForPath(window.location.pathname))
    window.addEventListener('popstate', onPopState)
    return () => window.removeEventListener('popstate', onPopState)
  }, [])
  useEffect(() => {
    const seo = pageSeo[page]
    const canonical = `${siteConfig.siteUrl}${pagePaths[page]}`
    document.title = seo.title
    document.querySelector('meta[name="description"]')?.setAttribute('content', seo.description)
    document.querySelector('link[rel="canonical"]')?.setAttribute('href', canonical)
    document.querySelector('meta[property="og:title"]')?.setAttribute('content', seo.title)
    document.querySelector('meta[property="og:description"]')?.setAttribute('content', seo.description)
    document.querySelector('meta[property="og:url"]')?.setAttribute('content', canonical)
    document.querySelector('meta[name="twitter:title"]')?.setAttribute('content', seo.title)
    document.querySelector('meta[name="twitter:description"]')?.setAttribute('content', seo.description)
  }, [page])
  const goHome = () => { if (window.location.pathname !== '/') window.history.pushState({}, '', '/'); setPage('home'); setMenuOpen(false); window.scrollTo({ top: 0, behavior: 'smooth' }) }
  const goTo = (next: Page) => { if (window.location.pathname !== pagePaths[next]) window.history.pushState({}, '', pagePaths[next]); setPage(next); setMenuOpen(false); window.scrollTo({ top: 0, behavior: 'smooth' }) }
  return <>
    {splash && <div className="splash" aria-hidden="true"><div className="splash-brand"><img src="/silver-lining-logo-cropped.jpg" alt="" /><BrandText /></div></div>}
    <header className={'site-header ' + (page === 'home' && !scrolled ? 'hero-header' : '')}><div className="shell nav"><div className="brand-lockup"><Logo goHome={goHome} /><BrandText /></div><nav className="desktop-nav"><a href="/" onClick={(event) => { event.preventDefault(); goHome() }}>Home</a><a href="/packages" onClick={(event) => { event.preventDefault(); goTo('packages') }}>Packages</a><a href="/gallery" onClick={(event) => { event.preventDefault(); goTo('gallery') }}>Gallery</a><a className="button mini glow-button" href="#callback" onClick={goHome}>Request a callback</a></nav><button className="menu-button" onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? 'Close' : 'Menu'}</button></div>{menuOpen && <nav className="mobile-nav"><a href="/" onClick={(event) => { event.preventDefault(); goHome() }}>Home</a><a href="/packages" onClick={(event) => { event.preventDefault(); goTo('packages') }}>Packages</a><a href="/gallery" onClick={(event) => { event.preventDefault(); goTo('gallery') }}>Gallery</a><a href="#callback" onClick={goHome}>Request a callback</a></nav>}</header>
    {page === 'home' ? <Home goTo={goTo} intro={splash} /> : page === 'sizes' ? <SizesPage goHome={goHome} /> : page === 'questions' ? <QuestionsPage goHome={goHome} goTo={goTo} /> : page === 'gallery' ? <GalleryPage goHome={goHome} /> : page === 'packages' ? <PackagesPage goHome={goHome} /> : <LegalPage type={page} goHome={goHome} />}
    <footer><div className="shell footer-content"><div><Logo goHome={goHome} /><p>Silver Lining Marquee &amp; Event Hire Ltd</p><p>46 Bedgrove, Aylesbury, HP21 7BD</p><p><a href="tel:+447448730543">+44 7448 730543</a></p><div className="legal-links"><a href="/privacy" onClick={(event) => { event.preventDefault(); goTo('privacy') }}>Privacy policy</a><a href="/terms" onClick={(event) => { event.preventDefault(); goTo('terms') }}>Terms and conditions</a><button onClick={() => setCookiePromptOpen(true)}>Cookie settings</button></div></div><div className="footer-socials"><p>Our socials</p><a href="https://www.facebook.com/p/Silver-Lining-Marquee-Event-Hire-61583988587979/" target="_blank" rel="noreferrer" aria-label="Visit Silver Lining on Facebook"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13.8 21v-8h2.7l.4-3h-3.1V8.1c0-.9.3-1.5 1.6-1.5H17V3.9c-.3 0-1.2-.1-2.3-.1-2.3 0-3.8 1.4-3.8 4V10H8.3v3h2.6v8h2.9Z" /></svg><span>Facebook</span></a></div></div></footer>
    <CookieConsent open={cookiePromptOpen && !splash} choose={chooseCookies} />
    <div className="lumi-wrap"><div className="lumi-hint" aria-hidden="true"><span>Hey! Click here to check out answers to common questions and explore the site.</span></div><button className="lumi" onClick={() => setChatOpen(!chatOpen)} aria-expanded={chatOpen}><span>✦</span><b>Ask Lumi</b></button></div>
    {chatOpen && <LumiGuide close={() => setChatOpen(false)} goHome={goHome} goTo={goTo} />}
  </>
}
export default App

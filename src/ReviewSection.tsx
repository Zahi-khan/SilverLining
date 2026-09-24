import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import './ReviewSection.css'

const reviews = [
  { quote: 'We had a great experience with the marquee and event hire service.', source: 'Wedding client' },
  { quote: 'Great service, fast and efficient and very good communication.', source: 'Corporate event' },
  { quote: 'They were very professional and understood how to work with the space we had.', source: 'Private event' },
]

export default function ReviewSection() {
  const [current, setCurrent] = useState(0)
  const [status, setStatus] = useState('')
  useEffect(() => {
    const timer = window.setInterval(() => setCurrent((value) => (value + 1) % reviews.length), 3000)
    return () => window.clearInterval(timer)
  }, [])
  async function submitReview(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    setStatus('Sending your review…')
    try {
      const response = await fetch('/api/review', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(Object.fromEntries(new FormData(form))) })
      if (!response.ok) throw new Error('Unable to send')
      form.reset()
      setStatus('Thank you — your review has been sent to the team.')
    } catch { setStatus('We could not send your review right now. Please try again later.') }
  }
  return <section id="reviews" className="review-section reveal"><div className="shell review-layout"><div className="section-heading"><p className="kicker">Kind words from our clients</p><h2>Five-star feedback, shared with thanks</h2><p>Feedback from customers who have hired Silver Lining for their events.</p><div className="rating" aria-label="5 out of 5 stars"><span>★★★★★</span><strong>5.0</strong><small>customer rating</small></div></div><div className="review-placard" aria-live="polite"><span className="quote-mark">“</span><blockquote>{reviews[current].quote}</blockquote><p>— {reviews[current].source}</p><div className="review-dots" aria-hidden="true">{reviews.map((_, index) => <i className={index === current ? 'active' : ''} key={index} />)}</div></div></div><div className="shell review-form-wrap"><div><h3>Leave a review</h3><p>Tell us about your experience. Your review is sent directly to the Silver Lining team.</p></div><form className="review-form" onSubmit={submitReview}><label>Your name<input name="name" autoComplete="name" minLength={2} maxLength={80} required /></label><label>Event type<input name="eventType" maxLength={80} required /></label><label className="review-field">Your review<textarea name="review" minLength={10} maxLength={1000} rows={4} required /></label><button className="button" type="submit">Send your review</button><p className="review-status" role="status">{status}</p></form></div></section>
}

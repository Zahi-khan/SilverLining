import { useEffect, useRef, useState } from 'react'
import './WhyUs.css'

const stats = [[10, '+', 'years of experience'], [500, '+', 'events supported'], [100, '%', 'client satisfaction'], [40, '+', 'miles of coverage']] as const

export default function WhyUs() {
  const [started, setStarted] = useState(false)
  const [numbers, setNumbers] = useState([0, 0, 0, 0])
  const section = useRef<HTMLElement>(null)
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => { if (entry.isIntersecting) { setStarted(true); observer.disconnect() } }, { threshold: 0.25 })
    if (section.current) observer.observe(section.current)
    return () => observer.disconnect()
  }, [])
  useEffect(() => {
    if (!started) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { const frame = requestAnimationFrame(() => setNumbers(stats.map(([value]) => value))); return () => cancelAnimationFrame(frame) }
    const startedAt = performance.now(), duration = 900
    let frame = 0
    const tick = (now: number) => {
      const progress = Math.min((now - startedAt) / duration, 1)
      setNumbers(stats.map(([value]) => Math.round(value * progress)))
      if (progress < 1) frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [started])
  return <section ref={section} className="section shell why-us reveal"><div className="section-heading"><p className="kicker">Why choose us</p><h2>Thoughtful event hire, from first plan to final pack-down</h2><p>Based in Aylesbury, we provide marquees, furniture, flooring and catering equipment for gatherings across Buckinghamshire and surrounding areas.</p></div><div className="stats-grid">{stats.map(([, suffix, label], index) => <div key={label}><strong>{numbers[index]}<span>{suffix}</span></strong><p>{label}</p></div>)}</div><div className="services-note"><p>Marquee hire, tables and chairs, carpeting and flooring, chafing dishes, delivery, set-up and takedown.</p></div></section>
}

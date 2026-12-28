import { useEffect, useRef, useState, type ReactNode } from 'react'
import { useLang } from '../i18n'
import { useReducedMotion } from '../os/settings'
import './Carousel.css'

/**
 * Carrossel dos protótipos de conversa. No toque, arrasta; no computador, tem setas.
 * Usar este componente em todo protótipo novo que tenha cartões lado a lado.
 */
export function Carousel({ label, children }: { label: string; children: ReactNode }) {
  const lang = useLang()
  const reduced = useReducedMotion()
  const ref = useRef<HTMLUListElement>(null)
  const [edge, setEdge] = useState({ start: true, end: false })
  const [at, setAt] = useState({ i: 1, n: 1 })

  function measure() {
    const el = ref.current
    if (!el) return
    const n = el.children.length
    const start = el.scrollLeft < 8
    const end = el.scrollLeft + el.clientWidth > el.scrollWidth - 8
    const step = (el.firstElementChild as HTMLElement).offsetWidth + 8
    setEdge({ start, end })
    setAt({ i: end ? n : Math.min(n, Math.round(el.scrollLeft / step) + 1), n })
  }
  useEffect(measure, [])

  function go(dir: 1 | -1) {
    const el = ref.current
    const card = el?.firstElementChild as HTMLElement | null
    if (el && card) el.scrollBy({ left: dir * (card.offsetWidth + 8), behavior: reduced ? 'auto' : 'smooth' })
  }

  return (
    <div className="carousel">
      <ul ref={ref} className="chat__offers" aria-label={label} onScroll={measure}>
        {children}
      </ul>
      <div className="carousel__bar">
      <button type="button" className="carousel__arrow carousel__arrow--prev" disabled={edge.start} onClick={() => go(-1)} aria-label={lang === 'pt' ? 'Produto anterior' : 'Previous product'}>
        <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M10 3L5 8l5 5" /></svg>
      </button>
      <span>
        {lang === 'pt' ? `${at.i} de ${at.n}` : `${at.i} of ${at.n}`}
      </span>
      <button type="button" className="carousel__arrow carousel__arrow--next" disabled={edge.end} onClick={() => go(1)} aria-label={lang === 'pt' ? 'Próximo produto' : 'Next product'}>
        <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M6 3l5 5-5 5" /></svg>
      </button>
      </div>
    </div>
  )
}

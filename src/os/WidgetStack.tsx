import { useEffect, useRef, useState, type MouseEvent } from 'react'
import { areas, projects, type Project } from '../data/projects'
import { useLang, useT } from '../i18n'
import { Pic } from '../lib/Pic'
import { useReducedMotion } from './settings'
import './WidgetStack.css'

/** Os cases com protótipo interativo, na ordem dos projetos. */
const cases = projects.filter((p) => p.demo)
const EVERY = 6000
/** Depois que a pessoa mexe, o widget espera mais para voltar a girar sozinho. */
const HOLD = 20000

/**
 * Pilha de widgets, como a do macOS e do iPhone: gira sozinha, e dá para rolar, arrastar ou
 * usar as bolinhas. Para com o mouse ou o foco em cima e não gira com movimento reduzido.
 */
export function WidgetStack({ className, sizes, items = cases, onOpen }: { className: string; sizes: string; /** os projetos que passam; sem isto, só os interativos */ items?: Project[]; onOpen: (slug: Project['slug'], e: MouseEvent) => void }) {
  const t = useT()
  const all = items !== cases
  const lang = useLang()
  const reduced = useReducedMotion()
  const list = useRef<HTMLUListElement>(null)
  const [at, setAt] = useState(0)
  const over = useRef(false)
  const until = useRef(0)

  function go(i: number, instant = reduced) {
    const el = list.current
    el?.scrollTo({ top: i * el.clientHeight, behavior: instant ? 'auto' : 'smooth' })
  }

  useEffect(() => {
    if (reduced || items.length < 2) return
    const id = window.setInterval(() => {
      const el = list.current
      if (!el || document.hidden || over.current || Date.now() < until.current) return
      const i = Math.round(el.scrollTop / el.clientHeight)
      go((i + 1) % items.length)
    }, EVERY)
    return () => window.clearInterval(id)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduced])

  const hold = () => (until.current = Date.now() + HOLD)

  return (
    <div
      className={`stack ${className}`}
      role="group"
      aria-label={t(all ? 'app.projects' : 'widget.stack')}
      onPointerEnter={(e) => e.pointerType === 'mouse' && (over.current = true)}
      onPointerLeave={() => (over.current = false)}
      onFocus={(e) => e.target.matches(':focus-visible') && (over.current = true)}
      onBlur={() => (over.current = false)}
      onTouchStart={hold}
      onWheel={hold}
    >
      <ul
        ref={list}
        className="stack__list"
        onScroll={(e) => {
          const el = e.currentTarget
          setAt(Math.round(el.scrollTop / el.clientHeight))
        }}
      >
        {items.map((p) => (
          <li key={p.slug}>
            <button type="button" className="stack__item" onClick={(e) => onOpen(p.slug, e)} style={{ ['--w-accent' as string]: p.glow, ['--w-bg' as string]: p.coverBg ?? p.accent, ['--w-y' as string]: all ? p.focusY : undefined }} aria-label={`${p.name[lang]}, ${p.tagline[lang]}`}>
              <span className="stack__pic">
                {/* a versão larga enche a altura sem cortar o celular em cima nem embaixo */}
                <Pic k={(all ? undefined : p.teaser) ?? p.hero ?? p.cover.key} alt="" sizes={sizes} />
              </span>
              <span className="stack__label">
                <small>{all ? [areas[p.area].name[lang], p.demo && t('case.interactiveTag')].filter(Boolean).join(' · ') : t('case.interactive')}</small>
                <strong>
                  {p.name[lang]}
                  <span>.</span>
                </strong>
              </span>
            </button>
          </li>
        ))}
      </ul>
      {items.length > 1 && (
        <div className="stack__dots">
          {items.map((p, i) => all ? <span key={p.slug} data-on={i === at || undefined} aria-hidden="true" /> : (
            <button
              key={p.slug}
              type="button"
              aria-label={`${t('widget.show')} ${p.name[lang]}`}
              aria-current={i === at ? 'true' : undefined}
              onClick={() => {
                hold()
                go(i)
              }}
            />
          ))}
        </div>
      )}
    </div>
  )
}

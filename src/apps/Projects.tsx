import { usePill } from '../lib/usePill'
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { areaList, projects, type Project, yearOf } from '../data/projects'
import { useT, useLang } from '../i18n'
import { useShell } from '../os/Window'
import { openProject } from '../os/actions'
import { useWindows } from '../os/windows'
import { useReducedMotion } from '../os/settings'
import { useUI, type ProjectFilter } from '../os/ui'
import { Pic } from '../lib/Pic'
import { Dotted } from '../lib/Dotted'
import './Projects.css'

type Filter = ProjectFilter

function uniqueTools() {
  const map = new Map<string, number>()
  for (const p of projects) for (const t of p.tools) map.set(t, (map.get(t) ?? 0) + 1)
  return [...map.entries()]
}

function matches(p: Project, f: Filter) {
  if (f.kind === 'all') return true
  if (f.kind === 'area') return p.area === f.value
  return p.tools.includes(f.value)
}

// onde a lista estava: no celular ela sai da tela quando um projeto abre
let lastTop = 0

export function Projects() {
  const pill = usePill<HTMLDivElement>()
  const side = usePill<HTMLElement>()
  const reduced = useReducedMotion()
  const t = useT()
  const lang = useLang()
  const { mobile, active } = useShell()
  // fica no estado do site porque as pastas da tela inicial abrem a janela já filtrada
  const filter = useUI((s) => s.projectFilter)
  const setFilter = useUI((s) => s.setProjectFilter)
  const [view, setView] = useState<'grid' | 'list'>('grid')
  const [focused, setFocused] = useState(0)
  const [peek, setPeek] = useState<Project | null>(null)
  const tools = useMemo(uniqueTools, [])
  const list = projects.filter((p) => matches(p, filter))
  const itemRefs = useRef<(HTMLElement | null)[]>([])

  const grid = useRef<HTMLUListElement>(null)
  const filterWas = useRef(filter)
  useEffect(() => {
    if (!mobile) return
    if (grid.current) grid.current.scrollTop = lastTop
    // fechou a lista de verdade (voltou ao início): da próxima vez, começa do topo
    return () => {
      if (!useWindows.getState().wins.projects) lastTop = 0
    }
  }, [mobile])
  // antes da pintura: a lista volta ao topo no mesmo quadro em que as capas começam a deslizar
  useLayoutEffect(() => {
    setFocused(0)
    if (filterWas.current === filter) return
    filterWas.current = filter
    lastTop = 0
    grid.current?.scrollTo({ top: 0 })
  }, [filter])

  // Espaço abre/fecha a pré-visualização, como o Quick Look
  useEffect(() => {
    if (!peek) return
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === ' ') {
        e.preventDefault()
        setPeek(null)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [peek])

  function onGridKey(e: KeyboardEvent) {
    if (!list.length) return
    const cols = view === 'grid' ? (mobile ? 1 : Math.max(1, Math.round((e.currentTarget as HTMLElement).clientWidth / 240))) : 1
    let next = focused
    if (e.key === 'ArrowRight') next = Math.min(list.length - 1, focused + 1)
    else if (e.key === 'ArrowLeft') next = Math.max(0, focused - 1)
    else if (e.key === 'ArrowDown') next = Math.min(list.length - 1, focused + cols)
    else if (e.key === 'ArrowUp') next = Math.max(0, focused - cols)
    else if (e.key === ' ' && active) {
      e.preventDefault()
      setPeek(list[focused])
      return
    } else return
    e.preventDefault()
    setFocused(next)
    itemRefs.current[next]?.focus()
  }

  const isSel = (f: Filter) =>
    f.kind === filter.kind && (f.kind === 'all' || (filter.kind !== 'all' && f.value === filter.value))

  const count = list.length === 1 ? t('finder.item') : t('finder.items', { n: list.length })

  // o que fica desliza para o novo lugar; o que sai some antes, o que entra aparece depois
  const quick = reduced || (filter.kind === 'area' && filter.instant)
  const moveTo = quick ? { duration: 0 } : { layout: { duration: 0.42, ease: [0.32, 0.72, 0, 1] as const }, opacity: { duration: 0.2, delay: 0.12 } }

  const sidebar = (
    <nav ref={side} className={`${mobile ? 'finder-chips' : 'sidebar'} pill`} aria-label={t('app.projects')} data-drag={mobile ? undefined : true}>
      {!mobile && <p className="sidebar__label">{t('finder.favourites')}</p>}
      <FilterItem mobile={mobile} current={isSel({ kind: 'all' })} onClick={() => setFilter({ kind: 'all' })} label={t(mobile ? 'finder.allShort' : 'finder.all')} count={projects.length} icon="folder" />
      {!mobile && <p className="sidebar__label">{t('finder.fields')}</p>}
      {areaList.map(({ key, name, count }) => (
        <FilterItem
          key={key}
          mobile={mobile}
          current={isSel({ kind: 'area', value: key })}
          onClick={() => setFilter({ kind: 'area', value: key })}
          label={name[lang]}
          count={count}
          icon="tag"
        />
      ))}
      {!mobile && tools.length > 0 && <p className="sidebar__label">{t('finder.tools')}</p>}
      {!mobile &&
        tools.map(([tool, count]) => (
          <FilterItem
            key={tool}
            mobile={mobile}
            current={isSel({ kind: 'tool', value: tool })}
            onClick={() => setFilter({ kind: 'tool', value: tool })}
            label={tool}
            count={count}
            icon="tool"
          />
        ))}
    </nav>
  )

  return (
    <div className={`finder${mobile ? ' finder--mobile' : ''}`}>
      {sidebar}
      <div className="finder__main">
        {!mobile && (
          <header className="toolbar finder__toolbar" data-drag>
            <div>
              <p className="toolbar__title finder__title"><Dotted>{`${t('app.projects')}.`}</Dotted></p>
              <p className="toolbar__sub">{count}</p>
            </div>
            <span className="toolbar__spacer" />
            <div ref={pill} className="segmented pill" role="group" aria-label={`${t('finder.grid')} / ${t('finder.list')}`}>
              <button type="button" className="tool-btn" aria-pressed={view === 'grid'} onClick={() => setView('grid')} aria-label={t('finder.grid')}>
                <svg viewBox="0 0 16 16"><rect x="2" y="2" width="5" height="5" rx="1" /><rect x="9" y="2" width="5" height="5" rx="1" /><rect x="2" y="9" width="5" height="5" rx="1" /><rect x="9" y="9" width="5" height="5" rx="1" /></svg>
              </button>
              <button type="button" className="tool-btn" aria-pressed={view === 'list'} onClick={() => setView('list')} aria-label={t('finder.list')}>
                <svg viewBox="0 0 16 16"><path d="M5 4h9M5 8h9M5 12h9M2 4h.01M2 8h.01M2 12h.01" /></svg>
              </button>
            </div>
          </header>
        )}

        {view === 'grid' || mobile ? (
          <motion.ul layoutScroll ref={grid} onScroll={(e) => mobile && (lastTop = e.currentTarget.scrollTop)} className="finder__grid scroll slide-in" onKeyDown={onGridKey} aria-label={t('app.projects')}>
            <AnimatePresence initial={false} mode="popLayout">
            {list.map((p, i) => (
              <motion.li
                key={p.slug}
                data-cover={p.slug}
                layout="position"
                layoutDependency={filter}
                initial={{ opacity: quick ? 1 : 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0, transition: { duration: quick ? 0 : 0.14 } }}
                transition={moveTo}
              >
                <button
                  ref={(el) => {
                    // a capa que sai não apaga a referência da que entrou no lugar dela
                    if (el) itemRefs.current[i] = el
                  }}
                  type="button"
                  className="finder__item"
                  tabIndex={i === focused ? 0 : -1}
                  onFocus={() => setFocused(i)}
                  onClick={(e) => openProject(p.slug, e.currentTarget)}
                  style={{ ['--item-accent' as string]: p.accent }}
                >
                  <span className="finder__thumb">
                    <Pic k={p.cover.key} alt="" thumb sizes="(max-width: 900px) 90vw, 320px" />
                    {p.demo && <span className="finder__live">{t('case.interactiveTag')}</span>}
                  </span>
                  <span className="finder__name">{p.name[lang]}</span>
                  <span className="finder__meta">
                    {p.tagline[lang]} · {yearOf(p)}
                  </span>
                </button>
              </motion.li>
            ))}
            </AnimatePresence>
          </motion.ul>
        ) : (
          <div className="finder__table scroll slide-in">
            <table>
              <thead>
                <tr>
                  <th scope="col">{t('finder.name')}</th>
                  <th scope="col">{t('finder.kind')}</th>
                  <th scope="col">{t('finder.date')}</th>
                </tr>
              </thead>
              <tbody>
                {list.map((p) => (
                  <tr key={p.slug} onDoubleClick={() => openProject(p.slug)}>
                    <td>
                      <button type="button" className="finder__row-btn" onClick={() => openProject(p.slug)}>
                        <span className="sidebar__dot" style={{ background: p.accent }} aria-hidden="true" />
                        {p.name[lang]}
                      </button>
                    </td>
                    <td>{p.tagline[lang]}</td>
                    <td>{yearOf(p)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {!mobile && (
          <footer className="statusbar">
            {count} · {t('finder.hint')}
          </footer>
        )}
      </div>

      <AnimatePresence>
        {peek && (
          <motion.div
            className="quicklook"
            role="dialog"
            aria-label={t('finder.quicklook', { name: peek.name[lang] })}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setPeek(null)}
          >
            <motion.figure
              className="quicklook__card"
              initial={{ scale: 0.9, y: 10 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95 }}
              transition={{ type: 'spring', stiffness: 420, damping: 32 }}
              onClick={(e) => e.stopPropagation()}
            >
              <Pic k={peek.cover.key} alt={peek.cover.alt[lang]} sizes="600px" eager />
              <figcaption>
                <span>
                  <strong>{peek.name[lang]}</strong> · {peek.tagline[lang]}
                </span>
                <button
                  type="button"
                  className="btn btn--primary"
                  autoFocus
                  onClick={(e) => {
                    setPeek(null)
                    openProject(peek.slug, e.currentTarget.closest('figure'))
                  }}
                >
                  {t('finder.open')}
                </button>
              </figcaption>
            </motion.figure>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

function FilterItem({
  mobile,
  current,
  onClick,
  label,
  count,
  icon,
}: {
  mobile: boolean
  current: boolean
  onClick: () => void
  label: string
  count: number
  icon: 'folder' | 'tag' | 'tool'
}) {
  if (mobile)
    return (
      <button type="button" className="chip" aria-pressed={current} onClick={onClick}>
        {label}
      </button>
    )
  return (
    <button type="button" className="sidebar__item" aria-current={current} onClick={onClick}>
      <svg className="sidebar__icon" viewBox="0 0 16 16" aria-hidden="true">
        {icon === 'folder' && <path d="M1.5 4.5a1 1 0 0 1 1-1h3.3l1.4 1.4h6.3a1 1 0 0 1 1 1v6.6a1 1 0 0 1-1 1h-11a1 1 0 0 1-1-1Z" />}
        {icon === 'tag' && <path d="M2 2.5h5.3l6.2 6.2-4.8 4.8L2.5 7.3V2.5ZM5 5h.01" />}
        {icon === 'tool' && <path d="M10.5 2.5l3 3-7.8 7.8H2.7v-3Z M9 4l3 3" />}
      </svg>
      {label}
      <span className="sidebar__count">{count}</span>
    </button>
  )
}

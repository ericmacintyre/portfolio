import { useMemo, useRef, useState } from 'react'
import { motion, motionValue, useMotionValue, useSpring, useTransform, useAnimationControls, useMotionValueEvent, type MotionValue } from 'motion/react'
import { useWindows, topWindow, rem, type AppId } from './windows'
import { registerDockSlot } from './ui'
import { useReducedMotion } from './settings'
import { openApp, links, whatsappHref } from './actions'
import { AppIcon, type IconName } from '../brand/icons'
import { useT } from '../i18n'
import { profile } from '../data/profile'
import type { StringKey } from '../i18n/strings'
import './Dock.css'

type DockEntry =
  | { kind: 'app'; app: AppId; icon: IconName; label: StringKey }
  | { kind: 'link'; href: string; icon: IconName; label: StringKey }
  | { kind: 'sep' }

const entries: DockEntry[] = [
  { kind: 'app', app: 'projects', icon: 'projects', label: 'app.projects' },
  { kind: 'app', app: 'about', icon: 'about', label: 'app.about' },
  { kind: 'app', app: 'contact', icon: 'contact', label: 'app.contact' },
  { kind: 'app', app: 'notes', icon: 'notes', label: 'app.notes' },
  { kind: 'sep' },
  { kind: 'link', href: profile.contact.whatsapp, icon: 'whatsapp', label: 'app.whatsapp' },
  { kind: 'link', href: links.behance, icon: 'behance', label: 'app.behance' },
  { kind: 'link', href: links.linkedin, icon: 'linkedin', label: 'app.linkedin' },
  { kind: 'link', href: links.instagram, icon: 'instagram', label: 'app.instagram' },
  { kind: 'sep' },
  { kind: 'app', app: 'trash', icon: 'trash', label: 'app.trash' },
]

// A onda do Dock, vinda do vídeo do portfólio: o ícone sob o mouse dobra de tamanho e salta, e os
// vizinhos acompanham numa curva suave. Tamanho parado e no pico, e largura da onda (rem).
const BASE = 3.125
const PEAK = 6.25
const SPREAD = 4.75
// quanto o ícone sobe para cada rem que cresce
const LIFT = 0.22
const AWAY = 999

export function Dock() {
  const t = useT()
  const mouseX = useMotionValue(Infinity)
  const reduced = useReducedMotion()
  const [live, setLive] = useState(false)

  // Quanto cada ícone cresceu além do repouso (rem). A onda só usa transform: nenhum ícone muda de
  // tamanho no layout, e cada um se afasta pela soma do que os vizinhos cresceram.
  const grown = useMemo(() => entries.map(() => motionValue(0)), [])
  const total = useTransform(() => grown.reduce((sum, g) => sum + g.get(), 0))
  const width = useTransform(total, (v) => `calc(100% + ${v}rem)`)

  return (
    <nav className="dock-wrap" aria-label="Dock">
      <div
        className={`dock${live ? ' is-live' : ''}`}
        onPointerMove={(e) => {
          if (e.pointerType !== 'mouse' || reduced) return
          setLive(true)
          mouseX.set(e.clientX)
        }}
        onPointerLeave={() => mouseX.set(Infinity)}
      >
        <motion.div className="dock__glass" style={{ width }} aria-hidden="true" />
        <ul className="dock__list">
          {entries.map((e, i) =>
            e.kind === 'sep' ? (
              <DockSep key={i} index={i} grown={grown} />
            ) : (
              <DockItem key={i} index={i} grown={grown} entry={e} label={t(e.label)} mouseX={mouseX} onRest={() => mouseX.get() === Infinity && setLive(false)} />
            ),
          )}
        </ul>
      </div>
    </nav>
  )
}

/** Deslocamento de quem está na posição `i`: cresce a partir do centro, como o Dock inteiro. */
function useShift(i: number, grown: MotionValue<number>[]) {
  return useTransform(() => {
    let before = 0
    let all = 0
    grown.forEach((g, j) => {
      const v = g.get()
      all += v
      if (j < i) before += v
    })
    return `${before + grown[i].get() / 2 - all / 2}rem`
  })
}

function DockSep({ index, grown }: { index: number; grown: MotionValue<number>[] }) {
  return <motion.li className="dock__sep" style={{ x: useShift(index, grown) }} aria-hidden="true" />
}

function DockItem({
  entry,
  label,
  mouseX,
  index,
  grown,
  onRest,
}: {
  entry: Exclude<DockEntry, { kind: 'sep' }>
  label: string
  mouseX: MotionValue<number>
  index: number
  grown: MotionValue<number>[]
  onRest: () => void
}) {
  const t = useT()
  const ref = useRef<HTMLLIElement>(null)
  const bounce = useAnimationControls()
  const reduced = useReducedMotion()

  const key = entry.kind === 'app' ? entry.app : entry.icon
  const running = useWindows((s) =>
    entry.kind === 'app' ? Object.values(s.wins).some((w) => w.app === entry.app || (entry.app === 'projects' && w.app === 'case')) : false,
  )

  // O centro do ícone é medido uma vez, quando o mouse entra no Dock, e vale até
  // ele sair. Medir a cada quadro, com as larguras animando, forçava um layout
  // por ícone por quadro. É também como o Dock do Mac calcula: pela posição de
  // repouso, não pela posição já ampliada.
  const center = useRef<number | null>(null)
  const distance = useTransform(mouseX, (x) => {
    if (x === Infinity) {
      center.current = null
      return rem(AWAY)
    }
    if (center.current === null) {
      const r = ref.current?.getBoundingClientRect()
      if (!r) return rem(AWAY)
      center.current = r.left + r.width / 2
    }
    return x - center.current
  })
  const target = useTransform(distance, (d) => {
    return BASE + (PEAK - BASE) * Math.exp(-((d / rem(SPREAD)) ** 2))
  })
  // a mola trabalha em rem, então o Dock acompanha a tela mesmo parado
  const spring = useSpring(target, { stiffness: 420, damping: 24, mass: 0.25 })
  useMotionValueEvent(spring, 'change', (v) => grown[index].set(v - BASE))
  useMotionValueEvent(spring, 'animationComplete', onRest)
  const x = useShift(index, grown)
  // o ícone é desenhado no tamanho do pico e reduzido: ampliado, ele continua nítido
  const scale = useTransform(spring, (v) => v / PEAK)
  const lift = useTransform(spring, (v) => `${(BASE - v) * LIFT}rem`)
  const tip = useTransform(spring, (v) => `${BASE - v}rem`)

  function activate() {
    if (entry.kind === 'link') return
    const store = useWindows.getState()
    const mine = Object.values(store.wins).filter((w) => w.app === entry.app)
    if (!mine.length) {
      if (!reduced) bounce.start({ y: [0, -22, 0, -9, 0], transition: { duration: 0.7, ease: 'easeOut' } })
      openApp(entry.app)
      return
    }
    const shown = mine.filter((w) => !w.minimized).sort((a, b) => b.z - a.z)
    // o app já está na frente: o ícone recolhe as janelas dele para o Dock
    if (shown.length && topWindow(store.wins)?.app === entry.app) {
      for (const w of shown) store.minimize(w.id)
      return
    }
    // aberto, mas atrás de outra janela: vem para a frente
    if (shown.length) {
      store.focus(shown[0].id)
      return
    }
    // tudo minimizado: as janelas voltam, a mais recente por cima
    for (const w of mine.sort((a, b) => a.z - b.z)) store.focus(w.id)
  }

  return (
    <motion.li
      style={{ x, y: lift }}
      ref={(el) => {
        ref.current = el
        registerDockSlot(key, el)
      }}
      className="dock__item"
    >
      {entry.kind === 'link' ? (
        <motion.a
          className="dock__btn"
          style={{ scale }}
          href={entry.icon === 'whatsapp' ? whatsappHref(t('contact.body')) : entry.href}
          target="_blank"
          rel="noopener noreferrer"
          draggable={false}
          aria-label={`${label} ↗`}
        >
          <AppIcon name={entry.icon} size={100} />
        </motion.a>
      ) : (
        <motion.button type="button" className="dock__btn" style={{ scale }} animate={bounce} onClick={activate} aria-label={label}>
          <AppIcon name={entry.icon} size={100} />
        </motion.button>
      )}
      <motion.span className="dock__tip" style={{ y: tip }} aria-hidden="true">
        {label}
        {entry.kind === 'link' && ' ↗'}
      </motion.span>
      {running && <span className="dock__dot" aria-hidden="true" />}
    </motion.li>
  )
}

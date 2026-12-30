import { WidgetStack } from './WidgetStack'
import { Lockup } from '../brand/Wordmark'
import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Wallpaper } from './Wallpaper'
import { MenuBar, MenuPanel, type MenuItem } from './MenuBar'
import { Dock } from './Dock'
import { Window } from './Window'
import { Spotlight } from './Spotlight'
import { useWindows, rem } from './windows'
import { useUI } from './ui'
import { areaWillChange, playFolderOpen } from './coverFlight'
import { useSettings } from './settings'
import { whatsappHref, openContact, openApp, openArea, openProject } from './actions'
import { AppContent, windowTitle } from '../apps/registry'
import { areaList } from '../data/projects'
import { profile } from '../data/profile'
import { FolderIcon, Mark } from '../brand/icons'
import { useT, useLang } from '../i18n'
import './Desktop.css'

export function Desktop() {
  const t = useT()
  const wins = useWindows((s) => s.wins)
  const list = Object.values(wins)
  const [menu, setMenu] = useState<{ x: number; y: number } | null>(null)

  // janelas se reencaixam quando a tela muda de tamanho
  useEffect(() => {
    let raf = 0
    const on = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => useWindows.getState().clampAll())
    }
    window.addEventListener('resize', on)
    return () => window.removeEventListener('resize', on)
  }, [])

  return (
    <div className="desktop" onContextMenu={(e) => e.preventDefault()}>
      <Wallpaper />
      <MenuBar />
      <main
        id="mesa"
        className="desktop__surface"
        aria-label={t('desk.label')}
        onContextMenu={(e) => {
          if (e.target !== e.currentTarget) return
          e.preventDefault()
          setMenu({ x: e.clientX, y: e.clientY })
        }}
      >
        <Widgets />
        <DesktopIcons />
        <AnimatePresence>
          {list.map((w) => (
            <Window key={w.key} win={w} title={windowTitle(w, t)}>
              <AppContent win={w} />
            </Window>
          ))}
        </AnimatePresence>
      </main>
      <Dock />
      <Spotlight />
      <Toasts />
      {menu && <DesktopMenu at={menu} onClose={() => setMenu(null)} />}
    </div>
  )
}

/* ---------------------------------------------------------------- widgets */

function Widgets() {
  const t = useT()
  const lang = useLang()
  return (
    <aside className="widgets" aria-label="Widgets">
      <section className="widget widget--hello">
        <p className="widget__status">
          <span className="widget__live" aria-hidden="true" />
          {t('widget.available')}
        </p>
        <h1 className="widget__name">
          <Lockup />
        </h1>
        <p className="widget__role">
          {profile.name} · {profile.role[lang]}
        </p>
        <div className="widget__actions">
          <button type="button" className="btn btn--primary" onClick={() => openContact('schedule')}>
            {t('widget.talkShort')}
          </button>
          <a className="btn btn--whats" href={whatsappHref(t('contact.body'))} target="_blank" rel="noopener noreferrer">
            <span><span className="widget__lead">{t('widget.whatsappCta')} </span>{t('app.whatsapp')}</span>
          </a>
          <button type="button" className="btn" onClick={() => openApp('projects')}>
            {t('widget.seeWork')}
          </button>
        </div>
      </section>

      <WidgetStack className="widget widget--latest" sizes="640px" onOpen={(slug) => openProject(slug)} />
    </aside>
  )
}

/* ---------------------------------------------------------------- ícones da mesa */

// Uma pasta por campo; os projetos, um a um, ficam na janela Projetos. Um clique já abre.
function DesktopIcons() {
  const t = useT()
  const lang = useLang()
  return (
    <ul className="desk-icons" aria-label={t('app.projects')}>
      {areaList.map((a) => (
        <li key={a.key}>
          <button type="button" className="desk-icon" data-flight={a.key} onClick={(e) => {
            const from = e.currentTarget
            const fresh = areaWillChange(a.key)
            const id = openArea(a.key)
            if (fresh) void playFolderOpen(from, id, a.key)
          }}>
            <FolderIcon accent={a.color} cover={a.covers[0]} behind={a.covers.slice(1)} size={112} />
            <span className="desk-icon__label">{a.name[lang]}</span>
            <span className="desk-icon__count">{t('desk.count', { n: a.count })}</span>
          </button>
        </li>
      ))}
    </ul>
  )
}

/* ---------------------------------------------------------------- menu de contexto */

function DesktopMenu({ at, onClose }: { at: { x: number; y: number }; onClose: () => void }) {
  const t = useT()
  const follow = useSettings((s) => s.followAccent)
  const theme = useSettings((s) => s.theme)

  useEffect(() => {
    const onDown = (e: PointerEvent) => {
      if (!(e.target as HTMLElement).closest('.menu--context')) onClose()
    }
    document.addEventListener('pointerdown', onDown)
    return () => document.removeEventListener('pointerdown', onDown)
  }, [onClose])

  const items: MenuItem[] = [
    { label: t('menu.openProjects'), onSelect: () => openApp('projects') },
    { label: t('menu.search'), shortcut: '⌘K', onSelect: () => useUI.getState().setSpotlight(true) },
    'sep',
    { label: t('desk.useFollow'), checked: follow, onSelect: () => useSettings.getState().setFollowAccent(!follow) },
    { label: t('menu.themeLight'), checked: theme === 'light', onSelect: () => useSettings.getState().setTheme('light') },
    { label: t('menu.themeDark'), checked: theme === 'dark', onSelect: () => useSettings.getState().setTheme('dark') },
    'sep',
    { label: t('menu.aboutEric'), onSelect: () => openApp('about') },
  ]
  const x = Math.min(at.x, window.innerWidth - rem(15))
  const y = Math.min(at.y, window.innerHeight - rem(16.25))
  return <MenuPanel className="menu--context" items={items} autoFocus={false} onClose={onClose} style={{ position: 'fixed', left: x, top: y, zIndex: 7000, transformOrigin: `${at.x - x}px ${at.y - y}px` }} />
}

/* ---------------------------------------------------------------- notificações */

export function Toasts() {
  const toasts = useUI((s) => s.toasts)
  const dismiss = useUI((s) => s.dismiss)
  return (
    <div className="toasts" role="status" aria-live="polite">
      <AnimatePresence>
        {toasts.map((n) => (
          <motion.button
            key={n.id}
            type="button"
            className="toast"
            onClick={() => dismiss(n.id)}
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 40 }}
            transition={{ type: 'spring', stiffness: 500, damping: 36 }}
            layout
          >
            <span className="toast__icon" aria-hidden="true">
              <Mark size={18} />
            </span>
            <span className="toast__text">
              <strong>{n.title}</strong>
              {n.body && <small>{n.body}</small>}
            </span>
          </motion.button>
        ))}
      </AnimatePresence>
    </div>
  )
}

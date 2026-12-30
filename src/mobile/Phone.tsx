import { WidgetStack } from '../os/WidgetStack'
import { Lockup } from '../brand/Wordmark'
import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { LangSwitch } from '../os/LangSwitch'
import { Wallpaper } from '../os/Wallpaper'
import { useWindows, topWindow, type AppId } from '../os/windows'
import { ShellProvider } from '../os/Window'
import { useReducedMotion } from '../os/settings'
import { openApp, openContact, openProject, whatsappHref } from '../os/actions'
import { Toasts } from '../os/Desktop'
import { AppContent, windowTitle, appMeta } from '../apps/registry'
import { AppIcon, type IconName } from '../brand/icons'
import { projects } from '../data/projects'
import { profile } from '../data/profile'
import { useT, useLang } from '../i18n'
import './Phone.css'

// origem do toque, para o app "crescer" a partir do ícone
let tapOrigin = { x: 50, y: 50 }
function rememberTap(e: React.MouseEvent) {
  tapOrigin = { x: (e.clientX / window.innerWidth) * 100, y: (e.clientY / window.innerHeight) * 100 }
}

type Tile =
  | { kind: 'app'; app: AppId; icon: IconName }
  | { kind: 'link'; href: string; icon: IconName; label: string }

// Grade de iPhone: 4 colunas, um widget médio (4×2) que passa por todos os projetos e,
// embaixo, os apps; 4 apps ficam fixos no Dock.
const tiles: Tile[] = [
  { kind: 'app', app: 'projects', icon: 'files' },
  { kind: 'app', app: 'about', icon: 'about' },
  { kind: 'link', href: profile.contact.linkedin, icon: 'linkedin', label: 'LinkedIn' },
  { kind: 'link', href: profile.contact.instagram, icon: 'instagram', label: 'Instagram' },
  { kind: 'link', href: profile.contact.behance, icon: 'behance', label: 'Behance' },
  { kind: 'app', app: 'trash', icon: 'trash' },
]

export function Phone() {
  const t = useT()
  const wins = useWindows((s) => s.wins)
  const top = topWindow(wins)
  const stack = Object.values(wins).filter((w) => !w.minimized).sort((a, b) => a.z - b.z)
  const below = stack.length > 1 ? stack[stack.length - 2] : undefined
  const reduced = useReducedMotion()

  // Esc volta, como o gesto de voltar
  useEffect(() => {
    if (!top) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && useWindows.getState().close(top.id)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [top])

  return (
    <div className="phone">
      <Wallpaper />
      <StatusBar />
      <LangSwitch className="lang--island" />
      <main id="mesa" className="home" aria-hidden={top ? true : undefined} inert={top ? true : undefined}>
        <HomeScreen />
      </main>

      <AnimatePresence>
        {top && (
          <motion.section
            key={top.key}
            className="screen"
            role="dialog"
            aria-label={windowTitle(top, t)}
            style={{ transformOrigin: `${tapOrigin.x}% ${tapOrigin.y}%` }}
            initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.4, borderRadius: 40 }}
            animate={{ opacity: 1, scale: 1, borderRadius: 0 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.92 }}
            transition={{ type: 'spring', stiffness: 380, damping: 36 }}
          >
            <header className="screen__bar">
              <button type="button" className="screen__back" onClick={() => useWindows.getState().close(top.id)}>
                <svg viewBox="0 0 12 20" aria-hidden="true"><path d="M10 2L2 10l8 8" /></svg>
                {/* nome de projeto é comprido e encosta no título: entre um case e outro, só “Voltar” */}
                {!below ? t('mobile.home') : below.slug ? t({ pt: 'Voltar', en: 'Back' }) : windowTitle(below, t)}
              </button>
              <p className="screen__title">{t(projects.find((p) => p.slug === top.slug)?.short ?? { pt: windowTitle(top, t), en: windowTitle(top, t) })}</p>
            </header>
            <div className="screen__body">
              <ShellProvider value={{ id: top.id, active: true, mobile: true, titleId: '' }}>
                <AppContent win={top} />
              </ShellProvider>
            </div>
          </motion.section>
        )}
      </AnimatePresence>
      <Toasts />
    </div>
  )
}

function StatusBar() {
  const lang = useLang()
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 15_000)
    return () => window.clearInterval(id)
  }, [])
  const time = new Intl.DateTimeFormat(lang === 'pt' ? 'pt-BR' : 'en-US', { hour: 'numeric', minute: '2-digit' }).format(now)
  return (
    <div className="statusline" aria-hidden="true">
      <span className="statusline__time">{time.replace(/\s?[AP]M/, '')}</span>
      <span className="statusline__icons">
        <svg viewBox="0 0 18 12"><rect x="0" y="8" width="3" height="4" rx="1" /><rect x="5" y="5.5" width="3" height="6.5" rx="1" /><rect x="10" y="3" width="3" height="9" rx="1" /><rect x="15" y="0" width="3" height="12" rx="1" /></svg>
        <svg viewBox="0 0 16 12"><path d="M8 11.5l2.2-2.6a3.2 3.2 0 0 0-4.4 0Z M3.6 6.9a6.4 6.4 0 0 1 8.8 0l1.4-1.6a8.6 8.6 0 0 0-11.6 0Z M0.8 3.6a10.6 10.6 0 0 1 14.4 0L16 2.5A12 12 0 0 0 0 2.5Z" /></svg>
        <svg viewBox="0 0 27 12"><rect x="0.5" y="0.5" width="23" height="11" rx="3.5" fill="none" stroke="currentColor" opacity=".45" /><rect x="2" y="2" width="17" height="8" rx="2" /><path d="M25 4v4a2 2 0 0 0 0-4Z" opacity=".45" /></svg>
      </span>
    </div>
  )
}

function HomeScreen() {
  const t = useT()
  const lang = useLang()

  return (
    <>
      <div className="home__scroll">
        <section className="pwidget pwidget--hello">
          <p className="widget__status">
            <span className="widget__live" aria-hidden="true" />
            {t('widget.available')}
          </p>
          <h1 className="pwidget__name">
            <Lockup />
          </h1>
          <p className="pwidget__role">
            {profile.name} · {profile.role[lang]}
          </p>
          <div className="pwidget__actions">
            <button
              type="button"
              className="btn btn--primary pwidget__cta"
              aria-label={t('widget.talk')}
              onClick={(e) => {
                rememberTap(e)
                openContact('schedule')
              }}
            >
              {t('widget.talkShort')}
            </button>
            <a
              className="btn btn--whats pwidget__cta"
              href={whatsappHref(t('contact.body'))}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={t('widget.whatsapp')}
            >
              {t('app.whatsapp')}
            </a>
            <button
              type="button"
              className="btn pwidget__cta"
              aria-label={t('widget.seeWork')}
              onClick={(e) => {
                rememberTap(e)
                openApp('projects')
              }}
            >
              {t('app.projects')}
            </button>
          </div>
        </section>

        <ul className="home__grid">
          <li className="home__feature">
            <WidgetStack
              className="pwidget pwidget--latest"
              items={projects}
              sizes="(min-width: 37.5em) 750px, 480px"
              onOpen={(slug, e) => {
                rememberTap(e)
                openProject(slug)
              }}
            />
          </li>
          {tiles.map((tile, i) => (
            <li key={i}>
              <TileButton tile={tile} />
            </li>
          ))}
        </ul>
      </div>

      <nav className="home__dock" aria-label="Dock">
        <a className="tile" href={profile.contact.phoneHref} aria-label={`${t('app.phone')} ${profile.contact.phoneDisplay}`}>
          <AppIcon name="phone" size={64} />
        </a>
        <a className="tile" href={whatsappHref(t('contact.body'))} target="_blank" rel="noopener noreferrer" aria-label={t('widget.whatsapp')}>
          <AppIcon name="whatsapp" size={64} />
        </a>
        <TileButton tile={{ kind: 'app', app: 'contact', icon: 'contact' }} bare />
        <TileButton tile={{ kind: 'app', app: 'notes', icon: 'notes' }} bare />
      </nav>
    </>
  )
}

function TileButton({ tile, bare = false }: { tile: Tile; bare?: boolean }) {
  const t = useT()
  const ref = useRef<HTMLButtonElement>(null)

  if (tile.kind === 'link')
    return (
      <a className="tile" href={tile.href} target="_blank" rel="noopener noreferrer">
        <AppIcon name={tile.icon} size={64} />
        {!bare && <span className="tile__label">{tile.label}</span>}
      </a>
    )

  // na tela inicial, a lixeira diz de quem é: guarda as versões antigas dos projetos
  const label = tile.app === 'trash' ? t('mobile.trash') : t(appMeta[tile.app].title)
  return (
    <button
      ref={ref}
      type="button"
      className="tile"
      data-flight={tile.app === 'projects' ? 'all' : undefined}
      aria-label={bare ? label : undefined}
      onClick={(e) => {
        rememberTap(e)
        openApp(tile.app)
      }}
    >
      <AppIcon name={tile.icon} size={64} />
      {!bare && <span className="tile__label">{label}</span>}
    </button>
  )
}

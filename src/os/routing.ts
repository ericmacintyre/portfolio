import { useEffect } from 'react'
import { useWindows, topWindow, type AppId } from './windows'
import { useSettings } from './settings'
import type { L } from '../i18n'
import { projects, type Project } from '../data/projects'

// Endereços legíveis para cada janela, no idioma do site: #/sobre ou #/about,
// #/fluxo-de-reinvestimento ou #/reinvestment-flow. Os dois sempre abrem.
const appPaths: Partial<Record<AppId, L>> = {
  projects: { pt: 'projetos', en: 'projects' },
  about: { pt: 'sobre', en: 'about' },
  contact: { pt: 'contato', en: 'contact' },
  messages: { pt: 'mensagens', en: 'messages' },
  notes: { pt: 'notas', en: 'notes' },
  trash: { pt: 'lixeira', en: 'trash' },
}
const slugEn: Partial<Record<Project['slug'], string>> = { 'fluxo-de-reinvestimento': 'reinvestment-flow' }

const pathToApp = Object.fromEntries(
  Object.entries(appPaths).flatMap(([k, v]) => [
    [v.pt, k],
    [v.en, k],
  ]),
) as Record<string, AppId>
const pathToSlug = Object.fromEntries(
  projects.flatMap((p) => [
    [p.slug, p.slug],
    [slugEn[p.slug] ?? p.slug, p.slug],
  ]),
) as Record<string, Project['slug']>

export function parseHash(hash: string): { app: AppId; slug?: Project['slug'] } | null {
  const path = decodeURIComponent(hash.replace(/^#\/?/, '')).toLowerCase()
  if (!path) return null
  if (pathToSlug[path]) return { app: 'case', slug: pathToSlug[path] }
  const app = pathToApp[path]
  return app ? { app } : null
}

function hashFor(app: AppId, slug?: Project['slug']) {
  const { lang } = useSettings.getState()
  if (app === 'case') return `#/${(lang === 'en' && slug && slugEn[slug]) || slug}`
  return `#/${appPaths[app]?.[lang]}`
}

/** Mantém o endereço em sincronia com a janela em primeiro plano, e abre a janela do endereço. */
export function useHashRouting(enabled: boolean) {
  useEffect(() => {
    if (!enabled) return
    const openFromHash = () => {
      const r = parseHash(location.hash)
      if (r) useWindows.getState().open(r.app, r.slug)
    }
    openFromHash()
    window.addEventListener('hashchange', openFromHash)
    const sync = () => {
      const top = topWindow(useWindows.getState().wins)
      const next = top ? hashFor(top.app, top.slug) : ''
      if (location.hash !== next && !(next === '' && location.hash === '')) {
        history.replaceState(null, '', next || location.pathname + location.search)
      }
    }
    const unsubWins = useWindows.subscribe(sync)
    const unsubLang = useSettings.subscribe(sync)
    return () => {
      window.removeEventListener('hashchange', openFromHash)
      unsubWins()
      unsubLang()
    }
  }, [enabled])
}

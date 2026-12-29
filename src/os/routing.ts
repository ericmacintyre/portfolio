import { useEffect } from 'react'
import { useWindows, topWindow, type AppId } from './windows'
import { useSettings } from './settings'
import { useUI, type ContactTab } from './ui'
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
// o Contato tem duas abas, cada uma com seu endereço
const schedulePath: L = { pt: 'agendar', en: 'schedule' }
const slugEn: Partial<Record<Project['slug'], string>> = {
  'fluxo-de-reinvestimento': 'reinvestment-flow',
  'criacao-de-consorcio': 'consorcio-flow',
  'garantia-do-fgc': 'fgc-guarantee-flow',
}

const pathToApp = Object.fromEntries(
  Object.entries(appPaths).flatMap(([k, v]) => [
    [v.pt, k],
    [v.en, k],
  ]),
) as Record<string, AppId>
// endereços antigos que já foram publicados
const oldPaths: Record<string, Project['slug']> = {
  'fluxo-de-criacao-de-consorcio': 'criacao-de-consorcio',
  'purchase-plan-flow': 'criacao-de-consorcio',
  'purchase-plan-creation': 'criacao-de-consorcio',
}
const pathToSlug = {
  ...oldPaths,
  ...Object.fromEntries(
  projects.flatMap((p) => [
    [p.slug, p.slug],
    [slugEn[p.slug] ?? p.slug, p.slug],
  ]),
),
} as Record<string, Project['slug']>

export function parseHash(hash: string): { app: AppId; slug?: Project['slug']; tab?: ContactTab } | null {
  const path = decodeURIComponent(hash.replace(/^#\/?/, '')).toLowerCase()
  if (!path) return null
  if (pathToSlug[path]) return { app: 'case', slug: pathToSlug[path] }
  if (path === schedulePath.pt || path === schedulePath.en) return { app: 'contact', tab: 'schedule' }
  const app = pathToApp[path]
  if (app === 'contact') return { app, tab: 'write' }
  return app ? { app } : null
}

function hashFor(app: AppId, slug?: Project['slug']) {
  const { lang } = useSettings.getState()
  if (app === 'case') return `#/${(lang === 'en' && slug && slugEn[slug]) || slug}`
  if (app === 'contact' && useUI.getState().contactTab === 'schedule') return `#/${schedulePath[lang]}`
  return `#/${appPaths[app]?.[lang]}`
}

/** Mantém o endereço em sincronia com a janela em primeiro plano, e abre a janela do endereço. */
export function useHashRouting(enabled: boolean) {
  useEffect(() => {
    if (!enabled) return
    const openFromHash = () => {
      const r = parseHash(location.hash)
      if (r?.tab) useUI.getState().setContactTab(r.tab)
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
    const unsubTab = useUI.subscribe((s, prev) => s.contactTab !== prev.contactTab && sync())
    const unsubLang = useSettings.subscribe(sync)
    return () => {
      window.removeEventListener('hashchange', openFromHash)
      unsubWins()
      unsubTab()
      unsubLang()
    }
  }, [enabled])
}

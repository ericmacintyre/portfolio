import { useEffect } from 'react'
import { useWindows, topWindow, windowId, type AppId } from './windows'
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

/** Lugar de cada endereço no histórico do navegador, para saber se a pessoa voltou ou avançou. */
type Spot = { i: number }
const spot = () => (history.state as Spot | null)?.i

/**
 * Mantém o endereço em sincronia com a janela em primeiro plano, e abre a janela do endereço.
 *
 * Cada janela que a pessoa abre vira uma parada no histórico: o voltar do navegador (e o gesto de
 * voltar do celular) fecha a janela da frente, em vez de sair do site. Trocar de idioma, de aba do
 * Contato ou de projeto na mesma janela só atualiza o endereço.
 */
export function useHashRouting(enabled: boolean) {
  useEffect(() => {
    if (!enabled) return
    const shown = () => Object.values(useWindows.getState().wins).filter((w) => !w.minimized)

    // endereços já visitados, na ordem; `at` é onde a pessoa está
    let at = spot() ?? 0
    const trail: string[] = []
    let count = 0
    /** o próximo popstate foi pedido por nós: não mexe nas janelas */
    let own = false
    /** as janelas estão mudando por causa do histórico: não cria parada nova */
    let applying = false

    const hashNow = () => {
      const top = topWindow(useWindows.getState().wins)
      return top ? hashFor(top.app, top.slug) : ''
    }
    const replace = (hash: string) => {
      trail[at] = hash
      history.replaceState({ i: at } satisfies Spot, '', hash || location.pathname + location.search)
    }

    const apply = () => {
      const r = parseHash(location.hash)
      const { wins, close, closeAll, open } = useWindows.getState()
      if (r?.tab) useUI.getState().setContactTab(r.tab)
      if (!r) return closeAll()
      const goal = wins[windowId(r.app, r.slug)]
      // voltar tira da frente o que foi aberto depois
      if (goal) for (const w of shown()) if (w.z > goal.z) close(w.id)
      open(r.app, r.slug)
    }
    const settle = () => {
      applying = true
      apply()
      applying = false
      count = shown().length
      replace(hashNow())
    }

    if (parseHash(location.hash)) settle()
    else replace(hashNow())
    count = shown().length

    const onPop = () => {
      const i = spot()
      // endereço digitado ou link: é uma parada nova, depois da atual
      at = i ?? at + 1
      if (i === undefined) trail.length = at
      if (own) {
        own = false
        if (location.hash !== hashNow()) replace(hashNow())
        return
      }
      settle()
    }

    const sync = () => {
      if (applying) return
      const next = hashNow()
      const n = shown().length
      const opened = n > count
      const closed = n < count
      count = n
      if (next === (trail[at] ?? '')) return
      // o que o próprio site abre ao carregar não conta como passo da pessoa
      const byPerson = navigator.userActivation?.hasBeenActive ?? true
      if (opened && byPerson) {
        at += 1
        trail.length = at
        trail[at] = next
        history.pushState({ i: at } satisfies Spot, '', next || location.pathname + location.search)
      } else if (closed && at > 0 && trail[at - 1] === next) {
        // fechar pela própria janela desfaz a parada, para o voltar não ficar com um passo morto
        own = true
        history.back()
      } else replace(next)
    }

    window.addEventListener('popstate', onPop)
    const unsubWins = useWindows.subscribe(sync)
    const unsubTab = useUI.subscribe((s, prev) => s.contactTab !== prev.contactTab && sync())
    const unsubLang = useSettings.subscribe(sync)
    return () => {
      window.removeEventListener('popstate', onPop)
      unsubWins()
      unsubTab()
      unsubLang()
    }
  }, [enabled])
}

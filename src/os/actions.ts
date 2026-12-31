import { launchFrom } from './launch'
import { startAbout, useWindows, windowId, type AppId } from './windows'
import type { Area, Project } from '../data/projects'
import { profile } from '../data/profile'
import { useUI, type ContactTab } from './ui'

export function openApp(app: AppId, slug?: Project['slug']) {
  // reaberta, a janela Projetos volta a mostrar tudo; se já está aberta, mantém o filtro
  if (app === 'projects' && !useWindows.getState().wins.projects) useUI.getState().setProjectFilter({ kind: 'all' })
  return useWindows.getState().open(app, slug)
}

/** No computador, o site abre só com o Sobre; os projetos ficam nas pastas e no widget. */
export function openStart() {
  const place = startAbout()
  useWindows.getState().open('about', undefined, place)
  // se o endereço já tinha aberto o Sobre no tamanho comum, ele vai para o lugar
  useWindows.getState().setRect('about', place)
}

/** Abre Projetos já filtrado por um campo (as pastas da tela inicial). */
export function openArea(area: Area) {
  useUI.getState().setProjectFilter({ kind: 'area', value: area, instant: true })
  return useWindows.getState().open('projects')
}

/** `from` é o elemento clicado: a janela cresce da capa que há nele. */
export function openProject(slug: Project['slug'], from?: Element | null) {
  launchFrom(windowId('case', slug), from)
  return openApp('case', slug)
}

/** Abre o Contato direto numa das abas. */
export function openContact(tab: ContactTab) {
  useUI.getState().setContactTab(tab)
  return openApp('contact')
}

export const links = {
  behance: profile.contact.behance,
  linkedin: profile.contact.linkedin,
  instagram: profile.contact.instagram,
} as const

/** Conversa no WhatsApp do Eric, com a primeira mensagem já escrita. */
export function whatsappHref(text: string) {
  return `${profile.contact.whatsapp}?text=${encodeURIComponent(text)}`
}

/**
 * Abre um endereço em outra aba. Preferir sempre um <a target="_blank">: o navegador pode bloquear
 * o window.open como pop-up, sem avisar. Se isso acontecer aqui, o endereço abre na mesma aba.
 */
export function openExternal(url: string) {
  // sem 'noopener' na chamada, porque com ele o retorno é sempre null e não dá para saber do bloqueio
  const tab = window.open(url, '_blank')
  if (tab) tab.opener = null
  else window.location.assign(url)
}

/** vCard para quem quiser salvar o Eric nos contatos. */
export function vcardHref() {
  const c = profile.contact
  const card = [
    'BEGIN:VCARD',
    'VERSION:3.0',
    `FN:${profile.fullName}`,
    'N:Macintyre;Eric;;;',
    `TITLE:${profile.role.pt}`,
    `EMAIL;TYPE=INTERNET:${c.email}`,
    `TEL;TYPE=CELL:${c.phoneHref.replace('tel:', '')}`,
    `URL:${c.behance}`,
    `URL:${c.linkedin}`,
    'END:VCARD',
  ].join('\r\n')
  return `data:text/vcard;charset=utf-8,${encodeURIComponent(card)}`
}

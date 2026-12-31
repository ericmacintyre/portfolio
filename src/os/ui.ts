import { create } from 'zustand'
import type { Area } from '../data/projects'

export type ContactTab = 'schedule' | 'write'

export type ProjectFilter = { kind: 'all' } | { kind: 'area'; value: Area; /** pasta da mesa: as capas voam dela, então a lista não se reorganiza */ instant?: boolean } | { kind: 'tool'; value: string }

type Toast = { id: number; title: string; body?: string }

type UI = {
  spotlight: boolean
  controlCenter: boolean
  booting: boolean
  /** aba aberta no Contato */
  contactTab: ContactTab
  /** filtro da janela Projetos */
  projectFilter: ProjectFilter
  toasts: Toast[]
  setProjectFilter: (v: ProjectFilter) => void
  setContactTab: (v: ContactTab) => void
  setSpotlight: (v: boolean) => void
  setControlCenter: (v: boolean) => void
  setBooting: (v: boolean) => void
  toast: (title: string, body?: string) => void
  dismiss: (id: number) => void
}

let nextId = 1

export const useUI = create<UI>()((set, get) => ({
  spotlight: false,
  controlCenter: false,
  // o boot inicial é a tela do index.html; este estado só liga no "Reiniciar…"
  booting: false,
  contactTab: 'schedule',
  projectFilter: { kind: 'all' },
  toasts: [],
  setProjectFilter: (projectFilter) => set({ projectFilter }),
  setContactTab: (contactTab) => set({ contactTab }),
  setSpotlight: (spotlight) => set({ spotlight, controlCenter: false }),
  setControlCenter: (controlCenter) => set({ controlCenter, spotlight: false }),
  setBooting: (booting) => set({ booting }),
  toast(title, body) {
    const id = nextId++
    set({ toasts: [...get().toasts.slice(-2), { id, title, body }] })
    window.setTimeout(() => get().dismiss(id), 3200)
  },
  dismiss: (id) => set({ toasts: get().toasts.filter((t) => t.id !== id) }),
}))

// Posição dos ícones do Dock, para a janela minimizada saber para onde encolher.
const dockSlots = new Map<string, HTMLElement>()

export function registerDockSlot(key: string, el: HTMLElement | null) {
  if (el) dockSlots.set(key, el)
  else dockSlots.delete(key)
}

export function dockSlotRect(key: string): DOMRect | undefined {
  return dockSlots.get(key)?.getBoundingClientRect()
}

export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    return false
  }
}

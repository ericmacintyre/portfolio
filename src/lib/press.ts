/**
 * Resposta ao clique, igual em todo botão: afunda enquanto o dedo está nele e volta com uma mola
 * curta. Usa a propriedade `scale`, que se soma ao `transform` de cada componente em vez de trocá-lo.
 * Ícones do Dock, da tela inicial, semáforo e itens de menu já têm a resposta deles; capas e cartões
 * são grandes demais para encolher.
 */
const SKIP = '.dock__btn, .tile, .traffic__btn, .menu__item, .menubar__item, .toast, [data-nopress]'
const TALLEST = 72

export function installPress() {
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)')
  document.addEventListener(
    'pointerdown',
    (e) => {
      if (e.button !== 0 || calm.matches) return
      const el = (e.target as Element).closest<HTMLElement>('button, a.btn, a.tool-btn')
      if (!el || el.matches(SKIP) || el.matches(':disabled') || el.offsetHeight > TALLEST) return
      // os largos encolhem menos em proporção, para o recuo parecer o mesmo
      const to = Math.max(0.95, 1 - 7 / el.offsetWidth)
      const down = el.animate({ scale: String(to) }, { duration: 90, easing: 'ease-out', fill: 'forwards' })
      const up = async () => {
        window.removeEventListener('pointerup', up)
        window.removeEventListener('pointercancel', up)
        // um toque rápido ainda chega ao fundo antes de voltar
        await down.finished.catch(() => {})
        el.animate({ scale: [String(to), '1'] }, { duration: 320, easing: 'cubic-bezier(0.34, 1.8, 0.64, 1)' })
        down.cancel()
      }
      window.addEventListener('pointerup', up)
      window.addEventListener('pointercancel', up)
    },
    { passive: true, capture: true },
  )
}

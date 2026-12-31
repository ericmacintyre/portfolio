import { useLayoutEffect, useRef } from 'react'
import './pill.css'

/**
 * A pílula que desliza até a opção escolhida. Usar em todo seletor em que as opções ficam lado a
 * lado: `ref` no contêiner, junto com a classe `pill`. A opção ativa é lida dos atributos ARIA,
 * então não há estado repetido; a posição é medida, então serve para larguras diferentes e para
 * opções empilhadas no celular.
 */
export function usePill<T extends HTMLElement>() {
  const ref = useRef<T>(null)
  const last = useRef<Element | null>(null)
  const size = useRef('')

  useLayoutEffect(() => {
    const box = ref.current
    if (!box) return
    const place = (slide: boolean) => {
      const on = box.querySelector<HTMLElement>(':scope > :is([aria-selected="true"], [aria-pressed="true"], [aria-checked="true"], [aria-current="true"])')
      if (!on) {
        box.removeAttribute('data-pill')
        last.current = null
        return
      }
      if (!on.offsetWidth) return
      // ao abrir e ao redimensionar, vai direto para o lugar; só desliza quando a escolha muda
      box.toggleAttribute('data-slide', slide)
      // guarda as quatro bordas: a que vai na frente chega antes, e a de trás alcança depois,
      // então a pílula estica no caminho e volta ao tamanho dela ao pousar
      const edges = {
        left: on.offsetLeft,
        right: box.clientWidth - on.offsetLeft - on.offsetWidth,
        top: on.offsetTop,
        bottom: box.clientHeight - on.offsetTop - on.offsetHeight,
      }
      for (const [side, value] of Object.entries(edges)) {
        const was = parseFloat(box.style.getPropertyValue(`--pill-${side}`))
        // a borda da frente é a que se aproxima do seu lado da caixa
        box.style.setProperty(`--pill-${side}-t`, value < was ? 'var(--pill-lead)' : 'var(--pill-trail)')
        box.style.setProperty(`--pill-${side}`, `${value}px`)
      }
      box.setAttribute('data-pill', '')
      last.current = on
    }
    const now = box.querySelector(':scope > :is([aria-selected="true"], [aria-pressed="true"], [aria-checked="true"], [aria-current="true"])')
    if (now !== last.current) place(last.current !== null)
    const ro = new ResizeObserver(() => {
      // o observador também avisa ao ser criado: sem mudança de tamanho, não interrompe o movimento
      const now = `${box.offsetWidth}x${box.offsetHeight}`
      if (now === size.current) return
      size.current = now
      place(false)
    })
    ro.observe(box)
    return () => ro.disconnect()
  })

  return ref
}

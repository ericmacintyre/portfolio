import { projects } from '../data/projects'
import { localKey, picture } from '../lib/images'
import { useSettings } from './settings'
import './coverFlight.css'

/**
 * Abertura do site, vinda do vídeo do portfólio: as capas dos projetos saltam do centro, abrem em
 * leque e voam para as pastas (no celular, para o ícone Projetos).
 *
 * Não é um passo a mais: a camada não recebe cliques, então o site já responde por baixo. Ao primeiro
 * clique, toque, rolagem ou tecla, as capas terminam depressa. Só passa uma vez por visita e não
 * passa com movimento reduzido.
 */
const KEY = 'ericmac.flight'
const TOTAL = 1500
const STAGGER = 55
/** Quando a pessoa começa a usar o site, o que falta passa nesta velocidade. */
const HURRY = 4

function firstTime() {
  try {
    const first = sessionStorage.getItem(KEY) !== '1'
    sessionStorage.setItem(KEY, '1')
    return first
  } catch {
    return true
  }
}

type Target = { el: HTMLElement; box: DOMRect }

/** Pasta do campo do projeto na mesa, ou o ícone Projetos no celular. */
function targetOf(area: string): Target | undefined {
  const el = document.querySelector<HTMLElement>(`[data-flight="${area}"]`) ?? document.querySelector<HTMLElement>('[data-flight="all"]')
  const icon = el?.querySelector('svg')
  return el && icon ? { el, box: icon.getBoundingClientRect() } : undefined
}

export async function playCoverFlight({ again = false } = {}) {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || document.hidden) return
  if (!firstTime() && !again) return

  const { lang } = useSettings.getState()
  const images = projects.map((p) => {
    const img = new Image()
    img.src = picture(localKey(p.cover.key, lang), 'thumb').img.src
    return img
  })
  // sem as capas prontas não há animação: melhor nada do que cartões vazios ou um site esperando
  const ready = await Promise.race([
    Promise.all(images.map((i) => i.decode())).then(() => true, () => false),
    new Promise<boolean>((r) => window.setTimeout(() => r(false), 700)),
  ])
  if (!ready) return

  const vw = window.innerWidth
  const vh = window.innerHeight
  const w = Math.min(vw * 0.4, vh * 0.3, 300)
  const h = w * 0.77
  const cx = vw / 2
  const cy = vh * 0.46
  const spread = Math.min(vw * 0.36, w * 2.3)

  const layer = document.createElement('div')
  layer.className = 'flight'
  layer.setAttribute('aria-hidden', 'true')
  const running: Animation[] = []
  const waiting = new Map<HTMLElement, number>()
  const landed = (el: HTMLElement) => {
    const left = (waiting.get(el) ?? 1) - 1
    waiting.set(el, left)
    el.classList.remove('is-waiting')
    el.querySelector('svg')?.animate(
      [{ transform: 'none' }, { transform: 'translateY(4%) scale(1.07, .95)' }, { transform: 'none' }],
      { duration: 260, easing: 'cubic-bezier(.3,1.4,.5,1)' },
    )
  }

  projects.forEach((p, i) => {
    const target = targetOf(p.area)
    if (!target) return
    const { el, box } = target
    waiting.set(el, (waiting.get(el) ?? 0) + 1)
    el.classList.add('is-waiting')

    const mid = (projects.length - 1) / 2
    const k = (i - mid) / mid
    const fan = { x: k * spread, y: Math.abs(k) ** 1.6 * h * 0.42 - (i % 2 ? h * 0.12 : 0), r: k * 14 }
    const end = { x: box.left + box.width / 2 - cx, y: box.top + box.height * 0.34 - cy, s: (box.width * 0.72) / w }

    // o x e o y têm curvas diferentes, e é isso que faz o caminho em arco
    const outer = document.createElement('div')
    const card = document.createElement('div')
    outer.className = 'flight__x'
    card.className = 'flight__card'
    outer.style.cssText = `left:${cx - w / 2}px;top:${cy - h / 2}px;width:${w}px;height:${h}px;z-index:${i + 1}`
    card.append(images[i])
    outer.append(card)
    layer.append(outer)

    const timing = { duration: TOTAL, delay: i * STAGGER, fill: 'both' as const }
    const burst = 'cubic-bezier(.16,1,.3,1)'
    running.push(
      outer.animate(
        [
          { transform: 'translateX(0)', easing: burst },
          { transform: `translateX(${fan.x}px)`, offset: 0.4, easing: 'linear' },
          { transform: `translateX(${fan.x * 1.03}px)`, offset: 0.52, easing: 'cubic-bezier(.5,0,.75,.6)' },
          { transform: `translateX(${end.x}px)` },
        ],
        timing,
      ),
    )
    const fly = card.animate(
      [
        { transform: 'translateY(24px) scale(.2) rotate(0deg)', opacity: 0, easing: burst },
        { opacity: 1, offset: 0.08, transform: `translateY(${fan.y * 0.3}px) scale(.45) rotate(${fan.r * 0.3}deg)`, easing: burst },
        { transform: `translateY(${fan.y}px) scale(1) rotate(${fan.r}deg)`, opacity: 1, offset: 0.4, easing: 'linear' },
        { transform: `translateY(${fan.y - 6}px) scale(1.01) rotate(${fan.r * 1.05}deg)`, opacity: 1, offset: 0.52, easing: 'cubic-bezier(.3,.1,.5,1)' },
        { transform: `translateY(${end.y}px) scale(${end.s * 1.25}) rotate(-3deg)`, opacity: 1, offset: 0.94 },
        { transform: `translateY(${end.y}px) scale(${end.s}) rotate(-3deg)`, opacity: 0 },
      ],
      timing,
    )
    running.push(fly)
    fly.finished.then(() => landed(el), () => el.classList.remove('is-waiting'))
  })

  if (!running.length) return
  document.body.append(layer)

  const hurry = () => running.forEach((a) => a.updatePlaybackRate(HURRY))
  const events = ['pointerdown', 'keydown', 'wheel', 'touchmove'] as const
  events.forEach((e) => window.addEventListener(e, hurry, { passive: true, once: true }))
  // os alvos mudam de lugar com a tela: nesse caso a abertura acaba na hora
  const stop = () => running.forEach((a) => a.finish())
  window.addEventListener('resize', stop, { once: true })

  await Promise.allSettled(running.map((a) => a.finished))
  events.forEach((e) => window.removeEventListener(e, hurry))
  window.removeEventListener('resize', stop)
  layer.remove()
}

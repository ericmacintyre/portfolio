import { Fragment, useEffect, useId, type ReactNode, type RefObject } from 'react'
import { useLang, type L } from '../i18n'
import { useReducedMotion } from '../os/settings'
import { Dotted } from '../lib/Dotted'
import { useShell } from '../os/Window'
import './ChatDemo.css'

// Peças comuns dos protótipos de conversa no WhatsApp. Todo protótipo novo parte daqui, para
// ter a mesma cara. O nome da empresa nunca aparece: é sempre `broker`.

export const broker: L = { pt: 'Corretora de investimentos', en: 'Investment broker' }

const ui = {
  title: { pt: 'Teste o fluxo.', en: 'Try the flow.' },
  glossary: { pt: 'Entenda os termos', en: 'Terms explained' },
  notesTitle: { pt: 'O que observar', en: 'What to look for' },
  sub: { pt: 'Conta comercial', en: 'Business account' },
  verified: { pt: 'Conta verificada', en: 'Verified account' },
  restart: { pt: 'Recomeçar conversa', en: 'Restart chat' },
  typing: { pt: 'Digitando…', en: 'Typing…' },
} satisfies Record<string, L>

/**
 * Texto ao lado, aparelho, botão de recomeçar e o aviso de simulação. Fluxos com etapas passam o
 * seletor em `top` e a explicação da etapa aberta em `about`.
 */
export function DemoStage({ lead, notes, notice, glossary, top, about, onRestart, children }: { lead: L; notes: L[]; notice: L; glossary?: [string | L, L][]; top?: ReactNode; about?: { title: L; text: L; from: number }; onRestart: () => void; children: ReactNode }) {
  const lang = useLang()
  const { mobile } = useShell()
  const intro = (
    <>
      <h2 id="demo-title" className="eyebrow case__h">
        <Dotted>{ui.title[lang]}</Dotted>
      </h2>
      <p className="demo__lead">{lead[lang]}</p>
    </>
  )
  return (
    <section className={`demo${top ? ' demo--stages' : ''}`} aria-labelledby="demo-title">
      {(top || mobile) && (
        <div className="demo__top">
          {intro}
          {top}
          {about && (
            <p key={about.title.en} id="demo-panel" role="tabpanel" aria-label={about.title[lang]} className="demo__lead slide-in" style={{ ['--from' as string]: `${about.from * 1.25}rem` }}>
              {about.text[lang]}
            </p>
          )}
        </div>
      )}
      <div className="demo__side">
        {!top && !mobile && intro}
        <h3>{ui.notesTitle[lang]}</h3>
        <ol key={about?.title.en} className={about ? 'slide-in' : undefined} style={{ ['--from' as string]: `${(about?.from ?? 0) * 1.25}rem` }}>
          {notes.map((n) => (
            <li key={n.en}>{n[lang]}</li>
          ))}
        </ol>
        {glossary && (
          <details className="demo__terms" open={!mobile}>
            <summary>{ui.glossary[lang]}</summary>
            <dl>
              {glossary.map(([term, text]) => (
                <div key={text.en}>
                  <dt>{typeof term === 'string' ? term : term[lang]}</dt>
                  <dd>{text[lang]}</dd>
                </div>
              ))}
            </dl>
          </details>
        )}
      </div>

      <figure className="demo__stage">
        {children}
        <button type="button" className="demo__restart" onClick={onRestart}>
          <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8a5 5 0 1 0 1.5-3.5M3 2.5v2.7h2.7" /></svg>
          {ui.restart[lang]}
        </button>
        <figcaption>{notice[lang]}</figcaption>
      </figure>
    </section>
  )
}

export function ChatBar({ typing, inert }: { typing: boolean; inert?: boolean }) {
  const lang = useLang()
  return (
    <header className="chat__bar" inert={inert}>
      <svg className="chat__ic chat__back" viewBox="0 0 24 24" aria-hidden="true"><path d="M14.5 5l-7 7 7 7" /></svg>
      <span className="chat__avatar" aria-hidden="true">
        <svg viewBox="0 0 24 24"><path d="M4 17l5-5 4 3 7-8M15 7h5v5" /></svg>
      </span>
      <span className="chat__who">
        <strong>
          {broker[lang]}
          <svg viewBox="0 0 24 24" role="img" aria-label={ui.verified[lang]}>
            <path fill="#0a8dff" d="M12 1l2.7 2.3 3.5-.3 1.1 3.3 3 1.9-.9 3.4.9 3.4-3 1.9-1.1 3.3-3.5-.3L12 22.2l-2.7-2.3-3.5.3-1.1-3.3-3-1.9.9-3.4-.9-3.4 3-1.9L5.8 3l3.5.3z" />
            <path d="M7.5 12l3 3 6-6.3" fill="none" stroke="#fff" strokeWidth="2.2" />
          </svg>
        </strong>
        <small>{typing ? ui.typing[lang] : ui.sub[lang]}</small>
      </span>
    </header>
  )
}

/** Botão de resposta rápida, dentro das mensagens. */
export function Reply({ text, about, disabled, onClick, list, link }: { text: L; about?: string; disabled: boolean; onClick: () => void; list?: boolean; link?: boolean }) {
  const lang = useLang()
  return (
    <button type="button" className="chat__reply" disabled={disabled} onClick={onClick} aria-haspopup={list ? 'dialog' : undefined}>
      <svg viewBox="0 0 20 16" aria-hidden="true">
        <path d={link ? 'M11 2h6v6M17 2L9 10M8 3H4v11h11v-4' : list ? 'M2 3h.01M2 8h.01M2 13h.01M6.5 3H18M6.5 8H18M6.5 13H18' : 'M8 2.5L2.5 7.5 8 12.5M3 7.5h9c3.5 0 5.5 1.5 5.5 6'} strokeLinecap={list ? 'round' : undefined} />
      </svg>
      {text[lang]}
      {about && <span className="sr-only"> {about}</span>}
    </button>
  )
}

/**
 * Imagem das notificações ativas, na identidade visual do portfólio: fundo grafite, um desenho que
 * ocupa a cena e sai pela borda, degradê roxo e um único ponto claro. O desenho muda conforme a
 * mensagem. Quebras de linha do título vão no próprio texto (\n).
 */
export function NoticeArt({ title, text, art }: { title: L; text: L; art: 'curve' | 'trail' | 'shield' | 'waves' }) {
  const lang = useLang()
  const id = useId()
  const line = `url(#${id}l)`
  const fill = `url(#${id}f)`
  const edge = `url(#${id}e)`
  const dot = (cx: number, cy: number) => <circle cx={cx} cy={cy} r="9" fill="#f5f8e1" />
  const path = art === 'curve' ? 'M0 172H158C250 172 262 92 336 62' : 'M-4 160C40 160 52 182 92 182S150 128 190 128 230 158 262 140 292 70 334 62'
  return (
    <div className="chat__banner">
      <svg viewBox="0 0 320 198" fill="none" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <defs>
          <linearGradient id={`${id}l`} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="320" y2="0">
            <stop offset="0" stopColor="#7a3cff" stopOpacity="0" />
            <stop offset=".45" stopColor="#7a3cff" />
            <stop offset="1" stopColor="#d9c6ff" />
          </linearGradient>
          {art === 'shield' ? (
            <linearGradient id={`${id}f`} gradientUnits="userSpaceOnUse" x1="300" y1="60" x2="220" y2="210">
              <stop offset="0" stopColor="#7a3cff" stopOpacity=".75" />
              <stop offset="1" stopColor="#4f09bc" stopOpacity=".05" />
            </linearGradient>
          ) : (
            <linearGradient id={`${id}f`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#7a3cff" stopOpacity=".62" />
              <stop offset="1" stopColor="#4f09bc" stopOpacity="0" />
            </linearGradient>
          )}
          {art === 'shield' && (
            <linearGradient id={`${id}e`} gradientUnits="userSpaceOnUse" x1="210" y1="0" x2="320" y2="0">
              <stop offset="0" stopColor="#8f5cff" />
              <stop offset="1" stopColor="#e0d0ff" />
            </linearGradient>
          )}
          {art === 'waves' && (
            <radialGradient id={`${id}e`} gradientUnits="userSpaceOnUse" cx="246" cy="198" r="170">
              <stop offset="0" stopColor="#d9c6ff" />
              <stop offset=".45" stopColor="#7a3cff" />
              <stop offset="1" stopColor="#7a3cff" stopOpacity="0" />
            </radialGradient>
          )}
        </defs>
        {(art === 'curve' || art === 'trail') && (
          <>
            <path d={`${path}V200H-4z`} fill={fill} />
            <path d={path} stroke={line} />
          </>
        )}
        {art === 'curve' && dot(158, 172)}
        {/* a trilha do passo a passo: três paradas, todas em cima da linha */}
        {art === 'trail' && (
          <>
            <circle cx="190" cy="128" r="10" fill="#1c1430" stroke="#b794ff" strokeWidth="4" />
            <circle cx="294.25" cy="97.25" r="10" fill="#1c1430" stroke="#d9c6ff" strokeWidth="4" />
            {dot(92, 182)}
          </>
        )}
        {/* o pedido aberto: o contorno do escudo tem uma abertura, e o ponto está nela */}
        {art === 'shield' && (
          <>
            <path d="M262 66C286 80 312 86 342 88V210H200C188 192 182 172 182 150V88C212 86 238 80 262 66z" fill={fill} />
            <path d="M182 122V150C182 172 188 192 200 210" stroke={line} />
            <path d="M216 83C232 80 247 75 262 66C286 80 312 86 342 88" stroke={edge} />
            {dot(186, 94)}
          </>
        )}
        {/* o valor que caiu na conta: as ondas a partir dele */}
        {art === 'waves' && (
          <>
            <g stroke={edge}>
              <circle cx="246" cy="200" r="34" fill="#7a3cff" fillOpacity=".5" />
              <circle cx="246" cy="200" r="64" strokeOpacity=".85" />
              <circle cx="246" cy="200" r="92" strokeOpacity=".55" />
            </g>
            {dot(246, 136)}
          </>
        )}
      </svg>
      <p className="chat__banner-big">{title[lang]}</p>
      <p className="chat__banner-low">{text[lang]}</p>
    </div>
  )
}

/** Hora da mensagem; `read` mostra os dois tiques azuis de lida. */
export function Time({ read }: { read?: boolean }) {
  return (
    <span className="chat__time" aria-hidden="true">
      9:41
      {read && <svg viewBox="0 0 18 11"><path d="M1 6l3.5 3.5L11 2M7.5 8.5l1 1L15.5 2" /></svg>}
    </span>
  )
}

export function Typing() {
  return (
    <div className="chat__msg chat__typing" aria-hidden="true">
      <i />
      <i />
      <i />
    </div>
  )
}

/** `**trecho**` vira negrito, como no WhatsApp. */
export function Rich({ children }: { children: string }) {
  return children.split('**').map((s, i) => (i % 2 ? <strong key={i}>{s}</strong> : <Fragment key={i}>{s}</Fragment>))
}

/**
 * Rola só a conversa, nunca a página do case: a resposta do cliente vai para o topo e,
 * se o que veio depois não couber, desce até o fim, como no WhatsApp.
 */
export function useFollow(log: RefObject<HTMLDivElement | null>, moved: boolean, msgs: unknown[], typing: boolean) {
  const reduced = useReducedMotion()
  useEffect(() => {
    const el = log.current
    if (!el || !moved) return
    const mine = el.querySelectorAll<HTMLElement>('.chat__msg--user')
    const last = mine[mine.length - 1]
    const end = el.querySelector<HTMLElement>('.chat__pad')
    if (!last || !end) return
    const top = Math.max(last.offsetTop - 12, end.offsetTop - el.clientHeight + 4)
    el.scrollTo({ top, behavior: reduced ? 'auto' : 'smooth' })
  }, [log, moved, msgs, typing, reduced])
}

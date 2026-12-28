import { useEffect, useRef, useState, type ReactNode } from 'react'
import { useLang, type L } from '../i18n'
import { useReducedMotion } from '../os/settings'
import { Dotted } from '../lib/Dotted'
import { Carousel } from './Carousel'
import { IPhone } from './IPhone'
import { Platform } from './Platform'
import { offers, ui, type Offer } from './chatDemoData'
import './ChatDemo.css'

const notes: L[] = [
  { pt: 'O aviso explica o que aconteceu antes de oferecer qualquer coisa.', en: 'The notice explains what happened before offering anything.' },
  { pt: 'Os cartões mostram os mesmos dados no mesmo lugar, para comparar rápido.', en: 'Cards show the same data in the same place, for quick comparison.' },
  { pt: 'Em cada etapa dá para avançar ou recusar, sempre com um toque.', en: 'At every step customers can move on or decline, always with one tap.' },
  { pt: '“Investir agora” leva à plataforma: as condições do produto aparecem antes do valor.', en: '“Invest now” leads to the platform: the product’s conditions come before the amount.' },
]

type Action = 'yes' | 'no' | 'end' | `details:${number}` | `invest:${number}`
type Msg =
  | { kind: 'user'; text: L; quote: L }
  | { kind: 'notice' }
  | { kind: 'text'; text: L }
  | { kind: 'offers' }
  | { kind: 'details'; offer: number }
  | { kind: 'next'; offer: number }
  | { kind: 'end' }

const start: Msg[] = [{ kind: 'notice' }]

function reply(a: Action): Msg[] {
  if (a === 'yes') return [{ kind: 'text', text: ui.offersMsg }, { kind: 'offers' }]
  if (a.startsWith('details:')) {
    const offer = Number(a.slice(8))
    return [{ kind: 'text', text: ui.detailsMsg }, { kind: 'details', offer }, { kind: 'next', offer }]
  }
  return [{ kind: 'end' }]
}

export function ChatDemo() {
  const lang = useLang()
  const reduced = useReducedMotion()
  const [msgs, setMsgs] = useState<Msg[]>(start)
  // como no WhatsApp: só o botão já tocado apaga, os outros continuam valendo
  const [used, setUsed] = useState<string[]>([])
  // produto levado para a plataforma; null enquanto a pessoa está na conversa
  const [platform, setPlatform] = useState<number | null>(null)
  const [typing, setTyping] = useState(false)
  const log = useRef<HTMLDivElement>(null)
  const timer = useRef(0)

  useEffect(() => () => window.clearTimeout(timer.current), [])

  // rola só a conversa, nunca a página do case: a resposta do cliente vai para o topo e,
  // se o que veio depois não couber, desce até o fim, como no WhatsApp
  useEffect(() => {
    const el = log.current
    if (!el || msgs.length === 1) return
    const mine = el.querySelectorAll<HTMLElement>('.chat__msg--user')
    const last = mine[mine.length - 1]
    const end = el.querySelector<HTMLElement>('.chat__pad')
    if (!last || !end) return
    const top = Math.max(last.offsetTop - 12, end.offsetTop - el.clientHeight + 4)
    el.scrollTo({ top, behavior: reduced ? 'auto' : 'smooth' })
  }, [msgs, typing, reduced])

  function act(id: string, a: Action, text: L, quote: L) {
    if (typing) return
    setMsgs((m) => [...m, { kind: 'user', text, quote }])
    setUsed((u) => [...u, id])
    setTyping(true)
    // o foco sai do botão que acabou de ser desativado e fica na conversa
    log.current?.focus({ preventScroll: true })
    timer.current = window.setTimeout(
      () => {
        setTyping(false)
        if (a.startsWith('invest:')) setPlatform(Number(a.slice(7)))
        else setMsgs((m) => [...m, ...reply(a)])
      },
      reduced ? 0 : 900,
    )
  }

  function restart() {
    window.clearTimeout(timer.current)
    setTyping(false)
    setMsgs(start)
    setUsed([])
    setPlatform(null)
    log.current?.scrollTo({ top: 0 })
  }

  const answered = msgs.length > 1

  const button = (id: string, a: Action, text: L, quote: L, about?: string): ReactNode => (
    <button type="button" className="chat__reply" disabled={typing || used.includes(id)} onClick={() => act(id, a, text, quote)}>
      <svg viewBox="0 0 20 16" aria-hidden="true"><path d="M8 2.5L2.5 7.5 8 12.5M3 7.5h9c3.5 0 5.5 1.5 5.5 6" /></svg>
      {text[lang]}
      {about && <span className="sr-only"> {about}</span>}
    </button>
  )

  return (
    <section className="demo" aria-labelledby="demo-title">
      <div className="demo__side">
        <h2 id="demo-title" className="eyebrow case__h">
          <Dotted>{ui.title[lang]}</Dotted>
        </h2>
        <p className="demo__lead">{ui.lead[lang]}</p>
        <h3>{ui.notesTitle[lang]}</h3>
        <ol>
          {notes.map((n) => (
            <li key={n.en}>{n[lang]}</li>
          ))}
        </ol>
      </div>

      <figure className="demo__stage">
        <IPhone>
          <div className="chat">
          <header className="chat__bar" inert={platform !== null}>
            <svg className="chat__ic chat__back" viewBox="0 0 24 24" aria-hidden="true"><path d="M14.5 5l-7 7 7 7" /></svg>
            <span className="chat__avatar" aria-hidden="true">
              <svg viewBox="0 0 24 24"><path d="M4 17l5-5 4 3 7-8M15 7h5v5" /></svg>
            </span>
            <span className="chat__who">
              <strong>
                {ui.broker[lang]}
                <svg viewBox="0 0 24 24" role="img" aria-label={ui.verified[lang]}>
                  <path fill="#0a8dff" d="M12 1l2.7 2.3 3.5-.3 1.1 3.3 3 1.9-.9 3.4.9 3.4-3 1.9-1.1 3.3-3.5-.3L12 22.2l-2.7-2.3-3.5.3-1.1-3.3-3-1.9.9-3.4-.9-3.4 3-1.9L5.8 3l3.5.3z" />
                  <path d="M7.5 12l3 3 6-6.3" fill="none" stroke="#fff" strokeWidth="2.2" />
                </svg>
              </strong>
              <small>{typing ? ui.typing[lang] : ui.sub[lang]}</small>
            </span>
          </header>

          {platform !== null && <Platform first={platform} onBack={() => setPlatform(null)} onRestart={restart} />}

          <div className="chat__log" inert={platform !== null} ref={log} role="log" tabIndex={0} aria-label={ui.log[lang]}>
            <p className="chat__day">{ui.today[lang]}</p>
            {msgs.map((m, i) => {
              switch (m.kind) {
                case 'user':
                  return (
                    <div key={i} className="chat__msg chat__msg--user">
                      <p className="chat__quote">
                        <strong>{ui.broker[lang]}</strong>
                        <span>{m.quote[lang]}</span>
                      </p>
                      <p>{m.text[lang]}</p>
                      <Time read />
                    </div>
                  )
                case 'notice':
                  return (
                    <div key={i} className="chat__msg chat__msg--actions">
                      <Banner />
                      <Notice />
                      <Time />
                      {button('yes', 'yes', ui.yes, ui.matured)}
                      {button('no', 'no', ui.no, ui.matured)}
                    </div>
                  )
                case 'text':
                  return (
                    <div key={i} className="chat__msg">
                      <p>{m.text[lang]}</p>
                      <Time />
                    </div>
                  )
                case 'offers':
                  return (
                    <Carousel key={i} label={ui.offersLabel[lang]}>
                      {offers.map((o, n) => (
                        <li key={o.name.pt} className="chat__card">
                          <OfferArt o={o} />
                          <p>💰 {ui.asset[lang]}: {o.name[lang]}</p>
                          <p>📈 <strong>{ui.gross[lang]}: {o.rate[lang]}</strong></p>
                          <p>➡️ {ui.minimum[lang]}: {o.min[lang]}</p>
                          {button(`d${i}-${n}`, `details:${n}`, ui.details, o.name, o.name[lang])}
                          {button(`i${i}-${n}`, `invest:${n}`, ui.invest, o.name, o.name[lang])}
                        </li>
                      ))}
                    </Carousel>
                  )
                case 'details':
                  return <Details key={i} o={offers[m.offer]} />
                case 'next':
                  return (
                    <div key={i} className="chat__msg chat__msg--actions">
                      <p>
                        <strong>{ui.next[lang]}</strong>
                      </p>
                      {button(`ni${i}`, `invest:${m.offer}`, ui.invest, ui.next)}
                      {button(`nn${i}`, 'end', ui.notInterested, ui.next)}
                    </div>
                  )
                case 'end':
                  return (
                    <p key={i} className="chat__end">
                      {ui.end[lang]}
                    </p>
                  )
              }
            })}
            {typing && (
              <div className="chat__msg chat__typing" aria-hidden="true">
                <i />
                <i />
                <i />
              </div>
            )}
            {/* espaço para a última resposta poder subir até o topo */}
            {answered && <div className="chat__pad" aria-hidden="true" />}
          </div>

          {/* só cenário: a conversa anda pelos botões das mensagens */}
          <div className="chat__input" aria-hidden="true">
            <svg className="chat__ic" viewBox="0 0 24 24"><path d="M12 4v16M4 12h16" /></svg>
            <span>
              <svg className="chat__ic" viewBox="0 0 24 24"><path d="M20 13a8 8 0 1 1 0-2v5c-2 0-4 2-4 4M8.5 14c1.5 2 5 2 6.5 0M9 9.5h.01M15 9.5h.01" /></svg>
            </span>
            <svg className="chat__ic" viewBox="0 0 24 24"><path d="M3 8h4l2-3h6l2 3h4v11H3z" /><circle cx="12" cy="13" r="3.6" /></svg>
            <svg className="chat__ic" viewBox="0 0 24 24"><rect x="9" y="3" width="6" height="11" rx="3" /><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3" /></svg>
          </div>
          </div>
        </IPhone>
        <button type="button" className="demo__restart" onClick={restart}>
          <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8a5 5 0 1 0 1.5-3.5M3 2.5v2.700h2.700" /></svg>
          {ui.restart[lang]}
        </button>
        <figcaption>{ui.notice[lang]}</figcaption>
      </figure>
    </section>
  )
}

/** Hora da mensagem; `read` mostra os dois tiques azuis de lida. */
function Time({ read }: { read?: boolean }) {
  return (
    <span className="chat__time" aria-hidden="true">
      9:41
      {read && <svg viewBox="0 0 18 11"><path d="M1 6l3.5 3.5L11 2M7.5 8.5l1 1L15.5 2" /></svg>}
    </span>
  )
}

function Banner() {
  const lang = useLang()
  const pt = lang === 'pt'
  return (
    <div className="chat__banner">
      <svg viewBox="0 0 300 300" aria-hidden="true">
        <defs>
          <linearGradient id="demo-arrow" x1="0" x2="1">
            <stop offset="0" stopColor="#a31a1a" stopOpacity="0" />
            <stop offset=".28" stopColor="#a31a1a" />
          </linearGradient>
        </defs>
        <path d="M22 130L88 190 155 121 254 220M256 138v82h-78" fill="none" stroke="url(#demo-arrow)" strokeWidth="19" />
      </svg>
      <p className="chat__banner-big">{pt ? '+4 BILHÕES DE REAIS' : 'OVER R$4 BILLION'}</p>
      <p className="chat__banner-mid">{pt ? 'É o valor que fica parado na conta dos brasileiros.*' : 'That’s how much sits idle in Brazilians’ accounts.*'}</p>
      <p className="chat__banner-low">
        {pt ? 'Não perca a chance de fazer seu dinheiro render! ' : 'Don’t miss the chance to make your money grow! '}
        <strong>{pt ? 'Reinvista já.' : 'Reinvest now.'}</strong>
      </p>
      <small>
        {pt
          ? '*Segundo o Banco Central (out/2026), R$ 4,62 bilhões de pessoas físicas permanecem esquecidos no sistema financeiro.'
          : '*According to Brazil’s Central Bank (Oct 2026), R$4.62 billion belonging to individuals remains forgotten in the financial system.'}
      </small>
    </div>
  )
}

function Notice() {
  const lang = useLang()
  return (
    <div className="chat__notice">
      <p>
        <strong>{ui.matured[lang]}</strong>
      </p>
      {lang === 'pt' ? (
        <>
          <p>
            Com isso, <strong>seu dinheiro para de render.</strong> Não perca a oportunidade de <strong>rentabilizar seu patrimônio</strong> com nossas{' '}
            <strong>melhores rentabilidades do momento!</strong>
          </p>
          <p>👉 Quer conhecê-las?</p>
        </>
      ) : (
        <>
          <p>
            That means <strong>your money stops earning.</strong> Don’t miss the opportunity to <strong>grow your wealth</strong> with our{' '}
            <strong>best rates right now!</strong>
          </p>
          <p>👉 Want to see them?</p>
        </>
      )}
    </div>
  )
}

function OfferArt({ o }: { o: Offer }) {
  const lang = useLang()
  const cells: [L, L][] = [
    [ui.rate, o.rate],
    [ui.liq, ui.liqV],
    [ui.index, o.index],
    [ui.due, o.due],
  ]
  return (
    <div className="chat__art">
      <strong>{o.name[lang]}</strong>
      <dl>
        {cells.map(([k, v]) => (
          <div key={k.en}>
            <dt>{k[lang]}:</dt> <dd>{v[lang]}</dd>
          </div>
        ))}
      </dl>
      <p>
        <span>{o.tag[lang]}</span>
        <span>{lang === 'pt' ? `Risco ${o.risk.pt}` : `${o.risk.en} risk`}</span>
      </p>
    </div>
  )
}

function Details({ o }: { o: Offer }) {
  const lang = useLang()
  const rows: [string, L, L][] = [
    ['🖊️', ui.dName, o.name],
    ['📈', ui.dGross, o.rate],
    ['📅', ui.dLock, o.due],
    ['📅', ui.dDue, o.due],
    ['💰', ui.dMin, o.min],
    ['🛡️', ui.dRisk, o.risk],
  ]
  return (
    <div className="chat__msg chat__details">
      {rows.map(([icon, k, v]) => (
        <p key={k.en}>
          <span aria-hidden="true">{icon}</span> <strong>{k[lang]}</strong>: {v[lang]}
        </p>
      ))}
      <Time />
    </div>
  )
}

import { useEffect, useRef, useState, type ReactNode } from 'react'
import { useLang, type L } from '../i18n'
import { useReducedMotion } from '../os/settings'
import { Carousel } from './Carousel'
import { IPhone } from './IPhone'
import { Platform } from './Platform'
import { glossary, offers, ui, type Offer } from './chatDemoData'
import { broker, ChatBar, DemoStage, Reply, Time, Typing, useFollow } from './chat'

const notes: L[] = [
  { pt: 'O aviso explica o que aconteceu antes de oferecer qualquer coisa.', en: 'The notice explains what happened before offering anything.' },
  { pt: 'Os cartões mostram os mesmos dados no mesmo lugar, para comparar rápido.', en: 'Cards show the same data in the same place, for quick comparison.' },
  { pt: 'Na conversa, dá para avançar ou recusar com um toque. Só o valor, no fim, é digitado.', en: 'In the chat, customers move on or decline with one tap. Only the amount, at the end, is typed.' },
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

  useFollow(log, msgs.length > 1, msgs, typing)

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
    <Reply text={text} about={about} disabled={typing || used.includes(id)} onClick={() => act(id, a, text, quote)} />
  )

  return (
    <DemoStage lead={ui.lead} notes={notes} notice={ui.notice} glossary={glossary} onRestart={restart}>
        <IPhone>
          <div className="chat">
          <ChatBar typing={typing} inert={platform !== null} />

          {platform !== null && <Platform offers={offers} first={platform} onBack={() => setPlatform(null)} onRestart={restart} />}

          <div className="chat__log" inert={platform !== null} ref={log} role="log" tabIndex={0} aria-label={ui.log[lang]}>
            <p className="chat__day">{ui.today[lang]}</p>
            {msgs.map((m, i) => {
              switch (m.kind) {
                case 'user':
                  return (
                    <div key={i} className="chat__msg chat__msg--user">
                      <p className="chat__quote">
                        <strong>{broker[lang]}</strong>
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
            {typing && <Typing />}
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
    </DemoStage>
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

export function OfferArt({ o }: { o: Offer }) {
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

export function Details({ o }: { o: Offer }) {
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

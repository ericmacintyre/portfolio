import { useEffect, useRef, useState } from 'react'
import { useLang, type L } from '../i18n'
import { useReducedMotion } from '../os/settings'
import { Dotted } from '../lib/Dotted'
import './ChatDemo.css'

// Simulação do fluxo de reinvestimento. TUDO aqui é fictício: a corretora, os
// produtos, as taxas, as datas e os valores. Não trocar por dados reais.

const ui = {
  title: { pt: 'teste o fluxo.', en: 'try the flow.' },
  lead: { pt: 'Toque nos botões da conversa, como o cliente faria.', en: 'Tap the buttons in the chat, as a customer would.' },
  notesTitle: { pt: 'O que observar', en: 'What to look for' },
  broker: { pt: 'Corretora Laranjeira', en: 'Laranjeira Broker' },
  sub: { pt: 'empresa fictícia', en: 'fictional company' },
  restart: { pt: 'Recomeçar', en: 'Restart' },
  log: { pt: 'Conversa simulada', en: 'Simulated chat' },
  typing: { pt: 'digitando…', en: 'typing…' },
  offers: { pt: 'Opções de investimento', en: 'Investment options' },
  notice: {
    pt: 'Simulação com marca, produtos, taxas e valores fictícios. Não é oferta de investimento.',
    en: 'Simulation with a fictional brand, products, rates and amounts. Not an investment offer.',
  },
  bannerTop: { pt: 'Seu investimento venceu', en: 'Your investment has matured' },
  bannerBig: { pt: 'hora de escolher o próximo.', en: 'time to pick the next one.' },
  hello: {
    pt: 'Oi, Marina! O valor já está na sua conta e, por enquanto, parado. Quer ver onde ele pode voltar a render?',
    en: 'Hi, Marina! The money is back in your account and, for now, sitting still. Want to see where it could start earning again?',
  },
  see: { pt: 'Ver opções', en: 'See options' },
  no: { pt: 'Agora não', en: 'Not now' },
  offersMsg: { pt: 'Separei três opções de renda fixa. Arraste para o lado para comparar.', en: 'Here are three fixed-income options. Swipe sideways to compare.' },
  details: { pt: 'Ver detalhes', en: 'See details' },
  invest: { pt: 'Investir', en: 'Invest' },
  others: { pt: 'Ver outras opções', en: 'See other options' },
  next: { pt: 'O que você prefere fazer?', en: 'What would you like to do?' },
  bye: { pt: 'Tudo bem, sem pressa. Quando quiser rever as opções, é só tocar aqui.', en: 'No problem, take your time. Whenever you want to see the options again, just tap here.' },
  end: {
    pt: 'Tudo certo! O próximo passo seria revisar e confirmar. A simulação termina aqui.',
    en: 'All set! The next step would be to review and confirm. The simulation ends here.',
  },
  rate: { pt: 'Rentabilidade', en: 'Return' },
  due: { pt: 'Vencimento', en: 'Maturity' },
  min: { pt: 'Aplicação mínima', en: 'Minimum amount' },
  risk: { pt: 'Risco', en: 'Risk' },
  liq: { pt: 'Resgate', en: 'Redemption' },
  liqV: { pt: 'no vencimento', en: 'at maturity' },
} satisfies Record<string, L>

const notes: L[] = [
  { pt: 'O aviso explica o que aconteceu antes de oferecer qualquer coisa.', en: 'The notice explains what happened before offering anything.' },
  { pt: 'Os cartões repetem a mesma ordem de dados, para comparar rápido.', en: 'Cards repeat the same data order, for quick comparison.' },
  { pt: 'Depois dos detalhes, dá para investir ou voltar às opções.', en: 'After the details, customers can invest or go back to the options.' },
]

type Offer = { name: string; rate: L; due: L; min: L; risk: L; tag: L }
const offers: Offer[] = [
  {
    name: 'CDB Banco Maré',
    rate: { pt: '108% do CDI', en: '108% of CDI' },
    due: { pt: 'março de 2029', en: 'March 2029' },
    min: { pt: 'R$ 500', en: 'R$500' },
    risk: { pt: 'baixo', en: 'low' },
    tag: { pt: 'cobertura do FGC', en: 'FGC protection' },
  },
  {
    name: 'LCI Banco Serra Alta',
    rate: { pt: '10% ao ano', en: '10% a year' },
    due: { pt: 'junho de 2028', en: 'June 2028' },
    min: { pt: 'R$ 1.000', en: 'R$1,000' },
    risk: { pt: 'baixo', en: 'low' },
    tag: { pt: 'isento de IR', en: 'income-tax free' },
  },
  {
    name: 'CRA Vale do Ipê',
    rate: { pt: 'IPCA + 6% ao ano', en: 'IPCA + 6% a year' },
    due: { pt: 'setembro de 2031', en: 'September 2031' },
    min: { pt: 'R$ 2.000', en: 'R$2,000' },
    risk: { pt: 'médio', en: 'medium' },
    tag: { pt: 'isento de IR', en: 'income-tax free' },
  },
]

type Action = 'see' | 'no' | `details:${number}` | `invest:${number}`
type Msg =
  | { kind: 'user'; text: string }
  | { kind: 'text'; text: L; banner?: true; actions?: { label: L; do: Action }[] }
  | { kind: 'offers' }
  | { kind: 'details'; offer: number }

const start: Msg[] = [
  { kind: 'text', text: ui.hello, banner: true, actions: [{ label: ui.see, do: 'see' }, { label: ui.no, do: 'no' }] },
]

function reply(a: Action): Msg[] {
  if (a === 'see') return [{ kind: 'text', text: ui.offersMsg }, { kind: 'offers' }]
  if (a === 'no') return [{ kind: 'text', text: ui.bye, actions: [{ label: ui.see, do: 'see' }] }]
  const [what, n] = a.split(':')
  const i = Number(n)
  if (what === 'details')
    return [
      { kind: 'details', offer: i },
      { kind: 'text', text: ui.next, actions: [{ label: ui.invest, do: `invest:${i}` }, { label: ui.others, do: 'see' }, { label: ui.no, do: 'no' }] },
    ]
  return [{ kind: 'text', text: ui.end }]
}

export function ChatDemo() {
  const lang = useLang()
  const reduced = useReducedMotion()
  const [msgs, setMsgs] = useState<Msg[]>(start)
  const [typing, setTyping] = useState(false)
  const log = useRef<HTMLDivElement>(null)
  const timer = useRef(0)

  useEffect(() => () => window.clearTimeout(timer.current), [])

  // rola só a conversa, nunca a página do case; a resposta do cliente fica no topo
  useEffect(() => {
    const el = log.current
    if (!el || msgs.length === 1) return
    const mine = el.querySelectorAll<HTMLElement>('.chat__msg--user')
    const last = mine[mine.length - 1]
    if (last) el.scrollTo({ top: last.offsetTop - 12, behavior: reduced ? 'auto' : 'smooth' })
  }, [msgs, typing, reduced])

  function act(a: Action, label: string) {
    if (typing) return
    setMsgs((m) => [...m, { kind: 'user', text: label }])
    setTyping(true)
    // o foco sai do botão que acabou de ser desativado e fica na conversa
    log.current?.focus({ preventScroll: true })
    timer.current = window.setTimeout(
      () => {
        setTyping(false)
        setMsgs((m) => [...m, ...reply(a)])
      },
      reduced ? 0 : 900,
    )
  }

  function restart() {
    window.clearTimeout(timer.current)
    setTyping(false)
    setMsgs(start)
    log.current?.scrollTo({ top: 0 })
  }

  const lastUser = msgs.map((m) => m.kind).lastIndexOf('user')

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
        <div className="chat">
          <header className="chat__bar">
            <span className="chat__avatar" aria-hidden="true">
              <svg viewBox="0 0 24 24"><circle cx="12" cy="14" r="7" /><path d="M12 7c0-3 2-4.5 5-4.5 0 3-2 4.5-5 4.5Z" /></svg>
            </span>
            <span className="chat__who">
              <strong>{ui.broker[lang]}</strong>
              <small>{typing ? ui.typing[lang] : ui.sub[lang]}</small>
            </span>
            <button type="button" className="chat__restart" onClick={restart}>
              {ui.restart[lang]}
            </button>
          </header>

          <div className="chat__log" ref={log} role="log" tabIndex={0} aria-label={ui.log[lang]}>
            {msgs.map((m, i) => {
              const used = typing || i < lastUser
              if (m.kind === 'user')
                return (
                  <p key={i} className="chat__msg chat__msg--user">
                    {m.text}
                  </p>
                )
              if (m.kind === 'offers')
                return (
                  <ul key={i} className="chat__offers" aria-label={ui.offers[lang]}>
                    {offers.map((o, n) => (
                      <li key={o.name} className="chat__card">
                        <div className="chat__card-head">
                          <strong>{o.name}</strong>
                          <span>{o.tag[lang]}</span>
                        </div>
                        <Facts o={o} />
                        <button type="button" className="chat__reply" disabled={used} onClick={() => act(`details:${n}`, `${ui.details[lang]}: ${o.name}`)}>
                          {ui.details[lang]}
                          <span className="sr-only"> {o.name}</span>
                        </button>
                        <button type="button" className="chat__reply" disabled={used} onClick={() => act(`invest:${n}`, `${ui.invest[lang]}: ${o.name}`)}>
                          {ui.invest[lang]}
                          <span className="sr-only"> {o.name}</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                )
              if (m.kind === 'details')
                return (
                  <div key={i} className="chat__msg">
                    <p className="chat__name">{offers[m.offer].name}</p>
                    <Facts o={offers[m.offer]} full />
                  </div>
                )
              return (
                <div key={i} className={`chat__msg${m.actions ? ' chat__msg--actions' : ''}`}>
                  {m.banner && (
                    <div className="chat__banner">
                      <span>{ui.bannerTop[lang]}</span>
                      <strong>{ui.bannerBig[lang]}</strong>
                    </div>
                  )}
                  <p>{m.text[lang]}</p>
                  {m.actions?.map((a) => (
                    <button key={a.do} type="button" className="chat__reply" disabled={used} onClick={() => act(a.do, a.label[lang])}>
                      {a.label[lang]}
                    </button>
                  ))}
                </div>
              )
            })}
            {typing && (
              <div className="chat__msg chat__typing" aria-hidden="true">
                <i />
                <i />
                <i />
              </div>
            )}
            {/* espaço para a última resposta poder subir até o topo */}
            {lastUser >= 0 && <div className="chat__pad" aria-hidden="true" />}
          </div>
        </div>
        <figcaption>{ui.notice[lang]}</figcaption>
      </figure>
    </section>
  )
}

function Facts({ o, full }: { o: Offer; full?: boolean }) {
  const lang = useLang()
  const rows: [L, L][] = [
    [ui.rate, o.rate],
    [ui.due, o.due],
    [ui.min, o.min],
    [ui.risk, o.risk],
    ...(full ? ([[ui.liq, ui.liqV]] as [L, L][]) : []),
  ]
  return (
    <dl className="chat__facts">
      {rows.map(([k, v]) => (
        <div key={k.en}>
          <dt>{k[lang]}</dt>
          <dd>{v[lang]}</dd>
        </div>
      ))}
    </dl>
  )
}

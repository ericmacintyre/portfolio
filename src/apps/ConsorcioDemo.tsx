import { useEffect, useId, useRef, useState, type FormEvent } from 'react'
import { useLang, type L } from '../i18n'
import type { Lang } from '../i18n'
import { useReducedMotion } from '../os/settings'
import { Carousel } from './Carousel'
import { IPhone } from './IPhone'
import { broker, ChatBar, DemoStage, Reply, Rich, Time, Typing, useFollow } from './chat'
import './ConsorcioDemo.css'

// Simulação do fluxo de consórcio. A ordem e o tom das mensagens seguem o fluxo original; o nome
// da empresa foi retirado, e prazos, parcelas, taxas e limites são inventados.
// Não trocar por dados reais.

type Kind = 'home' | 'car'

const ui = {
  lead: {
    pt: 'Este protótipo é interativo: escolha o bem, digite o valor que quiser e toque nas propostas, como o cliente faria.',
    en: 'This prototype is interactive: choose what to buy, type any amount and tap the offers, as a customer would.',
  },
  notice: {
    pt: 'O projeto é real; o visual foi adaptado para o portfólio. Os nomes foram ocultados, e valores, prazos e parcelas foram inventados. Não é oferta de consórcio.',
    en: 'The project is real; visuals were adapted for this portfolio. Names are hidden, and amounts, terms and installments are made up. Not a purchase plan offer.',
  },
  today: { pt: 'Hoje', en: 'Today' },
  log: { pt: 'Conversa simulada', en: 'Simulated chat' },
  choose: { pt: 'Escolher opção', en: 'Choose an option' },
  close: { pt: 'Fechar', en: 'Close' },
  message: { pt: 'Mensagem', en: 'Message' },
  send: { pt: 'Enviar', en: 'Send' },
  hintSend: { pt: 'Toque em enviar para continuar', en: 'Tap send to continue' },
  hintValue: { pt: 'Envie este valor ou digite outro', en: 'Send this amount or type another' },
  offers: { pt: 'Propostas de consórcio', en: 'Purchase plan offers' },
  art: { pt: 'Simulação de consórcio', en: 'Purchase plan simulation' },
  credit: { pt: 'Valor da carta de crédito:', en: 'Credit amount:' },
  raise: { pt: 'Aumente sua carta por mais', en: 'Raise your credit for another' },
  safe: { pt: 'Mais proteção', en: 'More protection' },
  insured: { pt: 'Seguro incluso', en: 'Insurance included' },
  term: { pt: 'Prazo de Pagamento:', en: 'Payment term:' },
  reduced: { pt: 'Parcela Reduzida:', en: 'Reduced installment:' },
  full: { pt: 'Parcela Integral:', en: 'Full installment:' },
  subject: { pt: 'Sujeito à disponibilidade', en: 'Subject to availability' },
  want: { pt: 'Tenho interesse', en: 'I’m interested' },
  again: { pt: 'Simular outro valor', en: 'Try another amount' },
  end: { pt: 'A simulação termina aqui', en: 'The simulation ends here' },
} satisfies Record<string, L>

/** Termos do consórcio que aparecem no protótipo. */
const glossary: [L, L][] = [
  [
    { pt: 'Consórcio', en: 'Consórcio' },
    { pt: 'Grupo de pessoas que paga parcelas mensais. Todo mês, alguém recebe o crédito, por sorteio ou lance.', en: 'A group of people paying monthly installments. Each month someone receives the credit, by draw or by bid.' },
  ],
  [
    { pt: 'Carta de crédito', en: 'Credit' },
    { pt: 'O valor que a pessoa recebe para comprar o bem.', en: 'The amount a person receives to buy the property or vehicle.' },
  ],
  [
    { pt: 'Parcela reduzida', en: 'Reduced installment' },
    { pt: 'Parcela menor até receber o crédito. Depois, a diferença entra nas seguintes.', en: 'A smaller payment until the credit is received. The difference is added to later payments.' },
  ],
]

const notes: L[] = [
  { pt: 'O bem é escolhido em uma lista pronta; só o valor é digitado.', en: 'Customers choose what to buy from a ready-made list; only the amount is typed.' },
  { pt: 'O valor pode vir como as pessoas escrevem: “300k”, “300 mil” ou “300.000”.', en: 'The amount can be written the way people write it: “300k”, “300 thousand” or “300,000”.' },
  { pt: 'As propostas mostram crédito, prazo e parcela no mesmo lugar, para comparar rápido.', en: 'Offers show credit, term and installment in the same place, for quick comparison.' },
  { pt: 'Não gostou? Dá para simular outro valor sem recomeçar.', en: 'Not quite right? Customers can try another amount without starting over.' },
  { pt: 'Quem se interessa fala com um especialista na mesma conversa.', en: 'Those interested talk to a specialist in the same chat.' },
]

/** Condições inventadas de cada tipo. */
const plans = {
  home: {
    title: { pt: 'Imóveis', en: 'Property' },
    desc: { pt: 'Moradia, uso comercial, construção, reforma e compra de terreno.', en: 'Housing, commercial use, building, renovation and land.' },
    got: { pt: 'Entendi, você deseja simular um consórcio para imóveis.', en: 'Got it, you want to simulate a purchase plan for property.' },
    ask: { pt: 'Agora, me informe qual o valor aproximado do imóvel que você deseja adquirir.', en: 'Now, tell me the approximate price of the property you want to buy.' },
    gotAgain: { pt: 'Você deseja simular um consórcio imobiliário.', en: 'You want to simulate a property purchase plan.' },
    askAgain: {
      pt: 'Por favor, informe o novo valor aproximado do imóvel que você quer considerar na simulação.',
      en: 'Please tell me the new approximate property price you want to use in the simulation.',
    },
    wait: { pt: 'Consórcio** de Imóvel', en: 'property purchase plan**' },
    many: { pt: 'imóveis', en: 'property' },
    months: 180,
    cost: 1.2,
    min: 100_000,
    max: 1_000_000,
    suggest: { pt: '300 mil', en: '300k' },
    suggestAgain: { pt: '450k', en: '450k' },
  },
  car: {
    title: { pt: 'Veículos', en: 'Vehicles' },
    desc: { pt: 'Carros e motos, novos ou usados.', en: 'Cars and motorcycles, new or used.' },
    got: { pt: 'Entendi, você deseja simular um consórcio para veículos.', en: 'Got it, you want to simulate a purchase plan for a vehicle.' },
    ask: { pt: 'Agora, me informe qual o valor aproximado do veículo que você deseja adquirir.', en: 'Now, tell me the approximate price of the vehicle you want to buy.' },
    gotAgain: { pt: 'Você deseja simular um consórcio de veículo.', en: 'You want to simulate a vehicle purchase plan.' },
    askAgain: {
      pt: 'Por favor, informe o novo valor aproximado do veículo que você quer considerar na simulação.',
      en: 'Please tell me the new approximate vehicle price you want to use in the simulation.',
    },
    wait: { pt: 'Consórcio** de Veículo', en: 'vehicle purchase plan**' },
    many: { pt: 'veículos', en: 'vehicles' },
    months: 60,
    cost: 1.14,
    min: 30_000,
    max: 300_000,
    suggest: { pt: '80 mil', en: '80k' },
    suggestAgain: { pt: '100k', en: '100k' },
  },
} satisfies Record<Kind, unknown>

type Offer = { kind: Kind; credit: number; months: number; pay: number; full?: true; raise?: number }

function offersFor(kind: Kind, credit: number): Offer[] {
  const { months, cost, max } = plans[kind]
  const full = (v: number) => (v * cost) / months
  const reduced = (v: number) => full(v) * 0.7
  const list: Offer[] = [
    { kind, credit, months, pay: reduced(credit) },
    { kind, credit, months, pay: full(credit), full: true },
  ]
  const more = credit * 1.5
  if (more <= max) list.splice(1, 0, { kind, credit: more, months, pay: reduced(more), raise: reduced(more) - reduced(credit) })
  return list
}

function money(v: number, lang: Lang) {
  const n = v.toLocaleString(lang === 'pt' ? 'pt-BR' : 'en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
  return lang === 'pt' ? `R$\u00a0${n}` : `R$${n}`
}

/** Lê o valor como as pessoas escrevem: 300k, 300 mil, 1,2 milhão, R$ 300.000,00. */
export function parseAmount(text: string): number | null {
  const m = text.toLowerCase().match(/(\d[\d.,]*)\s*(milh|million|mil|thousand|mi|m|k)?/)
  if (!m) return null
  const raw = m[1].replace(/[.,]+$/, '')
  const grouped = /^\d{1,3}([.,]\d{3})+([.,]\d{1,2})?$/.test(raw)
  const n = grouped ? Number(raw.replace(/[.,]\d{1,2}$/, '').replace(/[.,]/g, '')) : Number(raw.replace(',', '.'))
  if (!Number.isFinite(n)) return null
  const unit = m[2]
  const by = !unit ? 1 : unit === 'k' || unit === 'mil' || unit === 'thousand' ? 1e3 : 1e6
  return Math.round(n * by)
}

type Msg =
  | { kind: 'user'; text: L; more?: L; quote?: L[] }
  | { kind: 'text'; text: L }
  | { kind: 'types' }
  | { kind: 'offers'; list: Offer[] }
  | { kind: 'end' }

const same = (s: string): L => ({ pt: s, en: s })
const says = (pt: string, en: string): Msg => ({ kind: 'text', text: { pt, en } })
const chooseText: L = { pt: 'Para começar, escolha o tipo de consórcio que você deseja adquirir.', en: 'To get started, choose the type of purchase plan you want.' }

const start: Msg[] = [
  { kind: 'user', text: { pt: 'Oi', en: 'Hi' } },
  says('Olá! Sou o assistente virtual da corretora.', 'Hello! I’m the broker’s virtual assistant.'),
  says('Como posso te ajudar hoje?', 'How can I help you today?'),
  { kind: 'user', text: { pt: 'Quero simular um consórcio', en: 'I want to simulate a purchase plan' } },
  { kind: 'types' },
]

const handoff: Msg[] = [
  says('Obrigado! Agora é com nosso time. 💪', 'Thank you! Our team will take it from here. 💪'),
  says(
    'Agora você está se comunicando **diretamente com um especialista.**\n\nSinta-se à vontade para fazer qualquer pergunta ou aguardar até que ele comece.',
    'You are now talking **directly to a specialist.**\n\nFeel free to ask any question or wait for them to start.',
  ),
  says('Lembre-se, a qualquer momento você pode enviar “sair” para finalizar o atendimento.', 'Remember, you can send “exit” at any time to end the conversation.'),
]

/** Em que ponto a conversa espera texto digitado; nos outros, ela anda pelos botões. */
type Phase = 'type' | 'value' | 'offers' | 'human' | 'done'

export function ConsorcioDemo() {
  const lang = useLang()
  const reduced = useReducedMotion()
  const [msgs, setMsgs] = useState<Msg[]>(start)
  const [phase, setPhase] = useState<Phase>('type')
  const [kind, setKind] = useState<Kind>('home')
  const [draft, setDraft] = useState('')
  // como no WhatsApp: só o botão já tocado apaga, os outros continuam valendo
  const [used, setUsed] = useState<string[]>([])
  const [typing, setTyping] = useState(false)
  const [sheet, setSheet] = useState(false)
  const log = useRef<HTMLDivElement>(null)
  const timer = useRef(0)

  useEffect(() => () => window.clearTimeout(timer.current), [])
  useFollow(log, msgs.length > start.length, msgs, typing)

  /** Manda a fala do cliente e, com uma pausa de digitação antes de cada grupo, as respostas. */
  function say(mine: Msg, replies: Msg[][], next: Phase, nextDraft = '') {
    setMsgs((m) => [...m, mine])
    setTyping(true)
    setPhase(next)
    setDraft('')
    // o foco sai do controle que acabou de ser desativado e fica na conversa
    log.current?.focus({ preventScroll: true })
    const step = (i: number) => {
      timer.current = window.setTimeout(
        () => {
          setMsgs((m) => [...m, ...replies[i]])
          if (i + 1 < replies.length) return step(i + 1)
          setTyping(false)
          setDraft(nextDraft)
        },
        reduced ? 0 : i ? 1500 : 900,
      )
    }
    step(0)
  }

  function pick(k: Kind) {
    setSheet(false)
    setKind(k)
    setUsed((u) => [...u, 'types'])
    const p = plans[k]
    say(
      { kind: 'user', text: p.title, more: p.desc, quote: [chooseText] },
      [[{ kind: 'text', text: p.got }, { kind: 'text', text: p.ask }]],
      'value',
      p.suggest[lang],
    )
  }

  function send(e: FormEvent) {
    e.preventDefault()
    const text = draft.trim()
    if (!text || typing) return
    const mine: Msg = { kind: 'user', text: same(text) }
    if (phase === 'human') {
      if (/^["“]?(sair|exit)["”]?[.!]?$/i.test(text)) return say(mine, [[{ kind: 'end' }]], 'done')
      return say(
        mine,
        [[says('Nesta simulação, o especialista não responde. Envie “sair” para finalizar.', 'The specialist doesn’t reply in this simulation. Send “exit” to finish.')]],
        'human',
        suggestion.human[lang],
      )
    }
    if (phase !== 'value') return
    const p = plans[kind]
    const v = parseAmount(text)
    if (v === null)
      return say(
        mine,
        [[says(`Não entendi o valor. Pode me dizer em números, como ${p.suggest.pt}?`, `I didn’t get the amount. Can you write it in numbers, like ${p.suggest.en}?`)]],
        'value',
        p.suggest[lang],
      )
    if (v < p.min || v > p.max)
      return say(
        mine,
        [
          [
            says(
              `Para ${p.many.pt}, esta simulação vai de ${money(p.min, 'pt')} a ${money(p.max, 'pt')}. Qual valor você quer considerar?`,
              `For ${p.many.en}, this simulation goes from ${money(p.min, 'en')} to ${money(p.max, 'en')}. Which amount would you like to use?`,
            ),
          ],
        ],
        'value',
        p.suggest[lang],
      )
    say(
      mine,
      [
        [
          says(
            `Aguarde um momento, vou simular a **melhor condição de ${p.wait.pt}, na faixa de ${money(v, 'pt')}, disponível para você! ⏳`,
            `One moment, I’ll simulate the **best ${p.wait.en} around ${money(v, 'en')} available for you! ⏳`,
          ),
        ],
        [says('Confira as propostas de consórcio que preparamos para você:', 'Check out the purchase plan offers we prepared for you:'), { kind: 'offers', list: offersFor(kind, v) }],
      ],
      'offers',
    )
  }

  function onOffer(id: string, o: Offer, action: 'want' | 'again') {
    if (typing) return
    setUsed((u) => [...u, id])
    const quote: L[] = [
      { pt: `🗓️ ${ui.term.pt} ${o.months} meses`, en: `🗓️ ${ui.term.en} ${o.months} months` },
      { pt: `📈 ${payLabel(o).pt} ${money(o.pay, 'pt')}`, en: `📈 ${payLabel(o).en} ${money(o.pay, 'en')}` },
    ]
    if (action === 'want') return say({ kind: 'user', text: ui.want, quote }, [handoff], 'human', suggestion.human[lang])
    const p = plans[o.kind]
    setKind(o.kind)
    say({ kind: 'user', text: ui.again, quote }, [[{ kind: 'text', text: p.gotAgain }, { kind: 'text', text: p.askAgain }]], 'value', p.suggestAgain[lang])
  }

  function restart() {
    window.clearTimeout(timer.current)
    setTyping(false)
    setSheet(false)
    setMsgs(start)
    setUsed([])
    setPhase('type')
    setDraft('')
    log.current?.scrollTo({ top: 0 })
  }

  const writing = !typing && (phase === 'value' || phase === 'human')

  return (
    <DemoStage lead={ui.lead} notes={notes} notice={ui.notice} glossary={glossary} onRestart={restart}>
      <IPhone>
        <div className="chat">
          <ChatBar typing={typing} inert={sheet} />

          <div className="chat__log" inert={sheet} ref={log} role="log" tabIndex={0} aria-label={ui.log[lang]}>
            <p className="chat__day">{ui.today[lang]}</p>
            {msgs.map((m, i) => {
              switch (m.kind) {
                case 'user':
                  return (
                    <div key={i} className="chat__msg chat__msg--user">
                      {m.quote && (
                        <p className="chat__quote">
                          <strong>{broker[lang]}</strong>
                          {m.quote.map((q) => (
                            <span key={q.en}>{q[lang]}</span>
                          ))}
                        </p>
                      )}
                      <p>{m.text[lang]}</p>
                      {m.more && <p>{m.more[lang]}</p>}
                      <Time read />
                    </div>
                  )
                case 'text':
                  return (
                    <div key={i} className="chat__msg">
                      <p className="chat__pre">
                        <Rich>{m.text[lang]}</Rich>
                      </p>
                      <Time />
                    </div>
                  )
                case 'types':
                  return (
                    <div key={i} className="chat__msg chat__msg--actions">
                      <p>{chooseText[lang]}</p>
                      <Time />
                      <Reply list text={ui.choose} disabled={typing || used.includes('types')} onClick={() => setSheet(true)} />
                    </div>
                  )
                case 'offers':
                  return (
                    <Carousel key={i} label={ui.offers[lang]}>
                      {m.list.map((o, n) => {
                        const about = `${money(o.credit, lang)}, ${payLabel(o)[lang]} ${money(o.pay, lang)}`
                        return (
                          <li key={n} className="chat__card">
                            <OfferArt o={o} />
                            <p>
                              🗓️ <strong>{ui.term[lang]}</strong> {o.months} {lang === 'pt' ? 'meses' : 'months'}
                            </p>
                            <p>
                              📈 <strong>{payLabel(o)[lang]}</strong> <span className="cons__pay">{money(o.pay, lang)}</span>
                            </p>
                            <p className="cons__subject">{ui.subject[lang]}</p>
                            <Reply text={ui.want} about={about} disabled={typing || used.includes(`w${i}-${n}`)} onClick={() => onOffer(`w${i}-${n}`, o, 'want')} />
                            <Reply text={ui.again} about={about} disabled={typing || used.includes(`a${i}-${n}`)} onClick={() => onOffer(`a${i}-${n}`, o, 'again')} />
                          </li>
                        )
                      })}
                    </Carousel>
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
            {msgs.length > start.length && <div className="chat__pad" aria-hidden="true" />}
          </div>

          <form className="chat__input chat__input--live" onSubmit={send} inert={sheet || !writing}>
            {writing && <p className="cons__hint">{phase === 'value' ? ui.hintValue[lang] : ui.hintSend[lang]}</p>}
            {!writing && <svg className="chat__ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v16M4 12h16" /></svg>}
            <input
              type="text"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder={ui.message[lang]}
              aria-label={ui.message[lang]}
              maxLength={60}
              autoComplete="off"
              enterKeyHint="send"
            />
            <button type="submit" className={writing && draft ? 'is-ready' : undefined} aria-label={ui.send[lang]} disabled={!writing || !draft.trim()}>
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3.5 4.5L21 12 3.5 19.5 6 12zM6 12h8" /></svg>
            </button>
          </form>

          {sheet && <TypeSheet onPick={pick} onClose={() => setSheet(false)} />}
        </div>
      </IPhone>
    </DemoStage>
  )
}

const suggestion = {
  human: { pt: 'Sair', en: 'Exit' },
} satisfies Record<string, L>

const payLabel = (o: Offer) => (o.full ? ui.full : ui.reduced)

/** A lista de opções do WhatsApp, que sobe por cima da conversa. */
function TypeSheet({ onPick, onClose }: { onPick: (k: Kind) => void; onClose: () => void }) {
  const lang = useLang()
  const title = useId()
  const first = useRef<HTMLButtonElement>(null)
  useEffect(() => first.current?.focus({ preventScroll: true }), [])
  return (
    <div
      className="cons__sheet"
      role="dialog"
      aria-modal="true"
      aria-labelledby={title}
      onKeyDown={(e) => {
        if (e.key !== 'Escape') return
        e.stopPropagation()
        onClose()
      }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div>
        <header>
          <strong id={title}>{ui.choose[lang]}</strong>
          <button type="button" onClick={onClose} aria-label={ui.close[lang]}>
            <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 3.5l9 9M12.5 3.5l-9 9" /></svg>
          </button>
        </header>
        <ul>
          {(Object.keys(plans) as Kind[]).map((k, i) => (
            <li key={k}>
              <button ref={i ? undefined : first} type="button" onClick={() => onPick(k)}>
                <span>
                  <strong>{plans[k].title[lang]}</strong>
                  <small>{plans[k].desc[lang]}</small>
                </span>
                <i aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

function OfferArt({ o }: { o: Offer }) {
  const lang = useLang()
  return (
    <div className="cons__art">
      <div className="cons__copy">
        <p className="cons__brand">
          <span aria-hidden="true">
            <svg viewBox="0 0 24 24"><path d="M4 17l5-5 4 3 7-8M15 7h5v5" /></svg>
          </span>
          {ui.art[lang]}
        </p>
        <p className="cons__credit">
          {ui.credit[lang]} <strong>{money(o.credit, lang)}</strong>
        </p>
        {o.raise && (
          <p className="cons__raise">
            {ui.raise[lang]} <strong>{money(o.raise, lang)}</strong>
          </p>
        )}
      </div>
      <div className="cons__pic">
        {o.kind === 'home' ? <Building /> : <Car />}
        <p>
          <strong>{ui.safe[lang]}</strong> {ui.insured[lang]}
        </p>
      </div>
    </div>
  )
}

/* Ilustrações próprias: nada de fotos ou peças da empresa. */
function Building() {
  const floors = [0, 1, 2, 3, 4]
  return (
    <svg viewBox="0 0 130 190" preserveAspectRatio="xMidYMin slice" aria-hidden="true">
      <defs>
        <linearGradient id="cons-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#7a3cff" />
          <stop offset="1" stopColor="#e5d8ff" />
        </linearGradient>
        <linearGradient id="cons-front" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#f4f1ea" />
          <stop offset="1" stopColor="#d9d3c7" />
        </linearGradient>
      </defs>
      <path fill="url(#cons-sky)" d="M0 0h130v190H0z" />
      <path fill="#a9b3b6" d="M0 62h26v128H0z" />
      <path fill="#8f9a9e" d="M4 70h7v9H4zm11 0h7v9h-7zM4 88h7v9H4zm11 0h7v9h-7zM4 106h7v9H4zm11 0h7v9h-7z" />
      <path fill="#3b4347" d="M22 30l58-14v174H22z" />
      <path fill="url(#cons-front)" d="M80 16l50 16v158H80z" />
      {floors.map((f) => {
        const y = 34 + f * 27
        return (
          <g key={f}>
            <path fill="#f4f1ea" d={`M18 ${y + 16}l62-6v5l-62 6z`} />
            <path fill={f % 2 ? '#ffd68a' : '#7d98a8'} d={`M30 ${y + 1}l18-3v16l-18 2z`} />
            <path fill={f % 2 ? '#7d98a8' : '#ffd68a'} d={`M53 ${y - 3}l19-3v18l-19 2z`} />
            <path stroke="#f4f1ea" strokeWidth=".7" strokeOpacity=".75" d={`M18 ${y + 9}l62-6M24 ${y + 8}v8M34 ${y + 7}v8M44 ${y + 6}v8M54 ${y + 5}v8M64 ${y + 4}v8M74 ${y + 3}v8`} />
            <path fill="#4a5459" d={`M88 ${y - 3}l12 3v15l-12-2zM108 ${y + 2}l14 4v14l-14-3z`} />
            <path fill="#6f9b5c" d={`M${26 + f * 9} ${y + 15}q3-7 7-1z`} />
          </g>
        )
      })}
      <path fill="#3f5f3c" d="M0 172q14-14 28-4 12-12 26-2 14-10 26 2 16-12 28 0 12-8 22 0v22H0z" />
    </svg>
  )
}

function Car() {
  return (
    <svg viewBox="0 0 130 190" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id="cons-dusk" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2a0a63" />
          <stop offset=".45" stopColor="#7a3cff" />
          <stop offset=".62" stopColor="#e5d8ff" />
        </linearGradient>
        <linearGradient id="cons-body" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f6f7f8" />
          <stop offset="1" stopColor="#9aa4ab" />
        </linearGradient>
      </defs>
      <path fill="url(#cons-dusk)" d="M0 0h130v190H0z" />
      <circle cx="96" cy="70" r="13" fill="#ffe3ae" />
      <path fill="#4b3a4d" d="M0 86l24-20 22 16 26-28 30 28 28-16v44H0z" />
      <path fill="#2b2c31" d="M0 104h130v86H0z" />
      <path stroke="#f5f8e1" strokeWidth="2.5" strokeDasharray="14 10" d="M0 146h130" />
      <path fill="url(#cons-body)" d="M8 118c1-9 7-11 19-13l15-14c4-3 8-4 14-4h22c7 0 11 2 15 6l12 12c11 1 17 4 18 13l1 7c0 3-2 4-5 4H12c-3 0-5-2-5-5z" />
      <path fill="#29353d" d="M35 105l12-11c2-2 5-3 9-3h7v14zM67 91h11c5 0 8 1 11 4l9 10H67z" />
      <path fill="#ffe9b8" d="M113 109l8 2 1 4h-9z" />
      <path fill="#d2453c" d="M9 112l7-1v5H8z" />
      <path stroke="#7d878e" fill="none" d="M65 105v20M70 111h6" />
      <g fill="#15171a" stroke="#c9ced2" strokeWidth="3">
        <circle cx="33" cy="129" r="10" />
        <circle cx="99" cy="129" r="10" />
      </g>
    </svg>
  )
}

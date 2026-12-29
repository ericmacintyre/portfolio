import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent, type ReactNode } from 'react'
import { useLang, type L } from '../i18n'
import { usePill } from '../lib/usePill'
import { useReducedMotion } from '../os/settings'
import { Carousel } from './Carousel'
import { Details, OfferArt } from './ChatDemo'
import { IPhone } from './IPhone'
import { Platform } from './Platform'
import { ui as shared, type Offer } from './chatDemoData'
import { broker, ChatBar, DemoStage, Reply, Rich, Time, Typing, useFollow } from './chat'
import { answer, doubt, flow, glossary, offers, stages, starts, suggestions, ui, wish, type Act, type Bot, type Node, type Phase, type Stage } from './fgcDemoData'
import './ConsorcioDemo.css'
import './FgcDemo.css'

type Msg = Bot | { kind: 'user'; text: L; quote?: L } | { kind: 'details'; offer: Offer } | { kind: 'next'; offer: number }

/** O fluxo do FGC em três etapas: um seletor troca a conversa e as observações, sem alongar a página. */
export function FgcDemo() {
  const lang = useLang()
  const reduced = useReducedMotion()
  const [stage, setStage] = useState<Stage>(0)
  // de que lado o conteúdo entra: 1 = da direita, -1 = da esquerda, 0 = sem troca de etapa
  const [from, setFrom] = useState(0)
  const [msgs, setMsgs] = useState<Msg[]>(flow.start0.msgs)
  const [phase, setPhase] = useState<Phase>('buttons')
  const [draft, setDraft] = useState('')
  const [asked, setAsked] = useState(0)
  // como no WhatsApp: só o botão já tocado apaga, os outros continuam valendo
  const [used, setUsed] = useState<string[]>([])
  const [typing, setTyping] = useState(false)
  // produto levado para a plataforma; null enquanto a pessoa está na conversa
  const [platform, setPlatform] = useState<number | null>(null)
  const log = useRef<HTMLDivElement>(null)
  const timer = useRef(0)

  useEffect(() => () => window.clearTimeout(timer.current), [])
  useFollow(log, msgs.length > 1, msgs, typing)

  function open(s: Stage) {
    window.clearTimeout(timer.current)
    if (s !== stage) setFrom(s > stage ? 1 : -1)
    setStage(s)
    setMsgs(flow[starts[s]].msgs)
    setPhase('buttons')
    setDraft('')
    setAsked(0)
    setUsed([])
    setTyping(false)
    setPlatform(null)
    log.current?.scrollTo({ top: 0 })
  }

  function say(mine: Msg, replies: Msg[], next: Phase, nextDraft = '', then?: () => void) {
    setMsgs((m) => [...m, mine])
    setTyping(true)
    setPhase('buttons')
    setDraft('')
    // o foco sai do controle que acabou de ser desativado e fica na conversa
    log.current?.focus({ preventScroll: true })
    timer.current = window.setTimeout(
      () => {
        setMsgs((m) => [...m, ...replies])
        setTyping(false)
        setPhase(next)
        setDraft(nextDraft)
        then?.()
      },
      reduced ? 0 : 900,
    )
  }

  const suggest = (n: number) => suggestions[n]?.[lang] ?? ''

  function go(id: string, text: L, to: Node, quote?: L) {
    if (typing) return
    setUsed((u) => [...u, id])
    const { msgs: replies, phase: next = 'buttons' } = flow[to]
    say({ kind: 'user', text, quote }, replies, next, next === 'ask' ? suggest(asked) : next === 'feedback' ? wish[lang] : '')
  }

  function details(id: string, n: number) {
    if (typing) return
    setUsed((u) => [...u, id])
    say({ kind: 'user', text: shared.details, quote: offers[n].name }, [{ kind: 'text', text: shared.detailsMsg }, { kind: 'details', offer: offers[n] }, { kind: 'next', offer: n }], 'buttons')
  }

  /** "Investir agora" leva à mesma plataforma do fluxo de reinvestimento. */
  function invest(id: string, n: number, quote: L) {
    if (typing) return
    setUsed((u) => [...u, id])
    say({ kind: 'user', text: shared.invest, quote }, [], 'buttons', '', () => setPlatform(n))
  }

  function send(e: FormEvent) {
    e.preventDefault()
    const text = draft.trim()
    if (!text || typing || phase === 'buttons') return
    const mine: Msg = { kind: 'user', text: { pt: text, en: text } }
    if (phase === 'feedback') return say(mine, flow.again.msgs, 'buttons')
    setAsked(asked + 1)
    say(mine, [...answer(text), doubt(stage)], 'ask', suggest(asked + 1))
  }

  const writing = !typing && phase !== 'buttons'

  const acts = (i: number, list: Act[] | undefined, quote?: L): ReactNode =>
    list?.map((a, n) => (
      <Reply key={n} link={a.link} text={a.text} disabled={typing || used.includes(`${i}-${n}`)} onClick={() => go(`${i}-${n}`, a.text, a.to, quote)} />
    ))

  return (
    <DemoStage
      lead={ui.lead}
      notes={stages[stage].notes}
      about={{ title: stages[stage].name, text: stages[stage].when, from }}
      top={<Stages at={stage} onPick={open} />}
      notice={ui.notice}
      glossary={glossary}
      onRestart={() => open(stage)}
    >
      <IPhone>
        <div className="chat">
          <ChatBar typing={typing} inert={platform !== null} />

          {platform !== null && <Platform offers={offers} first={platform} onBack={() => setPlatform(null)} onRestart={() => open(stage)} />}

          <div key={stage} className="chat__log" data-from={from || undefined} style={{ ['--from' as string]: `${from * 1.75}rem` }} inert={platform !== null} ref={log} role="log" tabIndex={0} aria-label={ui.log[lang]}>
            <p className="chat__day">{ui.today[lang]}</p>
            {msgs.map((m, i) => {
              switch (m.kind) {
                case 'user':
                  return (
                    <div key={i} className="chat__msg chat__msg--user">
                      {m.quote && (
                        <p className="chat__quote">
                          <strong>{broker[lang]}</strong>
                          <span>{m.quote[lang]}</span>
                        </p>
                      )}
                      <p>{m.text[lang]}</p>
                      <Time read />
                    </div>
                  )
                case 'notice':
                  return (
                    <div key={i} className="chat__msg chat__msg--actions">
                      <Banner stage={m.stage} />
                      <p className="chat__pre">
                        <Rich>{m.text[lang]}</Rich>
                      </p>
                      <Time />
                      {acts(i, m.acts, stages[m.stage].name)}
                    </div>
                  )
                case 'video':
                  return (
                    <div key={i} className="chat__msg">
                      <div className="fgc__video" role="img" aria-label={ui.video[lang]}>
                        <span className="fgc__play"><svg viewBox="0 0 24 24"><path d="M8 5.5v13l11-6.5z" /></svg></span>
                        <small>1:28</small>
                      </div>
                      <p className="chat__pre">
                        <Rich>{m.text[lang]}</Rich>
                      </p>
                      <Time />
                    </div>
                  )
                case 'claim':
                  return (
                    <div key={i} className="chat__msg">
                      <ClaimArt />
                      <p className="chat__pre">
                        <Rich>{m.text[lang]}</Rich>
                      </p>
                      <Time />
                    </div>
                  )
                case 'text':
                  return (
                    <div key={i} className={`chat__msg${m.acts ? ' chat__msg--actions' : ''}`}>
                      <p className="chat__pre">
                        <Rich>{m.text[lang]}</Rich>
                      </p>
                      <Time />
                      {acts(i, m.acts)}
                    </div>
                  )
                case 'offers':
                  return (
                    <Carousel key={i} label={shared.offersLabel[lang]}>
                      {offers.map((o, n) => (
                        <li key={o.name.en} className="chat__card">
                          <OfferArt o={o} />
                          <p>💰 {shared.asset[lang]}: {o.name[lang]}</p>
                          <p>📈 <strong>{shared.gross[lang]}: {o.rate[lang]}</strong></p>
                          <p>➡️ {shared.minimum[lang]}: {o.min[lang]}</p>
                          <Reply text={shared.details} about={o.name[lang]} disabled={typing || used.includes(`d${i}-${n}`)} onClick={() => details(`d${i}-${n}`, n)} />
                          <Reply text={shared.invest} about={o.name[lang]} disabled={typing || used.includes(`i${i}-${n}`)} onClick={() => invest(`i${i}-${n}`, n, o.name)} />
                        </li>
                      ))}
                    </Carousel>
                  )
                case 'next':
                  return (
                    <div key={i} className="chat__msg chat__msg--actions">
                      <p>
                        <strong>{shared.next[lang]}</strong>
                      </p>
                      <Time />
                      <Reply text={shared.invest} disabled={typing || used.includes(`ni${i}`)} onClick={() => invest(`ni${i}`, m.offer, shared.next)} />
                      <Reply text={shared.notInterested} disabled={typing || used.includes(`nn${i}`)} onClick={() => go(`nn${i}`, shared.notInterested, 'why', shared.next)} />
                    </div>
                  )
                case 'details':
                  return <Details key={i} o={m.offer} />
                case 'end':
                  return (
                    <div key={i} className="fgc__end">
                      <p className="chat__end">{(stage < 2 ? ui.stageEnd : ui.end)[lang]}</p>
                      {stage < 2 && (
                        <button type="button" onClick={() => open((stage + 1) as Stage)}>
                          {ui.goTo[lang]} {stage + 2}: {stages[stage + 1].name[lang]} <span aria-hidden="true">→</span>
                        </button>
                      )}
                    </div>
                  )
              }
            })}
            {typing && <Typing />}
            {/* a dica do campo não pode cobrir o último botão */}
            {writing && draft && <div className="fgc__gap" aria-hidden="true" />}
            {/* espaço para a última resposta poder subir até o topo */}
            {msgs.length > 1 && <div className="chat__pad" aria-hidden="true" />}
          </div>

          <form className="chat__input chat__input--live" onSubmit={send} inert={platform !== null || !writing}>
            {writing && draft && <p className="cons__hint">{ui.hint[lang]}</p>}
            {!writing && <svg className="chat__ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v16M4 12h16" /></svg>}
            <input
              type="text"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder={ui.message[lang]}
              aria-label={ui.message[lang]}
              maxLength={90}
              autoComplete="off"
              enterKeyHint="send"
            />
            <button type="submit" className={writing && draft ? 'is-ready' : undefined} aria-label={ui.send[lang]} disabled={!writing || !draft.trim()}>
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3.5 4.5L21 12 3.5 19.5 6 12zM6 12h8" /></svg>
            </button>
          </form>
        </div>
      </IPhone>
    </DemoStage>
  )
}

function Stages({ at, onPick }: { at: Stage; onPick: (s: Stage) => void }) {
  const lang = useLang()
  const ref = usePill<HTMLDivElement>()
  function onKey(e: KeyboardEvent) {
    const to = { ArrowRight: (at + 1) % 3, ArrowLeft: (at + 2) % 3, Home: 0, End: 2 }[e.key]
    if (to === undefined) return
    e.preventDefault()
    onPick(to as Stage)
    ;(ref.current?.children[to] as HTMLElement | undefined)?.focus()
  }
  return (
    <div className="stages pill" role="tablist" aria-label={ui.stages[lang]} ref={ref} onKeyDown={onKey}>
      {stages.map((s, i) => (
        <button key={i} type="button" role="tab" id={`fgc-tab-${i}`} aria-selected={i === at} aria-controls="demo-panel" tabIndex={i === at ? 0 : -1} onClick={() => onPick(i as Stage)}>
          <i aria-hidden="true">{i + 1}</i>
          <span>
            <strong>
              <span className="sr-only">{ui.stage[lang]} {i + 1}: </span>
              {s.name[lang]}
            </strong>
            <small>{s.desc[lang]}</small>
          </span>
        </button>
      ))}
    </div>
  )
}

/**
 * As imagens das notificações, recriadas com a estrutura e o texto das originais. A paleta é a do
 * case; o logo da empresa virou o símbolo neutro da corretora, e o banco, a data e a tela do app
 * são fictícios. A da etapa 1 segue o mesmo modelo, porque a original não foi localizada.
 */
const art: { title: L; lines: Record<'pt' | 'en', string[]> }[] = [
  {
    title: { pt: 'Passo a Passo', en: 'Step by Step' },
    lines: { pt: ['Entenda como abrir', 'a sua solicitação', 'no FGC.'], en: ['Learn how to open', 'your claim with', 'the FGC.'] },
  },
  {
    title: { pt: 'Solicitação Disponível', en: 'Claims Now Open' },
    lines: { pt: ['Você já pode solicitar a garantia', 'dos seus investimentos no', 'Banco Fictício X.'], en: ['You can now claim the guarantee', 'for your investments in', 'Fictional Bank X.'] },
  },
  {
    title: { pt: 'Saldo em Conta', en: 'Balance Available' },
    lines: { pt: ['Seus valores depositados', 'pelo FGC já estão', 'disponíveis para reinvestir.'], en: ['The amount deposited by', 'the FGC is now available', 'to reinvest.'] },
  },
]
const tag: L = { pt: 'PROTEÇÃO DO FGC', en: 'FGC PROTECTION' }

function Mark({ x, y, s }: { x: number; y: number; s: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s / 24})`}>
      <rect width="24" height="24" rx="4" fill="#fff" />
      <path d="M5 16l4.5-4.5 3.5 2.6L19 8M14.5 8H19v4.5" fill="none" stroke="#17100e" strokeWidth="2.2" />
    </g>
  )
}

function Banner({ stage }: { stage: Stage }) {
  const lang = useLang()
  const { title, lines } = art[stage]
  return (
    <svg className="fgc__art" viewBox="0 0 1080 540" role="img" aria-label={`${tag[lang]}. ${title[lang]}. ${lines[lang].join(' ')}`}>
      <rect width="1080" height="540" fill="#120a08" />
      <circle cx="888" cy="270" r="310" fill="#1d1310" />
      <circle cx="888" cy="270" r="236" fill="#241814" stroke="#3a2720" strokeWidth="1.5" />
      <circle cx="888" cy="270" r="162" fill="#30211c" stroke="#cbb9b2" strokeWidth="1.5" />
      <g fill="none" stroke="#efe6e2" strokeWidth="8">
        <circle cx="888" cy="270" r="82" />
        {stage === 0 ? (
          <path d="M868 236l52 34-52 34z" strokeLinejoin="round" />
        ) : (
          <path d="M888 217v106M912 252c0-13-10-20-24-20s-24 7-24 19c0 26 49 12 49 39 0 13-11 20-25 20s-25-7-25-20" />
        )}
      </g>
      <path d="M0 48h528a39 39 0 0 1 0 78H0z" fill="#ff8a6b" />
      <text x="80" y="102" fontSize="41" fontWeight="800" fill="#17100e">{tag[lang]}</text>
      <text x="80" y="232" fontSize="52" fontWeight="800" fontStyle="italic" fill="#ff8a6b">{title[lang]}</text>
      <text fontSize="36" fill="#fff">
        {lines[lang].map((l, i) => (
          <tspan key={l} x="80" y={290 + i * 46}>{l}</tspan>
        ))}
      </text>
      <Mark x={80} y={434} s={60} />
    </svg>
  )
}

const claim = {
  title: { pt: ['Peça já sua', 'Garantia'], en: ['Claim your', 'Guarantee'] },
  text: { pt: ['Acesse a', 'home do', 'App FGC'], en: ['Go to the', 'FGC app', 'home'] },
  open: { pt: 'Pedido disponível', en: 'Claim available' },
  bank: { pt: 'Banco Fictício X', en: 'Fictional Bank X' },
  date: { pt: 'Liquidou no dia 02/03/26', en: 'Closed on 2 Mar 2026' },
  cta: { pt: 'Pedir garantia', en: 'Claim guarantee' },
}

function ClaimArt() {
  const lang = useLang()
  return (
    <svg className="fgc__art" viewBox="0 0 1080 674" role="img" aria-label={`${claim.title[lang].join(' ')}. ${claim.text[lang].join(' ')}. ${claim.bank[lang]}: ${claim.open[lang]}`}>
      <rect width="1080" height="674" fill="#120a08" />
      <text fontSize="56" fontWeight="800" fontStyle="italic" fill="#ff8a6b">
        {claim.title[lang].map((l, i) => (
          <tspan key={l} x="80" y={128 + i * 62}>{l}</tspan>
        ))}
      </text>
      <text fontSize="44" fill="#fff">
        {claim.text[lang].map((l, i) => (
          <tspan key={l} x="80" y={292 + i * 50}>{l}</tspan>
        ))}
      </text>
      <Mark x={80} y={510} s={74} />
      <path d="M372 674V226a60 60 0 0 1 60-60h568a60 60 0 0 1 60 60v448z" fill="#fff" />
      <rect x="690" y="194" width="52" height="8" rx="4" fill="#c4c4c4" />
      <rect x="434" y="254" width="564" height="340" rx="14" fill="#fff" stroke="#c9c9c9" strokeWidth="3" />
      <rect x="459" y="280" width="290" height="56" rx="8" fill="#dff5e1" />
      <text x="478" y="318" fontSize="29" fontWeight="700" fill="#2f7a3f">{claim.open[lang]}</text>
      <text x="459" y="388" fontSize="33" fontWeight="700" fill="#4d4d4d">{claim.bank[lang]}</text>
      <text x="459" y="462" fontSize="30" fill="#666">{claim.date[lang]}</text>
      <rect x="459" y="498" width="512" height="70" rx="6" fill="#a63f2a" />
      <text x="715" y="544" fontSize="31" fontWeight="500" fill="#fff" textAnchor="middle">{claim.cta[lang]}</text>
      <rect x="664" y="646" width="32" height="13" rx="6.5" fill="#a63f2a" />
      {[713, 737, 761].map((x) => (
        <circle key={x} cx={x} cy="652.5" r="6.5" fill="#d9d9d9" />
      ))}
    </svg>
  )
}

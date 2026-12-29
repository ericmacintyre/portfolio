import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent, type ReactNode } from 'react'
import { useLang, type L } from '../i18n'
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
      about={{ title: stages[stage].name, text: stages[stage].when }}
      top={<Stages at={stage} onPick={open} />}
      notice={ui.notice}
      glossary={glossary}
      onRestart={() => open(stage)}
    >
      <IPhone>
        <div className="chat">
          <ChatBar typing={typing} inert={platform !== null} />

          {platform !== null && <Platform offers={offers} first={platform} onBack={() => setPlatform(null)} onRestart={() => open(stage)} />}

          <div className="chat__log" inert={platform !== null} ref={log} role="log" tabIndex={0} aria-label={ui.log[lang]}>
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
                        <Shield />
                        <span className="fgc__play"><svg viewBox="0 0 24 24"><path d="M8 5.5v13l11-6.5z" /></svg></span>
                        <small>1:28</small>
                      </div>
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
  const ref = useRef<HTMLDivElement>(null)
  function onKey(e: KeyboardEvent) {
    const to = { ArrowRight: (at + 1) % 3, ArrowLeft: (at + 2) % 3, Home: 0, End: 2 }[e.key]
    if (to === undefined) return
    e.preventDefault()
    onPick(to as Stage)
    ;(ref.current?.children[to] as HTMLElement | undefined)?.focus()
  }
  return (
    <div className="stages" role="tablist" aria-label={ui.stages[lang]} ref={ref} onKeyDown={onKey}>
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

const banner: L[] = [
  { pt: 'Passo a passo do FGC', en: 'FGC step by step' },
  { pt: 'Sua garantia já pode ser solicitada', en: 'You can now claim your guarantee' },
  { pt: 'Seu dinheiro está de volta', en: 'Your money is back' },
]

function Banner({ stage }: { stage: Stage }) {
  const lang = useLang()
  return (
    <div className="fgc__banner">
      <p>{banner[stage][lang]}</p>
      {stage === 0 && <Shield />}
      {stage === 1 && <Shield check />}
      {stage === 2 && <Coins />}
    </div>
  )
}

/* Ilustrações próprias: nada de logotipo do FGC nem peças da empresa. */
function Shield({ check }: { check?: boolean }) {
  return (
    <svg className="fgc__pic" viewBox="0 0 120 120" aria-hidden="true">
      <path d="M60 12l38 14v30c0 26-16 42-38 52-22-10-38-26-38-52V26z" fill="#ff8a6b" fillOpacity=".16" stroke="#ff8a6b" strokeWidth="5" strokeLinejoin="round" />
      {check ? (
        <path d="M42 60l13 13 24-26" fill="none" stroke="#fff" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
      ) : (
        <path d="M42 46h36M42 60h36M42 74h22" fill="none" stroke="#fff" strokeWidth="6" strokeLinecap="round" />
      )}
    </svg>
  )
}

function Coins() {
  return (
    <svg className="fgc__pic" viewBox="0 0 120 120" aria-hidden="true">
      {[92, 76, 60].map((y) => (
        <path key={y} d={`M14 ${y}v10c0 6 14 10 30 10s30-4 30-10V${y}`} fill="#5c2417" stroke="#ff8a6b" strokeWidth="4" />
      ))}
      <ellipse cx="44" cy="60" rx="30" ry="10" fill="#ff8a6b" />
      <path d="M92 74V24M74 42l18-18 18 18" fill="none" stroke="#fff" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

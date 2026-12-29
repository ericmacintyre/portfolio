import { useEffect, useRef, useState, type ReactNode } from 'react'
import { cap, useLang, type Lang, type L } from '../i18n'
import { balance, ui, type Offer } from './chatDemoData'

// A plataforma, no fim dos fluxos de reinvestimento e do FGC: prateleira → detalhes → valor →
// resumo → assinatura → comprovante.
// Recriada sem o nome da empresa. Produtos, taxas, limites, notas e saldo são inventados.
// Não trocar por dados reais.

type Step = { kind: 'shelf' } | { kind: 'details'; offer: number } | { kind: 'amount' | 'summary' | 'sign' | 'done'; offer: number; cents: number }

const icons = {
  rate: 'M3 14l5-5 3 3 6-7M12.5 5H17v4.5',
  money: 'M10 2.5v15M13.5 6.2C13 5 11.7 4.5 10 4.5c-2 0-3.5 1-3.5 2.7 0 3.8 7.2 1.8 7.2 5.6 0 1.7-1.6 2.7-3.7 2.7-1.9 0-3.2-.6-3.8-1.9',
  liquidity: 'M3 7h12M12 4l3 3-3 3M17 13H5M8 10l-3 3 3 3',
  shield: 'M10 2.5l6 2V10c0 3.8-2.6 6.3-6 7.5C6.6 16.3 4 13.8 4 10V4.5z',
  bag: 'M7.5 5.5h5M8 5.5L6.8 2.8h6.4L12 5.5c3 1.6 4.5 4.6 4.5 7.3 0 3-1.7 4.4-4.3 4.4H7.8c-2.6 0-4.3-1.4-4.3-4.4C3.5 10.1 5 7.1 8 5.5',
}

function Icon({ d }: { d: string }) {
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true">
      <path d={d} />
    </svg>
  )
}

export function Platform({ offers, first, onBack, onRestart }: { offers: Offer[]; first: number; onBack: () => void; onRestart: () => void }) {
  const [step, setStep] = useState<Step>({ kind: 'shelf' })
  // a prateleira volta na mesma altura em que a pessoa a deixou
  const shelfTop = useRef(0)

  if (step.kind === 'details')
    return (
      <Details key="details" o={offers[step.offer]} onBack={() => setStep({ kind: 'shelf' })} onInvest={() => setStep({ kind: 'amount', offer: step.offer, cents: 0 })} />
    )
  if (step.kind === 'amount')
    return (
      <Amount
        key="amount"
        o={offers[step.offer]}
        start={step.cents}
        onBack={() => setStep({ kind: 'details', offer: step.offer })}
        onNext={(cents) => setStep({ ...step, kind: 'summary', cents })}
      />
    )
  if (step.kind === 'summary' || step.kind === 'sign')
    return (
      <Summary
        key="summary"
        o={offers[step.offer]}
        cents={step.cents}
        signing={step.kind === 'sign'}
        onBack={() => setStep({ ...step, kind: 'amount' })}
        onSign={(open) => setStep({ ...step, kind: open ? 'sign' : 'summary' })}
        onDone={() => setStep({ ...step, kind: 'done' })}
      />
    )
  if (step.kind === 'done') return <Receipt key="done" o={offers[step.offer]} cents={step.cents} onChat={onBack} onRestart={onRestart} />
  return (
    <Shelf
      key="shelf"
      offers={offers}
      first={first}
      top={shelfTop.current}
      onBack={onBack}
      onOpen={(offer, top) => {
        shelfTop.current = top
        setStep({ kind: 'details', offer })
      }}
    />
  )
}

function Screen({ label, title, backLabel, onBack, top = 0, footer, children }: {
  label: string
  title?: string
  backLabel: string
  onBack: () => void
  top?: number
  footer?: ReactNode
  children: (scroll: () => number) => ReactNode
}) {
  const back = useRef<HTMLButtonElement>(null)
  const scroll = useRef<HTMLDivElement>(null)
  useEffect(() => {
    back.current?.focus({ preventScroll: true })
    if (scroll.current) scroll.current.scrollTop = top
    // só na entrada da tela
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  return (
    <div className="plat" role="region" aria-label={label}>
      <header>
        <button ref={back} type="button" onClick={onBack} aria-label={backLabel}>
          <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M17 10H3M9 4l-6 6 6 6" /></svg>
        </button>
        {title && <strong>{title}</strong>}
      </header>
      <div ref={scroll} className="plat__scroll" tabIndex={0} aria-label={label}>
        {children(() => scroll.current?.scrollTop ?? 0)}
      </div>
      {footer}
    </div>
  )
}

function Shelf({ offers, first, top, onBack, onOpen }: { offers: Offer[]; first: number; top: number; onBack: () => void; onOpen: (offer: number, top: number) => void }) {
  const lang = useLang()
  const list = [first, ...offers.map((_, i) => i).filter((i) => i !== first)]
  return (
    <Screen label={ui.platform[lang]} title={ui.shelf[lang]} backLabel={ui.back[lang]} onBack={onBack} top={top}>
      {(scroll) => (
        <>
          <p className="plat__filters" aria-hidden="true">
            <span>{ui.filters[lang]} ⌄</span>
            <span>{ui.f2[lang]}</span>
            <span>{ui.f3[lang]}</span>
          </p>
          <p className="plat__count">
            <span>{lang === 'pt' ? `${list.length} ativos` : `${list.length} assets`}</span>
            <strong aria-hidden="true">{ui.sort[lang]} ⇅</strong>
          </p>
          {list.map((i) => {
            const o = offers[i]
            return (
              <article key={o.name.pt} className="plat__card">
                <h4>{o.name[lang]}</h4>
                <p className="plat__kind">
                  {ui.shelf[lang]} - {o.index[lang]}
                </p>
                <Tags o={o} />
                <dl>
                  <Rows
                    rows={[
                      [ui.rate, o.rate],
                      [ui.minimum, o.min],
                      [ui.redemption, ui.liqV],
                      [ui.due, o.due],
                    ]}
                  />
                </dl>
                {/* os dois abrem os detalhes: as condições vêm antes do dinheiro */}
                <p className="plat__cta">
                  <button type="button" onClick={() => onOpen(i, scroll())}>
                    {ui.more[lang]}
                    <span className="sr-only"> {o.name[lang]}</span>
                  </button>
                  <button type="button" onClick={() => onOpen(i, scroll())}>
                    {ui.investShort[lang]}
                    <span className="sr-only"> {o.name[lang]}</span>
                  </button>
                </p>
              </article>
            )
          })}
        </>
      )}
    </Screen>
  )
}

function Tags({ o }: { o: Offer }) {
  const lang = useLang()
  return (
    <p className="plat__tags">
      <span>{lang === 'pt' ? `Risco ${o.risk.pt}` : `${o.risk.en} risk`}</span>
      <span>{o.tag[lang]}</span>
    </p>
  )
}

function Rows({ rows }: { rows: [L, L][] }) {
  const lang = useLang()
  return rows.map(([k, v]) => (
    <div key={k.en}>
      <dt>{k[lang]}</dt>
      <dd>{v[lang]}</dd>
    </div>
  ))
}

function Details({ o, onBack, onInvest }: { o: Offer; onBack: () => void; onInvest: () => void }) {
  const lang = useLang()
  const main: [string, L, L][] = [
    [icons.rate, ui.pRate, o.rate],
    [icons.money, ui.dMin, o.min],
    [icons.liquidity, ui.liq, ui.liqV],
    [icons.shield, ui.dRisk, o.rating],
  ]
  return (
    <Screen
      label={o.name[lang]}
      title={ui.shelf[lang]}
      backLabel={ui.backShelf[lang]}
      onBack={onBack}
      footer={
        <div className="plat__foot">
          <button type="button" className="plat__main" onClick={onInvest}>
            {ui.investShort[lang]}
          </button>
        </div>
      }
    >
      {() => (
        <>
          <span className="plat__badge">
            <Icon d={icons.bag} />
          </span>
          <h4 className="plat__title">{o.name[lang]}</h4>
          <Tags o={o} />
          <dl className="plat__facts">
            {main.map(([d, k, v]) => (
              <div key={k.en}>
                <dt>
                  <span>
                    <Icon d={d} />
                  </span>
                  {k[lang]}
                </dt>
                <dd>{v[lang]}</dd>
              </div>
            ))}
          </dl>
          <details className="plat__more" open>
            <summary>{ui.pDetails[lang]}</summary>
            <dl>
              <Rows
                rows={[
                  [ui.pMax, o.max],
                  [ui.due, o.due],
                  [ui.pInterest, ui.liqV],
                  [ui.pAmort, ui.liqV],
                  [ui.pMinQty, o.minQty],
                  [ui.pMaxQty, o.maxQty],
                  [ui.pUnit, o.unit],
                ]}
              />
            </dl>
          </details>
          <details className="plat__more" open>
            <summary>{ui.pFgc[lang]}</summary>
            <p>{(o.fgc ? ui.pFgcYes : ui.pFgcNo)[lang]}</p>
          </details>
        </>
      )}
    </Screen>
  )
}

/** Centavos em reais: "R$ 1.000,00" em português, "R$1,000.00" em inglês. */
function money(cents: number, lang: Lang, symbol = true) {
  const n = (cents / 100).toLocaleString(lang === 'pt' ? 'pt-BR' : 'en-US', { minimumFractionDigits: 2 })
  return symbol ? (lang === 'pt' ? `R$ ${n}` : `R$${n}`) : n
}

/** O valor do investimento. */
function Amount({ o, start, onBack, onNext }: { o: Offer; start: number; onBack: () => void; onNext: (cents: number) => void }) {
  const lang = useLang()
  const [cents, setCents] = useState(start)
  const { min, unit } = o.cents

  const error =
    cents === 0 ? null : cents > balance ? ui.aOver[lang] : cents < min ? `${ui.aMin[lang]} ${money(min, lang)}` : cents % unit ? `${ui.aStep[lang]} ${money(unit, lang)}` : null
  const valid = cents > 0 && !error

  return (
    <Screen
      label={ui.aTitle[lang]}
      backLabel={ui.backDetails[lang]}
      onBack={onBack}
      footer={
          <div className="plat__sheet">
            <p>
              <strong>{ui.aRisk[lang]}</strong>
              <span>{valid ? cap(o.risk[lang]) : ui.aRiskWait[lang]}</span>
            </p>
            <button type="button" className="plat__main" disabled={!valid} onClick={() => onNext(cents)}>
              {ui.aNext[lang]}
            </button>
          </div>
      }
    >
      {() => (
        <div className="plat__amount">
          <p className="plat__steps" aria-hidden="true">
            <i />
            <i />
          </p>
          <h4 className="plat__ask">{ui.aTitle[lang]}</h4>
          <p className="plat__balance">
            {ui.aBalance[lang]} {money(balance, lang)}
          </p>
          <label className={`plat__field${error ? ' is-error' : ''}`}>
            <span aria-hidden="true">R$</span>
            <span className="sr-only">{ui.aField[lang]}</span>
            {/* como nos apps de banco: os dígitos entram pela direita, a partir dos centavos */}
            <input
              inputMode="numeric"
              autoComplete="off"
              value={money(cents, lang, false)}
              aria-invalid={error ? true : undefined}
              aria-describedby="plat-hint"
              onChange={(e) => setCents(Number(e.target.value.replace(/\D/g, '').slice(0, 9)))}
              onSelect={(e) => {
                const end = e.currentTarget.value.length
                if (e.currentTarget.selectionStart !== e.currentTarget.selectionEnd) return
                if (e.currentTarget.selectionStart !== end) e.currentTarget.setSelectionRange(end, end)
              }}
              onKeyDown={(e) => e.key === 'Enter' && valid && onNext(cents)}
            />
          </label>
          <p id="plat-hint" className={`plat__hint${error ? ' is-error' : ''}`} aria-live="polite">
            {error ?? `${ui.aMin[lang]} ${money(min, lang)}`}
          </p>
          <p className="plat__chips">
            {[100_000, 200_000].map((v) => (
              <button key={v} type="button" disabled={cents + v > balance} onClick={() => setCents(cents + v)}>
                <span className="sr-only">{ui.aAdd[lang]} </span>
                <span aria-hidden="true">+ </span>
                {money(v, lang)}
              </button>
            ))}
            <button type="button" onClick={() => setCents(balance - (balance % unit))}>
              {ui.aTotal[lang]}
            </button>
          </p>
          <dl>
            <Rows
              rows={[
                [ui.aMaxV, o.max],
                [ui.pUnit, o.unit],
                [ui.aQty, { pt: String(Math.floor(cents / unit)), en: String(Math.floor(cents / unit)) }],
                [ui.aDate, ui.today],
              ]}
            />
          </dl>
        </div>
      )}
    </Screen>
  )
}

/** O resumo: tudo o que vai ser contratado, em uma tela só, e a assinatura por cima. */
function Summary({ o, cents, signing, onBack, onSign, onDone }: { o: Offer; cents: number; signing: boolean; onBack: () => void; onSign: (open: boolean) => void; onDone: () => void }) {
  const lang = useLang()
  const [agreed, setAgreed] = useState(false)
  const qty = String(cents / o.cents.unit)
  return (
    <>
      <Screen
        label={ui.sTitle[lang]}
        backLabel={ui.backAmount[lang]}
        onBack={onBack}
        footer={
          <div className="plat__sheet" inert={signing}>
            <label className="plat__agree">
              <input type="checkbox" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} />
              <span>{ui.sTerms[lang]}</span>
            </label>
            <button type="button" className="plat__main" disabled={!agreed} onClick={() => onSign(true)}>
              {ui.sNext[lang]}
            </button>
          </div>
        }
      >
        {() => (
          <div className="plat__amount" inert={signing}>
            <p className="plat__steps is-last" aria-hidden="true">
              <i />
              <i />
            </p>
            <h4 className="plat__ask">{ui.sTitle[lang]}</h4>
            <div className="plat__hero">
              <span>{ui.sYou[lang]}</span>
              <strong>{money(cents, lang)}</strong>
              <span>{o.name[lang]}</span>
            </div>
            <dl className="plat__sum">
              <Rows
                rows={[
                  [ui.rate, o.rate],
                  [ui.due, o.due],
                  [ui.liq, ui.liqV],
                  [ui.aQty, { pt: qty, en: qty }],
                  [ui.sTax, o.taxFree ? ui.sTaxNo : ui.sTaxYes],
                  [ui.aDate, ui.today],
                  [ui.sAfter, { pt: money(balance - cents, 'pt'), en: money(balance - cents, 'en') }],
                ]}
              />
            </dl>
          </div>
        )}
      </Screen>
      {signing && <Sign onClose={() => onSign(false)} onDone={onDone} />}
    </>
  )
}

/** Assinatura eletrônica. Já vem preenchida: ninguém deve digitar uma senha de verdade aqui. */
function Sign({ onClose, onDone }: { onClose: () => void; onDone: () => void }) {
  const lang = useLang()
  const [sending, setSending] = useState(false)
  const main = useRef<HTMLButtonElement>(null)
  const timer = useRef(0)
  useEffect(() => {
    main.current?.focus({ preventScroll: true })
    return () => window.clearTimeout(timer.current)
  }, [])
  return (
    <div
      className="plat__sign"
      role="dialog"
      aria-modal="true"
      aria-label={ui.gTitle[lang]}
      onKeyDown={(e) => {
        if (e.key !== 'Escape') return
        e.stopPropagation()
        onClose()
      }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div>
        <header>
          <h4>{ui.gTitle[lang]}</h4>
          <button type="button" onClick={onClose} aria-label={ui.backSummary[lang]}>
            <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 5l10 10M15 5L5 15" /></svg>
          </button>
        </header>
        <p>{ui.gText[lang]}</p>
        <p className="plat__pin" role="img" aria-label={ui.gField[lang]}>
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <i key={i} />
          ))}
        </p>
        <button
          ref={main}
          type="button"
          className="plat__main"
          aria-busy={sending}
          onClick={() => {
            if (sending) return
            setSending(true)
            timer.current = window.setTimeout(onDone, 1100)
          }}
        >
          {(sending ? ui.gWait : ui.gNext)[lang]}
        </button>
      </div>
    </div>
  )
}

/** O comprovante, última tela. */
function Receipt({ o, cents, onChat, onRestart }: { o: Offer; cents: number; onChat: () => void; onRestart: () => void }) {
  const lang = useLang()
  const title = useRef<HTMLHeadingElement>(null)
  useEffect(() => title.current?.focus({ preventScroll: true }), [])
  return (
    <div className="plat plat--done" role="region" aria-label={ui.okTitle[lang]}>
      <div className="plat__scroll">
        <span className="plat__check">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5.5 12.5l4.5 4.5 8.5-9.5" /></svg>
        </span>
        <h4 className="plat__title" ref={title} tabIndex={-1}>
          {ui.okTitle[lang]}
        </h4>
        <p>{ui.okText[lang]}</p>
        <article className="plat__card">
          <h4>{o.name[lang]}</h4>
          <dl>
            <Rows
              rows={[
                [ui.okValue, { pt: money(cents, 'pt'), en: money(cents, 'en') }],
                [ui.rate, o.rate],
                [ui.due, o.due],
                [ui.okStatus, ui.okStatusV],
              ]}
            />
          </dl>
        </article>
        <p className="plat__note">{ui.endText[lang]}</p>
      </div>
      <div className="plat__foot">
        <button type="button" className="plat__main" onClick={onChat}>
          {ui.back[lang]}
        </button>
        <button type="button" className="plat__second" onClick={onRestart}>
          {ui.restart[lang]}
        </button>
      </div>
    </div>
  )
}

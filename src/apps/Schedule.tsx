import { usePill } from '../lib/usePill'
import { useEffect, useId, useMemo, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { profile } from '../data/profile'
import { openExternal, whatsappHref } from '../os/actions'
import { cap, useLang, useT } from '../i18n'
import type { StringKey } from '../i18n/strings'
import { Dotted } from '../lib/Dotted'
import { holiday } from '../lib/holidays'
import {
  book,
  dayKey,
  fetchTaken,
  firstFree,
  freeDay,
  hasCalendar,
  hour,
  isOpen,
  lastDay,
  longDate,
  slotsOf,
  dayShift,
  visitorZone,
  zoneName,
  type DayKey,
} from '../lib/booking'
import './Schedule.css'

const c = profile.contact
const NONE = new Set<number>()

const countries = [
  ['BR', '55'], ['US', '1'], ['CA', '1'], ['PT', '351'], ['GB', '44'], ['IE', '353'], ['ES', '34'], ['FR', '33'], ['DE', '49'],
  ['IT', '39'], ['NL', '31'], ['CH', '41'], ['AR', '54'], ['CL', '56'], ['CO', '57'], ['MX', '52'], ['UY', '598'], ['AU', '61'], ['IN', '91'], ['AE', '971'],
] as const

function guessCountry() {
  const region = navigator.language.split('-')[1]?.toUpperCase()
  return countries.some(([code]) => code === region) ? region : 'BR'
}

type Field = 'slot' | 'name' | 'email' | 'message'
type Status = 'idle' | 'sending' | { meet?: string; slot: number; email: string }

/** Agenda e formulário. Sem conexão com o Google Agenda (`manual`), o horário vira uma sugestão enviada por WhatsApp ou e-mail. */
export function Schedule({ manual, onManual }: { manual: boolean; onManual: () => void }) {
  const t = useT()
  const lang = useLang()
  const locale = lang === 'pt' ? 'pt-BR' : 'en-US'
  const [extra, setExtra] = useState(false)
  const [now, setNow] = useState(() => Date.now())
  const [taken, setTaken] = useState<Set<number> | null>(hasCalendar ? null : NONE)
  // só há o que revelar se a agenda chegou a carregar na frente da pessoa
  const [waited] = useState(taken === null)
  const [picked, setPicked] = useState<DayKey | null>(null)
  const dayPill = usePill<HTMLDivElement>()
  const slotPill = usePill<HTMLDivElement>()
  const [month, setMonth] = useState<string | null>(null)
  const [slot, setSlot] = useState<number | null>(null)
  const [form, setForm] = useState({ name: '', email: '', phone: '', company: '', site: '', message: '', trap: '' })
  const [country, setCountry] = useState(guessCountry)
  const [errors, setErrors] = useState<Partial<Record<Field, StringKey>>>({})
  const [notice, setNotice] = useState<StringKey | null>(null)
  const [status, setStatus] = useState<Status>('idle')
  const root = useRef<HTMLFormElement>(null)
  const done = useRef<HTMLHeadingElement>(null)
  const uid = useId()

  async function load(signal?: AbortSignal) {
    try {
      const next = await fetchTaken(signal)
      setNow(Date.now())
      setTaken(next)
    } catch {
      if (signal?.aborted) return
      setTaken(NONE)
      onManual()
    }
  }

  useEffect(() => {
    if (!hasCalendar) return
    const ctrl = new AbortController()
    const timer = window.setTimeout(() => {
      ctrl.abort()
      setTaken(NONE)
      onManual()
    }, 15_000)
    void load(ctrl.signal).finally(() => window.clearTimeout(timer))
    return () => {
      window.clearTimeout(timer)
      ctrl.abort()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    if (typeof status === 'object') done.current?.focus()
  }, [status])

  const day = picked ?? (taken ? firstFree(taken, now) : null)
  const shown = month ?? (day ?? dayKey(now)).slice(0, 7)
  const busy = taken ?? NONE
  const first = new Date(`${shown}-01T12:00:00Z`)
  const total = new Date(Date.UTC(first.getUTCFullYear(), first.getUTCMonth() + 1, 0)).getUTCDate()
  const days = Array.from({ length: total }, (_, i) => `${shown}-${String(i + 1).padStart(2, '0')}`)
  // feriados do mês que ainda não passaram; dias seguidos com o mesmo nome (Carnaval) viram um item só
  const holidays: { label: string; name: string }[] = []
  for (const d of days) {
    const name = d >= dayKey(now) ? holiday(d)?.[lang] : undefined
    if (!name) continue
    const n = String(Number(d.slice(8)))
    const last = holidays[holidays.length - 1]
    if (last?.name === name) last.label += lang === 'pt' ? ` e ${n}` : ` & ${n}`
    else holidays.push({ label: n, name })
  }

  const weekdays = useMemo(
    () =>
      Array.from({ length: 7 }, (_, i) =>
        cap(new Intl.DateTimeFormat(locale, { weekday: 'short', timeZone: 'UTC' }).format(Date.UTC(2026, 1, 1 + i)).replace('.', '')),
      ),
    [locale],
  )

  function moveMonth(delta: number) {
    setMonth(new Date(Date.UTC(first.getUTCFullYear(), first.getUTCMonth() + delta, 1)).toISOString().slice(0, 7))
  }

  function set(k: keyof typeof form, v: string) {
    setForm((f) => ({ ...f, [k]: v }))
    if (k in errors) setErrors((e) => ({ ...e, [k]: undefined }))
  }

  const phone = form.phone.trim() ? `+${countries.find(([code]) => code === country)![1]} ${form.phone.trim()}` : ''
  const when = (ms: number) => cap(t('book.when', { date: longDate(ms, locale), time: hour(ms, locale) }))

  // o visitante vê tudo no próprio fuso; o que vai para o Eric (e-mail, WhatsApp) sai no de São Paulo
  const whenHere = (ms: number) => {
    const { zone } = visitorZone(ms)
    return cap(t('book.when', { date: longDate(ms, locale, zone), time: hour(ms, locale, zone) }))
  }

  function validate() {
    const e: Partial<Record<Field, StringKey>> = {}
    if (slot === null) e.slot = 'book.errSlot'
    if (!form.name.trim()) e.name = 'book.errName'
    if (!/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(form.email.trim())) e.email = 'book.errEmail'
    if (!form.message.trim()) e.message = 'book.errMessage'
    setErrors(e)
    const bad = (['slot', 'name', 'email', 'message'] as const).find((k) => e[k])
    if (bad) {
      const el = root.current?.querySelector<HTMLElement>(bad === 'slot' ? '.sched__cal button[aria-pressed="true"], .sched__day:not(:disabled)' : `[name="${bad}"]`)
      el?.focus()
    }
    return !bad
  }

  const details = () =>
    [
      form.message.trim(),
      '',
      ...[
        [t('book.email'), form.email.trim()],
        [t('book.phone'), phone],
        [t('book.company'), form.company.trim()],
        [t('book.site'), form.site.trim()],
      ]
        .filter(([, v]) => v)
        .map(([k, v]) => `${k}: ${v}`),
    ].join('\n')
  // no meio da frase, em português, o dia da semana volta a ser minúsculo
  const inline = (ms: number) => when(ms).replace(/^./, (ch) => (lang === 'pt' ? ch.toLowerCase() : ch))

  function suggest(via: 'whatsapp' | 'mail') {
    if (!validate()) return
    const text = `${t('book.draft', { name: form.name.trim(), when: inline(slot!) })}\n\n${details()}`
    if (via === 'whatsapp') openExternal(whatsappHref(text))
    else window.location.href = `mailto:${c.email}?subject=${encodeURIComponent(t('contact.tabSchedule'))}&body=${encodeURIComponent(text)}`
  }

  async function submit(e: FormEvent) {
    e.preventDefault()
    if (status === 'sending') return
    if (manual) return suggest('whatsapp')
    setNotice(null)
    if (!validate()) return
    setStatus('sending')
    try {
      const r = await book({ ...form, phone, slot: slot!, lang })
      if (r.ok) {
        setStatus({ meet: r.meet, slot: slot!, email: form.email.trim() })
        setTaken(new Set(busy).add(slot!))
        return
      }
      setStatus('idle')
      setNotice(r.reason === 'taken' ? 'book.errTaken' : r.reason === 'limit' ? 'book.errLimit' : 'book.errSend')
      if (r.reason === 'taken') {
        setTaken(new Set(busy).add(slot!))
        setSlot(null)
        void load()
      }
    } catch {
      setStatus('idle')
      setNotice('book.errSend')
    }
  }

  if (typeof status === 'object') {
    const { same } = visitorZone(status.slot)
    return (
      <section className="sched sched--done">
        <span className="sched__ok" aria-hidden="true">
          <svg viewBox="0 0 24 24"><path d="M5 12.500l4.5 4.500L19 7.5" /></svg>
        </span>
        <h2 ref={done} tabIndex={-1}>
          <Dotted>{t('book.done')}</Dotted>
        </h2>
        <p className="sched__when">{whenHere(status.slot)}</p>
        <p>{same ? t('book.zone') : t('book.inSp', { when: when(status.slot) })}</p>
        <p>{t('book.doneLead', { email: status.email })}</p>
        <p>{t('book.doneWhats')}</p>
        <div className="mail__actions">
          <a
            className="btn btn--primary btn--whats"
            href={whatsappHref(`${t('book.confirmed', { name: form.name.trim(), when: inline(status.slot) })}\n\n${details()}`)}
            target="_blank"
            rel="noopener noreferrer"
          >
            {t('book.whats')}
          </a>
          {status.meet && (
            <a className="btn" href={status.meet} target="_blank" rel="noopener noreferrer">
              {t('book.meet')}
            </a>
          )}
          <button
            type="button"
            className="btn"
            onClick={() => {
              setSlot(null)
              setPicked(null)
              setMonth(null)
              setStatus('idle')
            }}
          >
            {t('book.again')}
          </button>
        </div>
      </section>
    )
  }

  const here = visitorZone(slot ?? slotsOf(day ?? dayKey(now))[0])

  function field(k: 'name' | 'email' | 'company' | 'site', props: { type?: string; autoComplete: string; placeholder?: string; inputMode?: 'url' | 'email' }) {
    const required = k === 'name' || k === 'email'
    const err = k === 'name' || k === 'email' ? errors[k] : undefined
    return (
      <Labeled id={`${uid}-${k}`} label={t(`book.${k}`)} optional={!required} error={err && t(err)} wide={k === 'site'}>
        <input
          id={`${uid}-${k}`}
          name={k}
          value={form[k]}
          maxLength={k === 'site' ? 200 : 120}
          aria-required={required || undefined}
          aria-invalid={err ? true : undefined}
          aria-describedby={err ? `${uid}-${k}-err` : undefined}
          onChange={(e) => set(k, e.target.value)}
          {...props}
        />
      </Labeled>
    )
  }

  return (
    <form ref={root} className="sched" noValidate onSubmit={submit}>
      <div className="sched__card" aria-busy={taken === null}>
        <div className="sched__cal">
          <div className="sched__month">
            <button type="button" className="tool-btn" aria-label={t('book.prevMonth')} disabled={shown <= dayKey(now).slice(0, 7)} onClick={() => moveMonth(-1)}>
              <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M10 3L5 8l5 5" /></svg>
            </button>
            <p aria-live="polite">{cap(new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(first))}</p>
            <button type="button" className="tool-btn" aria-label={t('book.nextMonth')} disabled={shown >= lastDay(now).slice(0, 7)} onClick={() => moveMonth(1)}>
              <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M6 3l5 5-5 5" /></svg>
            </button>
          </div>
          <div className="sched__grid pill" ref={dayPill}>
            {weekdays.map((w) => (
              <span key={w} className="sched__wd" aria-hidden="true">{w}</span>
            ))}
            {days.map((d, i) => (
              <button
                key={d}
                type="button"
                className={`sched__day${holiday(d) ? ' is-holiday' : ''}`}
                title={holiday(d)?.[lang]}
                style={i === 0 ? { gridColumnStart: first.getUTCDay() + 1 } : undefined}
                aria-pressed={d === day}
                aria-label={[longDate(Date.parse(`${d}T12:00:00-03:00`), locale), holiday(d) && t('book.holiday', { name: holiday(d)![lang] })].filter(Boolean).join('. ')}
                disabled={taken === null || !freeDay(d, busy, now)}
                onClick={() => {
                  setPicked(d)
                  setSlot(null)
                }}
              >
                {i + 1}
              </button>
            ))}
          </div>
          {holidays.length > 0 && (
            <ul className="sched__holidays">
              {holidays.map((h) => (
                <li key={h.label}>
                  <strong>{h.label}</strong> {t('book.holiday', { name: h.name })}
                </li>
              ))}
            </ul>
          )}
        </div>

        <div ref={slotPill} className={`sched__slots pill${waited && taken !== null ? ' handoff' : ''}`} role="group" aria-label={t('book.times')}>
          {(day ? slotsOf(day) : slotsOf(dayKey(now))).map((s) => {
            const open = taken !== null && day !== null && isOpen(s, busy, now)
            return (
              <button
                key={s}
                type="button"
                className={`sched__slot${taken === null ? ' is-loading skeleton' : ''}`}
                aria-pressed={s === slot}
                disabled={!open}
                onClick={() => {
                  setSlot(s)
                  setErrors((e) => ({ ...e, slot: undefined }))
                  setNotice(null)
                }}
              >
                {hour(s, locale, here.zone)}
                {dayShift(s, here.zone) !== 0 && <small>{t(dayShift(s, here.zone) > 0 ? 'book.nextDay' : 'book.prevDay')}</small>}
              </button>
            )
          })}
        </div>

        <div className="sched__summary" aria-live="polite">
          <strong className={errors.slot ? 'is-error' : undefined}>
            {taken === null ? t('book.loading') : slot !== null ? whenHere(slot) : t(errors.slot === 'book.errSlot' && day ? 'book.errTime' : (errors.slot ?? (day ? 'book.chooseTime' : 'book.choose')))}
          </strong>
          <span>{here.same ? t('book.zone') : t('book.zoneYours', { zone: zoneName(here.zone) })}</span>
          {!here.same && slot !== null && <span>{t('book.inSp', { when: when(slot) })}</span>}
        </div>
      </div>

      <div className="sched__fields">
        {field('name', { autoComplete: 'name' })}
        {field('email', { type: 'email', autoComplete: 'email', inputMode: 'email' })}
        <Labeled id={`${uid}-phone`} label={t('book.phone')} optional>
          <span className="sched__phone">
            <select value={country} onChange={(e) => setCountry(e.target.value)} aria-label={t('book.country')} autoComplete="off">
              {countries.map(([code, dial]) => (
                <option key={code} value={code}>
                  {code} +{dial}
                </option>
              ))}
            </select>
            <input
              id={`${uid}-phone`}
              name="phone"
              type="tel"
              autoComplete="tel-national"
              maxLength={24}
              placeholder={country === 'BR' ? '00 00000-0000' : undefined}
              value={form.phone}
              onChange={(e) => set('phone', e.target.value)}
            />
          </span>
        </Labeled>
        {extra ? (
          <>
            {field('company', { autoComplete: 'organization' })}
            {field('site', { autoComplete: 'url', inputMode: 'url', placeholder: 'www.' })}
          </>
        ) : (
          <div className="sched__more">
            <button type="button" className="btn" onClick={() => {
                setExtra(true)
                // o botão some: o foco segue para o primeiro campo que ele abriu
                requestAnimationFrame(() => document.getElementById(`${uid}-company`)?.focus())
              }}>
              {t('book.more')}
            </button>
          </div>
        )}
        <Labeled id={`${uid}-message`} label={t('book.message')} error={errors.message && t(errors.message)} wide>
          <textarea
            id={`${uid}-message`}
            name="message"
            rows={3}
            maxLength={1500}
            aria-required
            aria-invalid={errors.message ? true : undefined}
            aria-describedby={errors.message ? `${uid}-message-err` : undefined}
            value={form.message}
            onChange={(e) => set('message', e.target.value)}
          />
        </Labeled>
        <input className="sched__trap" tabIndex={-1} aria-hidden="true" autoComplete="off" name="fax" value={form.trap} onChange={(e) => set('trap', e.target.value)} />
      </div>

      {notice && (
        <p className="sched__notice" role="alert">
          {t(notice)}
        </p>
      )}

      <div className="mail__actions">
        {manual ? (
          <>
            <button type="submit" className="btn btn--primary">{t('book.sendWhats')}</button>
            <button type="button" className="btn" onClick={() => suggest('mail')}>{t('book.sendMail')}</button>
          </>
        ) : (
          <button type="submit" className={`btn btn--primary btn--progress${status === 'sending' ? ' is-busy' : ''}`} aria-busy={status === 'sending'} disabled={taken === null || status === 'sending'}>
            {/* o texto continua ocupando o lugar dele, para a barra ter a largura do botão */}
            <span aria-hidden={status === 'sending' || undefined}>{t('book.submit')}</span>
            {status === 'sending' && <span className="sr-only">{t('book.sending')}</span>}
          </button>
        )}
      </div>
    </form>
  )
}

function Labeled({ id, label, optional, error, wide, children }: { id: string; label: string; optional?: boolean; error?: string; wide?: boolean; children: ReactNode }) {
  const t = useT()
  return (
    <div className={`sched__field${wide ? ' sched__field--wide' : ''}`}>
      <label htmlFor={id}>
        {label}
        <small className={optional ? undefined : 'is-required'}>{t(optional ? 'book.optional' : 'book.required')}</small>
      </label>
      {children}
      {error && (
        <p className="sched__err" id={`${id}-err`}>
          {error}
        </p>
      )}
    </div>
  )
}

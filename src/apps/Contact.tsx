import { usePill } from '../lib/usePill'
import { CopyIcon, useCopied } from '../lib/copied'
import { useRef, useState } from 'react'
import { profile } from '../data/profile'
import { useT, useLang } from '../i18n'
import { useShell } from '../os/Window'
import { useUI, copyText, type ContactTab } from '../os/ui'
import { vcardHref, whatsappHref } from '../os/actions'
import { AppIcon, type IconName } from '../brand/icons'
import { Dotted } from '../lib/Dotted'
import { hasCalendar } from '../lib/booking'
import { Schedule } from './Schedule'
import './Contact.css'

const c = profile.contact

const tabs: ContactTab[] = ['schedule', 'write']

/** Duas abas: agendar uma conversa ou escrever. A mensagem nova sai já endereçada ao Eric. "Escrever e-mail" leva o texto para o app de e-mail de quem visita. */
export function Contact() {
  const pill = usePill<HTMLDivElement>()
  const topicPill = usePill<HTMLDivElement>()
  const [copied, copyIt] = useCopied()
  const t = useT()
  const lang = useLang()
  const { mobile } = useShell()
  const toast = useUI((s) => s.toast)
  const tab = useUI((s) => s.contactTab)
  const setTab = useUI((s) => s.setContactTab)
  const tabRefs = useRef<Partial<Record<ContactTab, HTMLButtonElement | null>>>({})
  const [manual, setManual] = useState(!hasCalendar)
  const [subject, setSubject] = useState<string | null>(null)
  const [body, setBody] = useState<string | null>(null)

  // enquanto a pessoa não edita, o rascunho acompanha o idioma
  const subj = subject ?? t('contact.subjectValue')
  const text = body ?? t('contact.body')
  const topics = [t('contact.topic1'), t('contact.topic2'), t('contact.topic3')]
  const whats = whatsappHref(text)
  const mailto = `mailto:${c.email}?subject=${encodeURIComponent(subj)}&body=${encodeURIComponent(text)}`

  const channels: { icon: IconName; label: string; detail: string; href: string; external?: boolean; download?: string }[] = [
    { icon: 'whatsapp', label: 'WhatsApp', detail: c.phoneDisplay, href: whats, external: true },
    { icon: 'phone', label: t('contact.call'), detail: c.phoneDisplay, href: c.phoneHref },
    { icon: 'linkedin', label: 'LinkedIn', detail: 'eric-macintyre', href: c.linkedin, external: true },
    { icon: 'behance', label: 'Behance', detail: 'ericmacintyre1', href: c.behance, external: true },
    { icon: 'instagram', label: 'Instagram', detail: c.instagramHandle, href: c.instagram, external: true },
  ]

  /** No computador, muita gente não tem como ligar: o número também vai para a área de transferência. */
  async function call() {
    if (window.matchMedia('(pointer: coarse)').matches) return
    if (await copyText(c.phoneDisplay)) toast(t('contact.phoneCopied'), c.phoneDisplay)
  }

  async function copy() {
    if (await copyIt(c.email)) toast(t('contact.copied'), c.email)
  }

  return (
    <div className={`mail${mobile ? ' mail--mobile' : ''}`}>
      {!mobile && (
        <header className="toolbar" data-drag>
          <p className="toolbar__title">{t(tab === 'schedule' ? 'contact.tabSchedule' : 'menu.newMail')}</p>
          <span className="toolbar__spacer" />
        </header>
      )}

      <header className="mail__intro">
        <h1 className="eyebrow">
          <Dotted>{t('contact.title')}</Dotted>
        </h1>
        <p>{t(tab === 'write' ? 'contact.lead' : manual ? 'book.leadManual' : 'book.lead')}</p>
        <div ref={pill} className="mail__tabs pill" role="tablist" aria-label={t('contact.tabs')}>
          {tabs.map((id) => (
            <button
              key={id}
              ref={(el) => {
                tabRefs.current[id] = el
              }}
              type="button"
              role="tab"
              id={`contact-tab-${id}`}
              aria-controls={`contact-panel-${id}`}
              aria-selected={tab === id}
              tabIndex={tab === id ? 0 : -1}
              className="mail__tab"
              onClick={() => setTab(id)}
              onKeyDown={(e) => {
                if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return
                e.preventDefault()
                const other = id === 'schedule' ? 'write' : 'schedule'
                setTab(other)
                tabRefs.current[other]?.focus()
              }}
            >
              <svg viewBox="0 0 16 16" aria-hidden="true">
                {id === 'schedule' ? (
                  <path d="M2.5 4.5a1.5 1.5 0 0 1 1.5-1.5h8a1.5 1.5 0 0 1 1.5 1.5v7.500a1.5 1.5 0 0 1-1.5 1.5H4a1.5 1.5 0 0 1-1.5-1.5zM2.5 6.500h11M5.5 1.500v3M10.5 1.500v3" />
                ) : (
                  <path d="M2 4.500A1.5 1.5 0 0 1 3.5 3h9A1.5 1.5 0 0 1 14 4.500v7a1.5 1.5 0 0 1-1.5 1.500h-9A1.5 1.5 0 0 1 2 11.500zM2.5 4.500L8 8.500l5.5-4" />
                )}
              </svg>
              {t(id === 'schedule' ? 'contact.tabSchedule' : 'contact.tabWrite')}
            </button>
          ))}
        </div>
      </header>

      <div className="slide-in" style={{ ['--from' as string]: '-1.25rem' }} role="tabpanel" id="contact-panel-schedule" aria-labelledby="contact-tab-schedule" hidden={tab !== 'schedule'}>
        <Schedule manual={manual} onManual={() => setManual(true)} />
      </div>

      <div className="slide-in" style={{ ['--from' as string]: '1.25rem' }} role="tabpanel" id="contact-panel-write" aria-labelledby="contact-tab-write" hidden={tab !== 'write'}>
        <div ref={topicPill} className="mail__topics pill" role="group" aria-label={t('contact.topics')}>
          {topics.map((tp) => (
            <button key={tp} type="button" className="mail__topic" aria-pressed={subj === tp} onClick={() => setSubject(tp)}>
              {tp}
            </button>
          ))}
        </div>

      <form
        className="mail__compose"
        onSubmit={(e) => {
          e.preventDefault()
          window.location.href = mailto
        }}
      >
        <div className="mail__field">
          <span className="mail__label">{t('contact.to')}</span>
          <span className="mail__to">
            <span className="mail__pill">{profile.name}</span>
            <span className="mail__addr">{c.email}</span>
          </span>
          <button type="button" className="tool-btn" onClick={copy}>
            <CopyIcon done={copied !== null} />
            {t('contact.copy')}
          </button>
        </div>
        <label className="mail__field">
          <span className="mail__label">{t('contact.subject')}</span>
          <input value={subj} onChange={(e) => setSubject(e.target.value)} />
        </label>
        <label className="mail__body">
          <span className="sr-only">{lang === 'pt' ? 'Mensagem' : 'Message'}</span>
          <textarea value={text} onChange={(e) => setBody(e.target.value)} rows={3} />
        </label>
        <div className="mail__actions">
          <button type="submit" className="btn btn--primary">
            {t('contact.send')}
          </button>
          <a className="btn" href={whats} target="_blank" rel="noopener noreferrer">
            {t('contact.viaWhatsapp')}
          </a>
        </div>
      </form>
      </div>

      <section className="mail__channels" aria-label={t('contact.elsewhere')}>
        <p className="mail__channels-label">{t('contact.elsewhere')}</p>
        <ul>
          {channels.map((ch) => (
            <li key={ch.label}>
              <a href={ch.href} onClick={ch.icon === 'phone' ? call : undefined} target={ch.external ? '_blank' : undefined} rel={ch.external ? 'noopener noreferrer' : undefined}>
                <AppIcon name={ch.icon} size={32} />
                <span>
                  <strong>{ch.label}</strong>
                  <small>{ch.detail}</small>
                </span>
              </a>
            </li>
          ))}
          <li>
            <a href={vcardHref()} download="eric-macintyre.vcf">
              <AppIcon name="about" size={32} />
              <span>
                <strong>{t('contact.vcard')}</strong>
                <small>{profile.fullName}</small>
              </span>
            </a>
          </li>
        </ul>
      </section>
    </div>
  )
}

import { useEffect, useRef, useState } from 'react'
import { profile } from '../data/profile'
import { cap, useT, useLang } from '../i18n'
import { useShell } from '../os/Window'
import { openApp, openContact } from '../os/actions'
import avatarUrl from '../../conteudo/behance/imagens/avatar.jpg?format=webp'
import './About.css'

/** "Sobre este Mac" — só que o Mac é o Eric. */
export function About() {
  const t = useT()
  const lang = useLang()
  const { mobile } = useShell()
  const { ref, more } = useMoreBelow()

  const rows = [
    { k: t('about.education'), v: profile.education[lang] },
    { k: t('about.open'), v: cap(profile.availability[lang].join(', ')) },
    { k: t('about.does'), v: cap(profile.disciplines[lang].join(', ')) },
    { k: t('about.since'), v: String(profile.behanceSince) },
  ]

  return (
    <>
    <div ref={ref} className={`about${mobile ? ' about--mobile' : ''}`} data-drag>
      <article className="about__page">
        <header className="about__head">
          <div className="about__me">
            <img src={avatarUrl} width={276} height={276} alt={lang === 'pt' ? 'Retrato do Eric Macintyre' : 'Portrait of Eric Macintyre'} />
            <div>
              <h1>{profile.name}</h1>
              <span>
                {profile.role[lang]} · {profile.city[lang]}
              </span>
            </div>
          </div>
        </header>

        <section className="about__intro">
          <p className="about__lead">{t('about.lead')}</p>
          <p className="about__stat">
            <strong>{t('about.stat1')}</strong> <span>{t('about.stat1Label')}</span>
          </p>
          <p>{t('about.p1')}</p>
          <p>{t('about.p2')}</p>
          <p className="about__cta">{t('about.p3')}</p>
          <div className="about__actions" data-nodrag>
            <button type="button" className="btn btn--primary" onClick={() => openContact('schedule')}>
              {t('about.contact')}
            </button>
            <button type="button" className="btn" onClick={() => openApp('projects')}>
              {t('about.projects')}
            </button>
          </div>
        </section>

        <section className="about__section" aria-labelledby="about-profile">
          <h2 id="about-profile">{t('about.profile')}<span>.</span></h2>
          <dl className="about__rows">
            {rows.map((r) => (
              <div key={r.k}>
                <dt>{r.k}</dt>
                <dd>{r.v}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="about__section" aria-labelledby="about-tools">
          <h2 id="about-tools">{t('about.tools')}<span>.</span></h2>
          <dl className="about__rows about__rows--tools">
            {profile.toolGroups.map((g) => (
              <div key={g.label.en}>
                <dt>{g.label[lang]}</dt>
                <dd>
                  <ul>
                    {g.items.map((tool) => (
                      <li key={tool}>{tool}</li>
                    ))}
                  </ul>
                </dd>
              </div>
            ))}
          </dl>
        </section>
      </article>
    </div>
    {!mobile && <div className="about__more" data-on={more || undefined} aria-hidden="true" />}
    </>
  )
}

/** Diz se ainda há texto abaixo do que aparece, para o rodapé da janela mostrar que continua. */
function useMoreBelow() {
  const ref = useRef<HTMLDivElement>(null)
  const [more, setMore] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const check = () => setMore(el.scrollHeight - el.clientHeight - el.scrollTop > 8)
    check()
    el.addEventListener('scroll', check, { passive: true })
    const sizes = new ResizeObserver(check)
    sizes.observe(el)
    if (el.firstElementChild) sizes.observe(el.firstElementChild)
    return () => {
      el.removeEventListener('scroll', check)
      sizes.disconnect()
    }
  }, [])
  return { ref, more }
}

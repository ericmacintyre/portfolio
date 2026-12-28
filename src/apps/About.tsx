import { profile } from '../data/profile'
import { useT, useLang } from '../i18n'
import { useShell } from '../os/Window'
import { openApp } from '../os/actions'
import { LOGO_H, LOGO_PATHS, LOGO_W } from '../brand/shapes'
import avatarUrl from '../../conteudo/behance/imagens/avatar.jpg?format=webp'
import './About.css'

/** "Sobre este Mac" — só que o Mac é o Eric. */
export function About() {
  const t = useT()
  const lang = useLang()
  const { mobile } = useShell()

  const rows = [
    { k: t('about.role'), v: profile.role[lang] },
    { k: t('about.based'), v: profile.city[lang] },
    { k: t('about.education'), v: profile.education[lang] },
    { k: t('about.open'), v: profile.availability[lang].join(' · ') },
    { k: t('about.does'), v: profile.disciplines[lang].join(' · ') },
    { k: t('about.since'), v: String(profile.behanceSince) },
  ]

  return (
    <div className={`about${mobile ? ' about--mobile' : ''}`} data-drag>
      <div className="about__portrait">
        <svg className="about__logo" viewBox={`0 0 ${LOGO_W} ${LOGO_H}`} aria-hidden="true">
          {LOGO_PATHS.map((d, i) => (
            <path key={i} d={d} />
          ))}
        </svg>
        <img src={avatarUrl} width={276} height={276} alt={lang === 'pt' ? 'Retrato do Eric Macintyre' : 'Portrait of Eric Macintyre'} />
      </div>

      <div className="about__info">
        <h1 className="about__name">
          eric{' '}
          <br />
          macintyre<span>.</span>
        </h1>
        <p className="about__lead">{t('about.lead')}</p>
        <dl className="about__stats">
          <div>
            <dt>{t('about.stat1Label')}</dt>
            <dd>{t('about.stat1')}</dd>
          </div>
        </dl>
        <div className="about__intro">
          <p>{t('about.p1')}</p>
          <p>{t('about.p2')}</p>
          <p className="about__cta">{t('about.p3')}</p>
        </div>

        <div className="about__actions" data-nodrag>
          <button type="button" className="btn btn--primary" onClick={() => openApp('contact')}>
            {t('about.contact')}
          </button>
          <button type="button" className="btn" onClick={() => openApp('projects')}>
            {t('about.projects')}
          </button>
        </div>

        <dl className="about__specs">
          {rows.map((r) => (
            <div key={r.k}>
              <dt>{r.k}</dt>
              <dd>{r.v}</dd>
            </div>
          ))}
        </dl>

        <section className="about__tools" aria-labelledby="about-tools">
          <h2 id="about-tools">{t('about.tools').toLowerCase()}<span>.</span></h2>
          {profile.toolGroups.map((g) => (
            <div key={g.label.en}>
              <h3>{g.label[lang]}</h3>
              <ul>
                {g.items.map((tool) => (
                  <li key={tool}>{tool}</li>
                ))}
              </ul>
            </div>
          ))}
        </section>
      </div>
    </div>
  )
}

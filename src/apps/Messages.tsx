import { testimonials } from '../data/profile'
import { projectBySlug } from '../data/projects'
import { useT, useLang, formatDate } from '../i18n'
import { useShell } from '../os/Window'
import { openProject } from '../os/actions'
import { Dotted } from '../lib/Dotted'
import './Misc.css'

/** Os comentários deixados nos projetos do Behance, como conversas. */
export function Messages() {
  const t = useT()
  const { mobile } = useShell()

  return (
    <div className={`msgs${mobile ? ' msgs--mobile' : ''}`}>
      {!mobile && (
        <header className="toolbar" data-drag>
          <p className="toolbar__title">{t('app.messages')}</p>
        </header>
      )}
      <div className="scroll msgs__scroll" tabIndex={0} aria-label={t('msg.inbox')}>
        <h1 className="eyebrow msgs__title">
          <Dotted>{t('msg.title')}</Dotted>
        </h1>
        <p className="msgs__lead">{t('msg.lead')}</p>
        {testimonials.map((m, i) => (
          <Thread key={m.author} index={i} />
        ))}
      </div>
    </div>
  )
}

function Thread({ index }: { index: number }) {
  const t = useT()
  const lang = useLang()
  const m = testimonials[index]
  const project = projectBySlug[m.project]
  return (
    <section className="thread" aria-label={m.author}>
      <Avatar name={m.author} />
      <div className="thread__body">
        <p className="thread__author">{m.author}</p>
        <blockquote className="bubble" >
          {lang === 'pt' ? m.text : m.translation}
        </blockquote>
        {lang === 'en' && (
          <p className="thread__translation">
            {t('msg.translation')}
          </p>
        )}
        <p className="thread__meta">
          {formatDate(m.date, lang, { day: 'numeric', month: 'long', year: 'numeric' })}
          <button type="button" className="thread__link" onClick={() => openProject(project.slug)}>
            {t('msg.see', { project: project.name[lang] })}
          </button>
        </p>
      </div>
    </section>
  )
}

function Avatar({ name }: { name: string }) {
  const initials = name
    .split(' ')
    .map((w) => w[0])
    .slice(0, 2)
    .join('')
  return (
    <span className="avatar" aria-hidden="true">
      {initials}
    </span>
  )
}

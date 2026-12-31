import { useState } from 'react'
import { projects } from '../data/projects'
import { useT, useLang, type L } from '../i18n'
import { useShell } from '../os/Window'
import { useUI } from '../os/ui'
import { openProject } from '../os/actions'
import { Pic } from '../lib/Pic'
import { Dotted } from '../lib/Dotted'
import './Misc.css'

// Os "antes" de cada redesign, como arquivos esquecidos na lixeira.
const files: Record<string, L> = {
  kozok: { pt: 'oculos-facil.png', en: 'oculos-facil.png' },
  tecinsoles: { pt: 'tecinsoles-antigo.png', en: 'tecinsoles-old.png' },
  raizes: { pt: 'raizes-antigo.png', en: 'raizes-old.png' },
}

// Só redesigns têm um "antes" para jogar fora.
const redesigns = projects.flatMap((p) => (p.compare ? [{ p, before: p.compare.before }] : []))

export function Trash() {
  const t = useT()
  const lang = useLang()
  const { mobile } = useShell()
  const toast = useUI((s) => s.toast)
  const [shake, setShake] = useState(0)

  return (
    <div className={`trash${mobile ? ' trash--mobile' : ''}`}>
      {!mobile && (
        <header className="toolbar" data-drag>
          <p className="toolbar__title">{t('app.trash')}</p>
          <span className="toolbar__spacer" />
          <button
            type="button"
            className="tool-btn"
            onClick={() => {
              setShake((n) => n + 1)
              toast(t('trash.nope'))
            }}
          >
            {t('trash.empty')}
          </button>
        </header>
      )}
      <div className="scroll trash__scroll">
        <h1 className="eyebrow trash__title"><Dotted>{t('trash.title')}</Dotted></h1>
        <p className="trash__hint">{t('trash.hint')}</p>
        <ul className={`trash__grid${shake ? ' is-shaking' : ''}`} key={shake}>
          {redesigns.map(({ p, before }) => (
            <li key={p.slug}>
              <button type="button" className="trash__file" onClick={(e) => openProject(p.slug, e.currentTarget)}>
                <span className="trash__thumb">
                  <Pic k={before.key} alt={before.alt[lang]} thumb sizes="240px" />
                </span>
                <span className="trash__name">{files[p.slug][lang]}</span>
                <span className="trash__meta">{t('trash.was', { name: lang === 'pt' ? `${p.slug === 'raizes' ? 'do' : 'da'} ${p.name.pt}` : p.name.en })}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

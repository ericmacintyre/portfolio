import { useSettings } from './settings'
import './LangSwitch.css'

/** EN | PT, sempre à vista: na barra de menus do Mac e no topo do iPhone. */
export function LangSwitch({ className = '' }: { className?: string }) {
  const lang = useSettings((s) => s.lang)
  const setLang = useSettings((s) => s.setLang)
  const en = lang === 'en'
  return (
    <div className={`lang ${className}`} role="group" aria-label={en ? 'Language' : 'Idioma'}>
      <button type="button" aria-pressed={en} aria-label={en ? 'English' : 'Inglês'} onClick={() => setLang('en')}>
        EN
      </button>
      <button type="button" aria-pressed={!en} aria-label={en ? 'Portuguese' : 'Português'} onClick={() => setLang('pt')}>
        PT
      </button>
    </div>
  )
}

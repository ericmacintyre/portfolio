import type { ReactNode } from 'react'
import { useLang } from '../i18n'
import './IPhone.css'

/** Moldura de iPhone dos protótipos interativos: corpo, ilha, hora, sinal, Wi-Fi e bateria. */
export function IPhone({ children }: { children: ReactNode }) {
  const lang = useLang()
  return (
    <div className="iphone">
      <i className="iphone__key iphone__key--action" />
      <i className="iphone__key iphone__key--up" />
      <i className="iphone__key iphone__key--down" />
      <i className="iphone__key iphone__key--power" />
      <div className="iphone__screen">
        {children}
        <div className="iphone__status" aria-hidden="true">
          <span>9:41</span>
          <span className="iphone__icons">
            <svg viewBox="0 0 18 12"><rect y="8" width="3" height="4" rx="1" /><rect x="5" y="5.5" width="3" height="6.5" rx="1" /><rect x="10" y="3" width="3" height="9" rx="1" /><rect x="15" width="3" height="12" rx="1" /></svg>
            <svg viewBox="0 0 16 12" className="iphone__wifi"><path d="M1.5 4.2a9.5 9.5 0 0 1 13 0M4 7.2a5.8 5.8 0 0 1 8 0" /><circle cx="8" cy="10.3" r="1.1" /></svg>
            <svg viewBox="0 0 27 12"><rect x=".5" y=".5" width="23" height="11" rx="3.5" fill="none" stroke="currentColor" opacity=".5" /><rect x="2" y="2" width="16" height="8" rx="2" /><path d="M25 4v4a2 2 0 0 0 0-4Z" opacity=".5" /></svg>
          </span>
        </div>
        <div className="iphone__island" aria-hidden="true" />
        <div className="iphone__home" aria-hidden="true" />
      </div>
      <span className="sr-only">{lang === 'pt' ? 'Protótipo em um iPhone' : 'Prototype on an iPhone'}</span>
    </div>
  )
}

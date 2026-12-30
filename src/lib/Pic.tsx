import { useEffect, useState } from 'react'
import { useLang } from '../i18n'
import { localKey, picture } from './images'

type Props = {
  k: string
  alt: string
  sizes?: string
  className?: string
  eager?: boolean
  thumb?: boolean
  draggable?: boolean
}

/**
 * <picture> com AVIF e WebP. Se demora, mostra um esqueleto, e é o próprio brilho dele que revela a
 * imagem. Quando ela já está no navegador, aparece com um fade, sem esqueleto.
 */
export function Pic({ k, alt, sizes = '100vw', className, eager, thumb, draggable = false }: Props) {
  const p = picture(localKey(k, useLang()), thumb ? 'thumb' : 'full')
  const [loaded, setLoaded] = useState(false)
  const [waiting, setWaiting] = useState(false)
  useEffect(() => {
    if (loaded) return
    const id = window.setTimeout(() => setWaiting(true), 120)
    return () => window.clearTimeout(id)
  }, [loaded])
  return (
    <picture className={`pic${loaded ? ' is-loaded' : ''}${waiting ? (loaded ? ' handoff' : ' skeleton') : ''}${className ? ` ${className}` : ''}`}>
      {p.sources.avif && <source type="image/avif" srcSet={p.sources.avif} sizes={sizes} />}
      {p.sources.webp && <source type="image/webp" srcSet={p.sources.webp} sizes={sizes} />}
      <img
        src={p.img.src}
        width={p.img.w}
        height={p.img.h}
        alt={alt}
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
        draggable={draggable}
        onLoad={() => setLoaded(true)}
        ref={(img) => {
          if (img?.complete && img.naturalWidth) setLoaded(true)
        }}
      />
    </picture>
  )
}

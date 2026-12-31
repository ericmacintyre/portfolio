import { useEffect, useRef, useState } from 'react'
import { copyText } from '../os/ui'
import './copied.css'

/** Copia e lembra, por um instante, o que acabou de ser copiado. */
export function useCopied() {
  const [copied, setCopied] = useState<string | null>(null)
  const timer = useRef(0)
  useEffect(() => () => window.clearTimeout(timer.current), [])

  async function copy(text: string) {
    const ok = await copyText(text)
    if (ok) {
      setCopied(text)
      window.clearTimeout(timer.current)
      timer.current = window.setTimeout(() => setCopied(null), 1600)
    }
    return ok
  }
  return [copied, copy] as const
}

/** O ícone de copiar vira o de confirmado, no mesmo lugar. */
export function CopyIcon({ done, className }: { done: boolean; className?: string }) {
  return (
    <svg className={`copyicon${className ? ` ${className}` : ''}`} data-done={done || undefined} viewBox="0 0 16 16" aria-hidden="true">
      <path className="copyicon__copy" d="M6 6.500A1.5 1.5 0 0 1 7.500 5h4A1.5 1.5 0 0 1 13 6.500v5A1.5 1.5 0 0 1 11.500 13h-4A1.5 1.5 0 0 1 6 11.500zM4 10.500A1.500 1.500 0 0 1 3 9.100V4.500A1.500 1.500 0 0 1 4.500 3h4.600a1.500 1.500 0 0 1 1.400 1" />
      <path className="copyicon__check" pathLength={1} d="M3.500 8.500l3 3 6-7" />
    </svg>
  )
}

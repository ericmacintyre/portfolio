import { profile } from '../data/profile'
import { holiday } from './holidays'

// Agenda do Eric. As regras (dias, expediente, antecedência) são as mesmas de
// agenda/Codigo.gs, que confere tudo de novo antes de marcar.
// São Paulo não tem horário de verão desde 2019: o deslocamento é sempre -03:00.

const { endpoint, startHour, endHour, minutes, leadHours, horizonDays } = profile.booking
const HOUR = 3_600_000
const DAY = 24 * HOUR
const SP = 'America/Sao_Paulo'

export const hasCalendar = endpoint !== ''

/** Dia em São Paulo, como AAAA-MM-DD. */
export type DayKey = string

export function dayKey(ms: number): DayKey {
  return new Date(ms - 3 * HOUR).toISOString().slice(0, 10)
}

export function slotsOf(day: DayKey): number[] {
  const out: number[] = []
  const first = Date.parse(`${day}T00:00:00-03:00`)
  for (let m = startHour * 60; m + minutes <= endHour * 60; m += minutes) out.push(first + m * 60_000)
  return out
}

/** Segunda a sexta, menos os feriados nacionais. */
export function isWorkday(day: DayKey) {
  const d = new Date(`${day}T12:00:00Z`).getUTCDay()
  return d > 0 && d < 6 && !holiday(day)
}

export const lastDay = (now: number) => dayKey(now + horizonDays * DAY)

export function isOpen(slot: number, taken: Set<number>, now: number) {
  return slot >= now + leadHours * HOUR && !taken.has(slot)
}

export function freeDay(day: DayKey, taken: Set<number>, now: number) {
  return isWorkday(day) && day <= lastDay(now) && slotsOf(day).some((s) => isOpen(s, taken, now))
}

/** Primeiro dia com horário livre. */
export function firstFree(taken: Set<number>, now: number): DayKey | null {
  for (let i = 0; i <= horizonDays; i++) {
    const day = dayKey(now + i * DAY)
    if (freeDay(day, taken, now)) return day
  }
  return null
}

export function hour(ms: number, locale: string, timeZone = SP) {
  return new Intl.DateTimeFormat(locale, { hour: locale === 'en-US' ? 'numeric' : '2-digit', minute: '2-digit', hour12: locale === 'en-US', timeZone }).format(ms)
}

export function longDate(ms: number, locale: string, timeZone = SP) {
  return new Intl.DateTimeFormat(locale, { weekday: 'long', day: 'numeric', month: 'long', timeZone }).format(ms)
}

const zoneDay = (ms: number, timeZone: string) => new Intl.DateTimeFormat('en-CA', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit' }).format(ms)

/** Fuso de quem visita, ou o de São Paulo quando os relógios marcam a mesma hora. */
export function visitorZone(ms: number) {
  const zone = Intl.DateTimeFormat().resolvedOptions().timeZone || SP
  const same = hour(ms, 'pt-BR', zone) === hour(ms, 'pt-BR') && zoneDay(ms, zone) === zoneDay(ms, SP)
  return { zone: same ? SP : zone, same }
}

/** -1, 0 ou 1: em que dia o horário cai no fuso `zone`, em relação ao de São Paulo. */
export function dayShift(ms: number, zone: string) {
  const [a, b] = [zoneDay(ms, zone), zoneDay(ms, SP)]
  return a === b ? 0 : a > b ? 1 : -1
}

/** "America/New_York" vira "New York". */
export const zoneName = (zone: string) => zone.split('/').pop()!.replace(/_/g, ' ')

export async function fetchTaken(signal?: AbortSignal): Promise<Set<number>> {
  const res = await fetch(endpoint, { signal })
  const data = (await res.json()) as { ok: boolean; taken?: number[] }
  if (!data.ok || !Array.isArray(data.taken)) throw new Error('agenda')
  return new Set(data.taken)
}

export type Booking = {
  slot: number
  name: string
  email: string
  phone: string
  company: string
  site: string
  message: string
  lang: 'pt' | 'en'
  /** campo invisível: só robôs preenchem */
  trap: string
}

export type BookingResult = { ok: true; meet?: string } | { ok: false; reason: 'taken' | 'limit' | 'error' }

export async function book(b: Booking): Promise<BookingResult> {
  // sem Content-Type de JSON de propósito: o Apps Script não responde ao preflight do CORS
  const res = await fetch(endpoint, { method: 'POST', body: JSON.stringify(b) })
  return (await res.json()) as BookingResult
}

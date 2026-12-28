import type { L } from '../i18n'

// Feriados nacionais do calendário da ANBIMA (anbima.com.br/feriados). As datas saem das
// mesmas regras da tabela deles, então valem para qualquer ano sem atualização manual.
// Conferido com as tabelas de 2027, 2028 e 2029. A cópia em agenda/Codigo.gs usa as mesmas regras.

const fixed: [string, L][] = [
  ['01-01', { pt: 'Confraternização Universal', en: 'New Year’s Day' }],
  ['04-21', { pt: 'Tiradentes', en: 'Tiradentes Day' }],
  ['05-01', { pt: 'Dia do Trabalho', en: 'Labour Day' }],
  ['09-07', { pt: 'Independência do Brasil', en: 'Brazil’s Independence Day' }],
  ['10-12', { pt: 'Nossa Senhora Aparecida', en: 'Our Lady of Aparecida' }],
  ['11-02', { pt: 'Finados', en: 'All Souls’ Day' }],
  ['11-15', { pt: 'Proclamação da República', en: 'Republic Day' }],
  ['11-20', { pt: 'Consciência Negra', en: 'Black Awareness Day' }],
  ['12-25', { pt: 'Natal', en: 'Christmas Day' }],
]

// dias em relação à Páscoa
const movable: [number, L][] = [
  [-48, { pt: 'Carnaval', en: 'Carnival' }],
  [-47, { pt: 'Carnaval', en: 'Carnival' }],
  [-2, { pt: 'Paixão de Cristo', en: 'Good Friday' }],
  [60, { pt: 'Corpus Christi', en: 'Corpus Christi' }],
]

/** Domingo de Páscoa (algoritmo gregoriano anônimo), em UTC. */
function easter(y: number) {
  const a = y % 19
  const b = Math.floor(y / 100)
  const c = y % 100
  const h = (19 * a + b - Math.floor(b / 4) - Math.floor((b - Math.floor((b + 8) / 25) + 1) / 3) + 15) % 30
  const l = (32 + 2 * (b % 4) + 2 * Math.floor(c / 4) - h - (c % 4)) % 7
  const m = Math.floor((a + 11 * h + 22 * l) / 451)
  const n = h + l - 7 * m + 114
  return Date.UTC(y, Math.floor(n / 31) - 1, (n % 31) + 1)
}

const years = new Map<number, Map<string, L>>()

export function holidaysOf(year: number) {
  let map = years.get(year)
  if (!map) {
    map = new Map(fixed.map(([d, name]) => [`${year}-${d}`, name]))
    for (const [delta, name] of movable) map.set(new Date(easter(year) + delta * 86_400_000).toISOString().slice(0, 10), name)
    years.set(year, map)
  }
  return map
}

/** Nome do feriado nacional no dia AAAA-MM-DD, se houver. */
export const holiday = (day: string) => holidaysOf(Number(day.slice(0, 4))).get(day)

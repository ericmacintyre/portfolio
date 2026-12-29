import { useLang, useT, type L } from '../i18n'
import { useShell } from '../os/Window'
import { Dotted } from '../lib/Dotted'
import './FlowTree.css'

// A árvore do fluxo de reinvestimento, igual ao caminho do protótipo (ChatDemo.tsx).
const n = {
  trigger: { pt: 'A renda fixa vence', en: 'Fixed income matures' },
  notice: { pt: 'Aviso no WhatsApp', en: 'WhatsApp notice' },
  shelf: { pt: 'Carrossel de produtos', en: 'Product carousel' },
  details: { pt: 'Detalhes do produto', en: 'Product details' },
  platform: { pt: 'Plataforma: investir', en: 'Platform: invest' },
  end: { pt: 'Fim da conversa', en: 'Chat ends' },
} satisfies Record<string, L>
const a = {
  yes: { pt: 'Sim, por favor', en: 'Yes, please' },
  no: { pt: 'Agora não', en: 'Not now' },
  more: { pt: 'Detalhes', en: 'Details' },
  invest: { pt: 'Investir agora', en: 'Invest now' },
  out: { pt: 'Não tenho interesse', en: 'I’m not interested' },
} satisfies Record<string, L>

const W = 176
const H = 52
type Kind = 'start' | 'step' | 'goal' | 'end'
const nodes: [L, number, number, Kind][] = [
  [n.trigger, 0, 40, 'start'],
  [n.notice, 232, 40, 'step'],
  [n.shelf, 500, 40, 'step'],
  [n.platform, 800, 40, 'goal'],
  [n.end, 232, 190, 'end'],
  [n.details, 500, 190, 'step'],
  [n.end, 800, 190, 'end'],
]
const paths = ['M176 66H226', 'M408 66H494', 'M676 66H794', 'M320 92V184', 'M588 92V184', 'M676 216H794', 'M640 190C640 128 888 150 888 98']
const labels: [L, number, number][] = [
  [a.yes, 450, 54],
  [a.invest, 734, 54],
  [a.no, 320, 142],
  [a.more, 588, 142],
  [a.out, 734, 238],
  [a.invest, 770, 143],
]

export function FlowTree() {
  const lang = useLang()
  const t = useT()
  const { mobile } = useShell()
  return (
    <section className="case__section tree">
      <h2 className="eyebrow case__h">
        <Dotted>{t('case.tree')}</Dotted>
      </h2>
      {mobile ? (
        <ol className="tree__list">
          <li data-kind="start">{n.trigger[lang]}</li>
          <li>
            {n.notice[lang]}
            <small>{a.no[lang]} → {n.end[lang]}</small>
          </li>
          <li>
            <em>{a.yes[lang]}</em>
            {n.shelf[lang]}
          </li>
          <li>
            <em>{a.more[lang]}</em>
            {n.details[lang]}
            <small>{a.out[lang]} → {n.end[lang]}</small>
          </li>
          <li data-kind="goal">
            <em>{a.invest[lang]}</em>
            {n.platform[lang]}
          </li>
        </ol>
      ) : (
        <svg className="tree__svg" viewBox="-2 20 976 236" role="img" aria-label={lang === 'pt' ? 'Do vencimento ao investimento: o cliente vê o aviso, os produtos e os detalhes, e pode investir ou sair a cada passo.' : 'From maturity to investing: customers see the notice, the products and the details, and can invest or leave at each step.'}>
          <defs>
            <marker id="tree-tip" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
              <path d="M2 1.5L7 5L2 8.5" className="tree__tip" />
            </marker>
          </defs>
          {paths.map((d) => (
            <path key={d} d={d} className="tree__line" markerEnd="url(#tree-tip)" />
          ))}
          {nodes.map(([label, x, y, kind], i) => (
            <g key={i} data-kind={kind}>
              <rect x={x} y={y} width={W} height={H} rx={H / 2} />
              <text x={x + W / 2} y={y + H / 2 + 5}>{label[lang]}</text>
            </g>
          ))}
          {labels.map(([label, x, y], i) => (
            <text key={i} x={x} y={y} className="tree__answer">{label[lang]}</text>
          ))}
        </svg>
      )}
    </section>
  )
}

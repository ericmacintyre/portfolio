// Notas do app Notas. "como eu trabalho" resume o método que se repete nos três
// cases do Behance (diagnóstico → atributos → conceito → sistema → antes/depois).
// É uma leitura dos cases, não um texto do Eric — está marcada para ele revisar.
// "sobre este mac" explica o próprio portfólio.

import type { L } from '../i18n'

export type Note = {
  id: string
  title: L
  date: string
  draft?: boolean
  groups?: { title: L; steps: { title: L; body: L }[] }[]
  paragraphs?: L[]
}

export const notes: Note[] = [
  {
    id: 'metodo',
    title: { pt: 'Como eu trabalho.', en: 'How I work.' },
    date: '2026-12-29',
    groups: [
      {
        title: { pt: 'Produto e UX.', en: 'Product and UX.' },
        steps: [
          {
            title: { pt: 'Discovery.', en: 'Discovery.' },
            body: {
              pt: 'Começo pelo objetivo do negócio e pelo que está travando o cliente. No FGC, era o tempo: ele dependia de prazos que não controla. Com os stakeholders, fecho escopo, restrições e a métrica que vai dizer se funcionou.',
              en: 'I start from the business goal and whatever is holding the customer back. For the FGC flow, it was time: they depended on dates they don’t control. With stakeholders, I settle scope, constraints and the metric that will tell us if it worked.',
            },
          },
          {
            title: { pt: 'Jornada e fluxos.', en: 'Journey and flows.' },
            body: {
              pt: 'Desenho o user flow e a árvore de decisão com as dúvidas e as recusas junto do caminho principal. No reinvestimento, dizer não também tinha que ser fácil: um toque encerra a conversa.',
              en: 'I draw the user flow and the decision tree with questions and refusals alongside the main path. In the reinvestment flow, saying no had to be easy too: one tap ends the chat.',
            },
          },
          {
            title: { pt: 'Design conversacional e UX writing.', en: 'Conversational design and UX writing.' },
            body: {
              pt: 'Defino a personalidade do assistente e escrevo cada mensagem. No consórcio, o cliente só digita o valor; o resto é lista ou botão.',
              en: 'I define the assistant’s personality and write every message. In the consórcio flow, customers only type the amount; everything else is a list or a button.',
            },
          },
          {
            title: { pt: 'Protótipo e teste de usabilidade.', en: 'Prototyping and usability testing.' },
            body: {
              pt: 'Monto o protótipo no Figma ou no Figma Make e faço testes de usabilidade. O protótipo também encurta reunião: já convenci produto e engenharia mostrando a ideia funcionando.',
              en: 'I build the prototype in Figma or Figma Make and run usability tests. Prototypes also shorten meetings: I’ve won over product and engineering by showing the idea working.',
            },
          },
          {
            title: { pt: 'UI e handoff.', en: 'UI and handoff.' },
            body: {
              pt: 'Entrego as telas com componentes, estados e regras. No reinvestimento, um só layout de cartão recebe os dados de cada produto pela API.',
              en: 'I hand over screens with components, states and rules. In the reinvestment flow, a single card layout takes each product’s data from the API.',
            },
          },
          {
            title: { pt: 'Métricas e iteração.', en: 'Metrics and iteration.' },
            body: {
              pt: 'Depois do lançamento, acompanho conversão e resolução no Databricks e volto às mensagens que não estão funcionando.',
              en: 'After launch, I track conversion and resolution in Databricks and go back to the messages that aren’t working.',
            },
          },
        ],
      },
      {
        title: { pt: 'Marca e identidade visual.', en: 'Brand and visual identity.' },
        steps: [
      {
        title: { pt: 'Diagnóstico.', en: 'Diagnosis.' },
        body: {
          pt: 'Antes de desenhar, entendo o que a identidade atual não consegue dizer. Na Kozok, era um símbolo literal demais; no Raízes, eram cores e tipografia que não marcavam posição no mercado.',
          en: 'Before drawing anything, I figure out what the current identity can’t say. For Kozok, it was an overly literal symbol; for Raízes, colors and type that didn’t claim a place in the market.',
        },
      },
      {
        title: { pt: 'Atributos.', en: 'Attributes.' },
        body: {
          pt: 'Escolho poucas palavras que a marca precisa carregar e toda decisão responde a elas. Na Tecinsoles, foram confiança, modernidade e tecnologia.',
          en: 'I pick a few words the brand has to carry, and every decision answers to them. For Tecinsoles, they were trust, modernity and technology.',
        },
      },
      {
        title: { pt: 'Conceito.', en: 'Concept.' },
        body: {
          pt: 'Troco a representação literal por uma ideia que dura: rota e fluxo na Kozok, o pé que vira traço na Tecinsoles.',
          en: 'I swap the literal depiction for an idea that lasts: route and flow for Kozok, the foot that becomes a line for Tecinsoles.',
        },
      },
      {
        title: { pt: 'Sistema.', en: 'System.' },
        body: {
          pt: 'Cor, tipografia e grafismos que funcionam do digital ao físico: caixa, fita, embalagem, app.',
          en: 'Color, type and graphics that work from digital to physical: box, tape, packaging, app.',
        },
      },
      {
        title: { pt: 'Antes e depois.', en: 'Before and after.' },
        body: {
          pt: 'Mostro sempre de onde a marca saiu. É o jeito mais honesto de medir um redesign.',
          en: 'I always show where the brand came from. It’s the most honest way to measure a redesign.',
        },
      },
        ],
      },
    ],
  },
  {
    id: 'este-mac',
    title: { pt: 'Sobre este Mac.', en: 'About this Mac.' },
    date: '2026-09-22',
    paragraphs: [
      {
        pt: 'Este Mac é o portfólio do Eric. O papel de parede é um gradiente em roxo e grafite, as cores dele.',
        en: 'This Mac is Eric’s portfolio. The wallpaper is a gradient in purple and graphite, his colors.',
      },
      {
        pt: 'Cada marca tem a sua cor. Quando um projeto está em foco, o fundo inteiro assume a cor dele: roxo Healthy Creatives, azul Kozok, verde Tecinsoles, verde-petróleo Raízes.',
        en: 'Every brand has its color. When a project is in focus, the whole background takes it on: Healthy Creatives purple, Kozok blue, Tecinsoles green, Raízes teal.',
      },
      {
        pt: 'Atalhos: Ctrl K (ou ⌘K) abre a busca. Espaço pré-visualiza um projeto na janela Projetos. Setas passam as imagens ampliadas. Clicar no ícone do Dock de um app que já está na frente recolhe a janela.',
        en: 'Shortcuts: Ctrl K (or ⌘K) opens search. Space previews a project in the Projects window. Arrow keys flip through enlarged images. Clicking the Dock icon of the app in front tucks its window away.',
      },
    ],
  },
]

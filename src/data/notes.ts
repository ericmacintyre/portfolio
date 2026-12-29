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
            body: { pt: 'Começo pelo objetivo de negócio e pelo problema do cliente. Com os stakeholders, defino escopo, restrições e métricas de sucesso, como taxa de conversão e de resolução.', en: 'I start from the business goal and the customer’s problem. With stakeholders, I define scope, constraints and success metrics, such as conversion and resolution rates.' },
          },
          {
            title: { pt: 'Jornada e fluxos.', en: 'Journey and flows.' },
            body: { pt: 'Mapeio a jornada do usuário e a transformo em user flows e árvores de decisão: caminho principal, dúvidas, recusas e passagem para um atendente.', en: 'I map the user journey and turn it into user flows and decision trees: the main path, questions, refusals and the handoff to a specialist.' },
          },
          {
            title: { pt: 'Design conversacional e UX writing.', en: 'Conversational design and UX writing.' },
            body: { pt: 'Defino a personalidade e o tom de voz do assistente e escrevo cada mensagem. Uma ação por vez, com botões quando a resposta é previsível.', en: 'I define the assistant’s personality and tone of voice and write every message. One action at a time, with buttons whenever the answer is predictable.' },
          },
          {
            title: { pt: 'Protótipo e teste de usabilidade.', en: 'Prototyping and usability testing.' },
            body: { pt: 'Construo protótipos interativos de alta fidelidade no Figma e no Figma Make e valido o fluxo em testes de usabilidade antes do desenvolvimento.', en: 'I build high-fidelity interactive prototypes in Figma and Figma Make, and validate the flow through usability testing before development.' },
          },
          {
            title: { pt: 'UI e handoff.', en: 'UI and handoff.' },
            body: { pt: 'Desenho as interfaces com componentes e design system e faço o handoff para os desenvolvedores, com regras, estados e dados que vêm de API.', en: 'I design interfaces with components and a design system, then hand them off to developers with rules, states and the data that comes from APIs.' },
          },
          {
            title: { pt: 'Métricas e iteração.', en: 'Metrics and iteration.' },
            body: { pt: 'Depois do lançamento, acompanho conversão e resolução no Databricks e ajusto mensagens e fluxos com base nos dados.', en: 'After launch, I track conversion and resolution in Databricks and refine messages and flows based on the data.' },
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

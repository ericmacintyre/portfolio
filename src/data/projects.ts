// Os projetos, do mais recente para o mais antigo. Kozok, Tecinsoles e Raízes
// vêm do Behance (conteudo/behance): textos de Kozok e Raízes são os originais
// do Eric, com revisão de português, e as versões em inglês são tradução. O Tecinsoles não tem texto no
// Behance, então o texto foi escrito a partir das peças (`draft`).
// O Healthy Creatives, marca autoral do Eric, vem de um post dele no LinkedIn
// (conteudo/linkedin): o post é em inglês, então aqui o EN segue o post e o PT
// é tradução. A seção "o sistema." e a paleta saíram das fotos (`draft`).

import type { L } from '../i18n'

/** `pair`: duas imagens seguidas com `pair` ficam lado a lado na galeria */
/** `caption`: legenda curta embaixo da imagem (no par, vai na segunda) */
export type ProjectImage = { key: string; alt: L; pair?: true; caption?: L }

export type Section = { heading: L; body: L[] }

/** Só dois campos: são as pastas da tela inicial, o filtro de Projetos e a ficha do case */
export type Area = 'product' | 'identity'

export const areas: Record<Area, { name: L; color: string }> = {
  product: { name: { pt: 'Product Design', en: 'Product Design' }, color: '#7a3cff' },
  identity: { name: { pt: 'Identidade visual', en: 'Visual Identity' }, color: '#f5f8e1' },
}

export type Project = {
  slug: 'fluxo-de-reinvestimento' | 'garantia-do-fgc' | 'criacao-de-consorcio' | 'healthy-creatives' | 'kozok' | 'tecinsoles' | 'raizes'
  name: L
  /** nome curto, para os espaços apertados do celular */
  short?: L
  tagline: L
  sector: L
  published: string // ISO
  /** ano do projeto, quando não é o da publicação */
  year?: number
  /** cor principal da marca, como aparece nas peças */
  accent: string
  /** versão da cor que funciona como luz sobre o grafite do desktop */
  glow: string
  /** cor do texto sobre `accent` */
  onAccent: string
  tools: string[]
  /** campo mostrado no filtro de Projetos e na ficha do case */
  area: Area
  /** especialidades do projeto: não aparecem na tela, só alimentam a busca */
  fields: L[]
  /** onde o projeto está publicado */
  link?: { kind: 'behance'; url: string }
  cover: ProjectImage
  /** versão bem larga da capa, para o topo do case */
  hero?: string
  /** fundo atrás da capa no celular, na cor das bordas dela */
  coverBg?: string
  /** imagem do widget da mesa, quando a capa larga não cabe bem nele */
  teaser?: string
  /** altura do recorte da capa no widget comprido do celular (object-position) */
  focusY?: string
  /** só redesigns têm antes/depois; `afterSection` é a seção depois da qual o comparador entra */
  compare?: { before: ProjectImage; after: ProjectImage; afterSection: number }
  sections: Section[]
  /** simulação interativa: aparece logo depois do cabeçalho, antes do texto */
  demo?: 'reinvestimento' | 'consorcio' | 'fgc'
  gallery: ProjectImage[]
  palette?: { name: L; hex: string }[]
  draft?: boolean
}

export const projects: Project[] = [
  // Case de produto. O nome da empresa foi retirado; produtos, taxas, datas e valores são
  // inventados. Nada aqui vem de dado real de cliente ou de investimento.
  {
    slug: 'fluxo-de-reinvestimento',
    name: { pt: 'Fluxo de reinvestimento', en: 'Reinvestment flow' },
    short: { pt: 'Reinvestimento', en: 'Reinvestment' },
    tagline: { pt: 'Vencimento de renda fixa no WhatsApp', en: 'Reinvesting matured fixed income on WhatsApp' },
    sector: { pt: 'Investimentos', en: 'Investments' },
    published: '2026-12-28',
    accent: '#14804A',
    glow: '#2FCF7C',
    onAccent: '#FFFFFF',
    tools: ['Figma', 'Blip'],
    area: 'product',
    fields: [
      { pt: 'Product design', en: 'Product design' },
      { pt: 'Design conversacional', en: 'Conversational design' },
      { pt: 'UX writing', en: 'UX writing' },
    ],
    cover: {
      key: 'reinvestimento-capa',
      alt: {
        pt: 'Capa: uma mão segura um iPhone com a mensagem “Sua renda fixa venceu!” no WhatsApp, sobre um degradê verde e azul.',
        en: 'Cover: a hand holds an iPhone showing the WhatsApp message “Your fixed income has matured!”, over a green and blue gradient.',
      },
    },
    hero: 'reinvestimento-larga',
    demo: 'reinvestimento',
    coverBg: '#0c5744',
    sections: [
      {
        heading: { pt: 'O dinheiro parado.', en: 'Idle money.' },
        body: [
          {
            pt: 'Quando uma renda fixa vence, o dinheiro volta para a conta e para de render. Muita coisa pode passar entre esse dia e a próxima aplicação, então o fluxo avisa o cliente na hora, pelo WhatsApp, e já mostra onde investir de novo.',
            en: 'When a fixed-income investment matures, the money goes back to the account and stops earning. A lot can happen between that day and the next investment, so the flow messages customers right away, on WhatsApp, and shows them where to invest again.',
          },
          {
            pt: 'É um dos projetos que, somados, já chegaram a mais de 3 milhões de clientes.',
            en: 'It is one of the projects that, together, have reached more than 3 million customers.',
          },
        ],
      },
      {
        heading: { pt: 'Do aviso à aplicação.', en: 'From notice to investment.' },
        body: [
          {
            pt: '1. A mensagem chega só para quem teve um investimento vencido.',
            en: '1. The message only goes to customers whose investment has matured.',
          },
          {
            pt: '2. O cliente recebe um carrossel de produtos no WhatsApp, atualizado em tempo real.',
            en: '2. Customers get a carousel of products on WhatsApp, updated in real time.',
          },
          {
            pt: '3. “Investir agora” leva à plataforma da empresa, onde o investimento é concluído.',
            en: '3. “Invest now” leads to the company’s platform, where the investment is completed.',
          },
          {
            pt: 'Quem já decidiu pula os detalhes. Quem não quer nada disso recusa com um toque, e a conversa acaba ali.',
            en: 'Those who have already decided skip the details. Those who want none of it decline with one tap, and the chat ends there.',
          },
        ],
      },
      {
        heading: { pt: 'Um cartão para todos os produtos.', en: 'One card for every product.' },
        body: [
          {
            pt: 'Os produtos mudam o tempo todo, e desenhar uma imagem para cada um não faria sentido. Criei um layout só, em que taxa, prazo e valor mínimo são variáveis, e planejei a API que preenche e gera cada cartão.',
            en: 'Products change all the time, and designing an image for each one would make no sense. I created a single layout, with rate, term and minimum amount as variables, and planned the API that fills in and generates each card.',
          },
          {
            pt: 'Como tudo fica sempre no mesmo lugar, dá para comparar dois produtos só passando o dedo.',
            en: 'Because everything stays in the same place, two products can be compared with a swipe.',
          },
        ],
      },
      {
        heading: { pt: 'O que eu fiz e o que foi em equipe.', en: 'What I did and what was teamwork.' },
        body: [
          {
            pt: 'No WhatsApp, estruturei a jornada, desenhei as telas, escrevi as mensagens e passei o fluxo para o desenvolvimento.',
            en: 'On WhatsApp, I structured the journey, designed the screens, wrote the messages and handed the flow over to development.',
          },
          {
            pt: 'A parte do aplicativo foi feita em equipe, e eu participei dela. Recriei essa etapa aqui para a jornada não terminar no meio.',
            en: 'The app part was a team effort, and I was one of the people on it. I recreated that step here so the journey doesn’t stop halfway.',
          },
        ],
      },
    ],
    gallery: [
      {
        key: 'reinvestimento-telas',
        alt: {
          pt: 'Três telas da conversa: o aviso de vencimento, o carrossel de produtos e os detalhes de um produto fictício.',
          en: 'Three chat screens: the maturity notice, the product carousel and the details of a fictional product.',
        },
      },
    ],
  },

  // Case de produto, com as mesmas regras: sem o nome da empresa nem do banco que quebrou, e com
  // bancos, produtos, taxas e prazos inventados.
  {
    slug: 'garantia-do-fgc',
    name: { pt: 'Garantia do FGC', en: 'FGC guarantee flow' },
    short: { pt: 'FGC', en: 'FGC' },
    tagline: { pt: 'Do pedido da garantia ao reinvestimento, no WhatsApp', en: 'From claiming a bank guarantee to reinvesting, on WhatsApp' },
    sector: { pt: 'Investimentos', en: 'Investments' },
    published: '2026-12-28',
    accent: '#A63F2A',
    glow: '#FF8A6B',
    onAccent: '#FFFFFF',
    tools: ['Figma', 'Blip'],
    area: 'product',
    fields: [
      { pt: 'Product design', en: 'Product design' },
      { pt: 'Design conversacional', en: 'Conversational design' },
      { pt: 'UX writing', en: 'UX writing' },
    ],
    cover: {
      key: 'fgc-capa',
      alt: {
        pt: 'Capa: uma mão segura um celular dobrável com o aviso “Solicitação Disponível” no WhatsApp, sobre um degradê terracota.',
        en: 'Cover: a hand holds a foldable phone showing the “Claims Now Open” notice on WhatsApp, over a terracotta gradient.',
      },
    },
    hero: 'fgc-larga',
    coverBg: '#b74932',
    demo: 'fgc',
    sections: [
      {
        heading: { pt: 'Um dinheiro que precisa ser pedido.', en: 'Money you have to ask for.' },
        body: [
          {
            pt: 'Quando um banco quebra, o Fundo Garantidor de Créditos (FGC) devolve o dinheiro de quem investiu nele, até um limite. Só que o cliente precisa pedir, por um app que quase ninguém conhece. Este fluxo acompanha esse caminho pelo WhatsApp, do cadastro até a volta aos investimentos.',
            en: 'When a bank fails, Brazil’s Credit Guarantee Fund (FGC) pays its investors back, up to a limit. But customers have to claim it, through an app few people know. This flow guides them on WhatsApp, from signing up to investing again.',
          },
        ],
      },
      {
        heading: { pt: 'Por que três etapas.', en: 'Why three stages.' },
        body: [
          {
            pt: 'O processo é longo, e o cliente depende de prazos que não controla. Uma mensagem única chegaria cedo demais para uma parte e tarde demais para outra. Por isso, cada mensagem tem o seu momento:',
            en: 'The process is long, and customers depend on dates they don’t control. A single message would come too early for one part and too late for another. So each message has its own moment:',
          },
          {
            pt: '1. Antes de o pedido abrir: como se preparar e se cadastrar.',
            en: '1. Before claims open: how to get ready and sign up.',
          },
          {
            pt: '2. Quando o pedido abre: a garantia já pode ser solicitada.',
            en: '2. When claims open: the guarantee can now be requested.',
          },
          {
            pt: '3. Quando o dinheiro cai: o valor está disponível, com produtos para voltar a investir.',
            en: '3. When the money arrives: the amount is available, with products to invest again.',
          },
        ],
      },
      {
        heading: { pt: 'Quem lê pode estar com medo.', en: 'The reader may be afraid.' },
        body: [
          {
            pt: 'Essas mensagens chegam para alguém que talvez ache que perdeu o dinheiro. Escrevi tudo em tom calmo, deixei perguntas como “É seguro?” respondidas na própria conversa e segurei a oferta de produtos até o dinheiro voltar.',
            en: 'These messages reach someone who may think their money is gone. I wrote everything in a calm tone, answered questions like “Is it safe?” inside the chat, and held back product offers until the money had returned.',
          },
          {
            pt: 'A etapa 2 também pergunta se o cliente já se preparou. Quem perdeu a primeira mensagem recebe o passo a passo ali mesmo.',
            en: 'Stage 2 also asks whether customers are ready. Those who missed the first message get the steps right there.',
          },
        ],
      },
      {
        heading: { pt: 'Eu era novo no time.', en: 'I was new to the team.' },
        body: [
          {
            pt: 'Entrei neste projeto ainda recente na equipe. Era tudo muito inovador para mim, e é o trabalho que melhor mostra a minha evolução. Estruturei a jornada, desenhei as telas, escrevi as mensagens, testei as conversas e passei tudo para o desenvolvimento.',
            en: 'I was still new to the team when I took on this project. It was all very new ground for me, and it is the work that best shows how I’ve grown. I structured the journey, designed the screens, wrote the messages, tested the conversations and handed it all over to development.',
          },
          {
            pt: 'As telas do aplicativo, no fim da etapa 3, foram feitas em equipe. Somando este e os outros projetos, são mais de 3 milhões de clientes.',
            en: 'The app screens, at the end of stage 3, were a team effort. Counting this and my other projects, that’s more than 3 million customers.',
          },
        ],
      },
    ],
    gallery: [
      {
        key: 'fgc-telas',
        alt: {
          pt: 'Três telas da conversa: o passo a passo do cadastro, uma dúvida respondida e o carrossel de produtos fictícios.',
          en: 'Three chat screens: the sign-up steps, a question answered and the carousel of fictional products.',
        },
      },
    ],
  },

  // Case de produto, com as mesmas regras do reinvestimento: sem o nome da empresa e com
  // valores, prazos e parcelas inventados.
  {
    slug: 'criacao-de-consorcio',
    name: { pt: 'Criação de consórcio', en: 'Consórcio flow' },
    short: { pt: 'Consórcio', en: 'Consórcio' },
    tagline: { pt: 'Compra em grupo, da simulação ao especialista, no WhatsApp', en: 'Brazil’s group purchase plan, from simulation to specialist, on WhatsApp' },
    sector: { pt: 'Investimentos', en: 'Investments' },
    published: '2026-12-28',
    accent: '#94600F',
    glow: '#F2B544',
    onAccent: '#FFFFFF',
    tools: ['Figma', 'Blip'],
    area: 'product',
    fields: [
      { pt: 'Product design', en: 'Product design' },
      { pt: 'Design conversacional', en: 'Conversational design' },
      { pt: 'UX writing', en: 'UX writing' },
    ],
    cover: {
      key: 'consorcio-capa',
      alt: {
        pt: 'Capa: uma mão segura um iPhone com uma proposta fictícia de consórcio no WhatsApp, sobre um degradê dourado.',
        en: 'Cover: a hand holds an iPhone showing a fictional purchase plan offer on WhatsApp, over a golden gradient.',
      },
    },
    hero: 'consorcio-larga',
    coverBg: '#6b3608',
    demo: 'consorcio',
    sections: [
      {
        heading: { pt: 'Uma compra em grupo.', en: 'Buying as a group.' },
        body: [
          {
            pt: 'No consórcio, cada pessoa do grupo paga parcelas e recebe uma carta de crédito para comprar um bem. O cliente quer saber quanto vai pagar por mês, e este fluxo responde isso com uma simulação dentro do WhatsApp.',
            en: 'In a consórcio, a Brazilian group purchase plan, each person pays installments and receives credit to buy a home or a vehicle. Customers want to know what they will pay each month, and this flow answers that with a simulation inside WhatsApp.',
          },
        ],
      },
      {
        heading: { pt: 'Uma pergunta por vez.', en: 'One question at a time.' },
        body: [
          {
            pt: 'Primeiro o bem, em uma lista. Depois o valor, a única coisa que o cliente digita, do jeito que quiser. O assistente repete o que entendeu antes de seguir, para um erro de digitação não virar uma proposta errada.',
            en: 'First the purchase, from a list. Then the price, the only thing customers type, however they like. The assistant repeats what it understood before moving on, so a typo doesn’t turn into the wrong offer.',
          },
          {
            pt: 'As propostas chegam em carrossel, com crédito, prazo e parcela. Uma delas mostra quanto a parcela muda com um crédito maior, e dá para simular outro valor na hora.',
            en: 'The offers arrive in a carousel, with credit, term and installment. One of them shows how much the installment changes with more credit, and another amount can be tried right away.',
          },
        ],
      },
      {
        heading: { pt: 'Depois, uma pessoa.', en: 'Then, a person.' },
        body: [
          {
            pt: 'Consórcio é um compromisso longo. “Tenho interesse” passa a conversa para um especialista, no mesmo WhatsApp.',
            en: 'A consórcio is a long commitment. “I’m interested” hands the chat over to a specialist, in the same WhatsApp conversation.',
          },
          {
            pt: 'Estruturei a jornada, desenhei as telas, escrevi as mensagens e passei o fluxo para o desenvolvimento. É mais um dos projetos que, juntos, passam de 3 milhões de clientes.',
            en: 'I structured the journey, designed the screens, wrote the messages and handed the flow over to development. It is another of the projects that, together, have reached more than 3 million customers.',
          },
        ],
      },
    ],
    gallery: [
      {
        key: 'consorcio-mockup',
        pair: true,
        alt: {
          pt: 'Mão segurando um iPhone com o carrossel de propostas fictícias para um imóvel, com crédito, prazo e parcela.',
          en: 'A hand holding an iPhone with a carousel of fictional property offers, with credit, term and installment.',
        },
      },
      {
        key: 'consorcio-opcoes',
        pair: true,
        alt: {
          pt: 'Lista de opções aberta sobre a conversa, com Imóveis e Veículos.',
          en: 'Options list open over the chat, with Property and Vehicles.',
        },
      },
      {
        key: 'consorcio-telas',
        alt: {
          pt: 'Três telas da conversa: o valor informado, uma proposta fictícia de veículo e a passagem para o especialista.',
          en: 'Three chat screens: the amount given, a fictional vehicle offer and the handoff to the specialist.',
        },
      },
    ],
  },

  {
    slug: 'healthy-creatives',
    name: { pt: 'Healthy Creatives', en: 'Healthy Creatives' },
    tagline: { pt: 'Marca e embalagens de suplementos', en: 'Supplement branding and packaging' },
    sector: { pt: 'Suplementos para criativos', en: 'Supplements for creatives' },
    published: '2026-02-12',
    year: 2025,
    accent: '#3B1E8C',
    glow: '#8C6CFF',
    onAccent: '#FFFFFF',
    tools: [], // o post não cita ferramentas
    area: 'identity',
    fields: [
      { pt: 'Marca', en: 'Branding' },
      { pt: 'Design de embalagem', en: 'Packaging design' },
      { pt: 'Design gráfico', en: 'Graphic design' },
    ],
    cover: {
      key: 'healthy-1',
      alt: {
        pt: 'Capa: mão tirando o pote de Bacopa Monnieri de dentro da caixa.',
        en: 'Cover: a hand lifting the Bacopa Monnieri jar out of its box.',
      },
    },
    hero: 'healthy-larga', // a capa com a parede estendida para a direita
    teaser: 'healthy-10',
    draft: true, // TODO(Eric): seção "o sistema." e paleta escritas a partir das fotos; revisar.
    sections: [
      {
        heading: { pt: 'O ponto de partida.', en: 'The starting point.' },
        body: [
          {
            pt: 'Healthy Creatives é uma marca de suplementos feita para quem vive de criar. Ela nasceu de uma preocupação real: profissionais criativos lidam todos os dias com estresse, rotina sedentária e falta de foco.',
            en: 'Healthy Creatives is a supplement brand made for people who create for a living. It was born from a real concern: creative professionals deal daily with stress, sedentary routines and lack of focus.',
          },
        ],
      },
      {
        heading: { pt: 'A proposta.', en: 'The proposal.' },
        body: [
          {
            pt: 'A proposta foi conectar saúde, suplementação funcional e design da informação para apoiar a performance criativa com clareza, responsabilidade e sem promessas exageradas.',
            en: 'The proposal was to connect health, functional supplementation and information design to support creative performance with clarity, responsibility and no exaggerated promises.',
          },
        ],
      },
      {
        heading: { pt: 'O princípio.', en: 'The principle.' },
        body: [
          {
            pt: 'Desenvolvi a estratégia de marca, a identidade visual e a linha de embalagens guiado por um princípio simples: menos ruído, mais clareza. Menos atrito, mais execução.',
            en: 'I developed the brand strategy, visual identity and packaging line guided by one simple principle: less noise, more clarity. Less friction, more execution.',
          },
        ],
      },
      {
        heading: { pt: 'O sistema.', en: 'The system.' },
        body: [
          {
            pt: 'A linha tem três suplementos, Curcumina, Vitamina B12 e Bacopa Monnieri, em potes e caixas brancas com o nome da marca em caixa alta condensada e ilustrações de traço azul de criativos no dia a dia. Os três se juntam no Kit Criatividade, que chega numa caixa roxa, acompanhado de uma ecobag de algodão cru.',
            en: 'The line has three supplements, Curcumin, Vitamin B12 and Bacopa Monnieri, in white jars and boxes with the brand name in condensed capitals and blue line drawings of creatives going about their day. The three come together in the Creativity Kit, shipped in a purple box with a raw-cotton drawstring bag.',
          },
        ],
      },
    ],
    gallery: [
      {
        key: 'healthy-6',
        caption: { pt: 'A caixa do Kit Criatividade. Da cabeça aberta saem lâmpada, lápis e nota musical.', en: 'The Creativity Kit box. A light bulb, pencils and a musical note come out of the open head.' },
        alt: {
          pt: 'Caixa branca do Kit Criatividade: Curcumina, Vitamina B12 e Bacopa Monnieri, com a ilustração de uma cabeça cheia de ideias.',
          en: 'The white Creativity Kit box: Curcumin, Vitamin B12 and Bacopa Monnieri, with a drawing of a head full of ideas.',
        },
      },
      {
        key: 'healthy-5',
        alt: {
          pt: 'Kit aberto, com as três caixas de suplemento lado a lado sobre veludo preto.',
          en: 'The open kit, with the three supplement boxes side by side on black velvet.',
        },
      },
      {
        key: 'healthy-4',
        caption: { pt: 'A frente é a mesma nos três: muda só o nome do suplemento e a dose. O personagem trabalha de fone, com um café na mão.', en: 'All three share the same front: only the supplement name and the dose change. The character works with headphones on and a coffee in hand.' },
        alt: {
          pt: 'As três caixas de suplemento, com o mesmo criativo desenhado em azul: de fone, no computador, com uma xícara na mão.',
          en: 'The three supplement boxes, with the same creative drawn in blue: headphones on, at the computer, mug in hand.',
        },
      },
      {
        key: 'healthy-3',
        alt: {
          pt: 'Potes de Curcumina e Vitamina B12 sobre as caixas, com a ecobag ao fundo.',
          en: 'Curcumin and Vitamin B12 jars on top of their boxes, with the drawstring bag behind.',
        },
      },
      {
        key: 'healthy-7',
        caption: { pt: 'Na caixa de envio, as cores se invertem: traço branco sobre roxo.', en: 'On the mailer box, the colors flip: white lines on purple.' },
        alt: {
          pt: 'Caixa de papelão roxa com "Healthy Creatives" em branco e a ilustração de uma cabeça aberta de onde saem lápis, pincéis e uma lâmpada.',
          en: 'A purple mailer box with "Healthy Creatives" in white and a drawing of an open head spilling pencils, brushes and a light bulb.',
        },
      },
      {
        key: 'healthy-2',
        alt: {
          pt: 'Mão segurando uma caixa com a ilustração de um criativo andando de fone e mochila.',
          en: 'A hand holding a box with a drawing of a creative walking with headphones and a backpack.',
        },
      },
      {
        key: 'healthy-8',
        pair: true,
        alt: {
          pt: 'Ecobag de algodão cru pendurada por cordas, com o criativo andando e o nome da marca na vertical.',
          en: 'A raw-cotton drawstring bag hanging from ropes, with the walking creative and the brand name set vertically.',
        },
      },
      {
        key: 'healthy-9',
        caption: { pt: 'A ecobag de algodão cru que acompanha o kit.', en: 'The raw-cotton bag that comes with the kit.' },
        pair: true,
        alt: {
          pt: 'Mão segurando a ecobag pelas alças.',
          en: 'A hand holding the drawstring bag by its straps.',
        },
      },
      {
        key: 'healthy-10',
        alt: {
          pt: 'Detalhe da estampa da ecobag: o criativo de fone e mochila.',
          en: 'Close-up of the bag print: the creative with headphones and a backpack.',
        },
      },
      {
        key: 'healthy-11',
        caption: { pt: 'Tudo junto no estande: cartazes, potes, caixas, kit e ecobag.', en: 'All together at the stand: posters, jars, boxes, kit and bag.' },
        alt: {
          pt: 'Estande roxo da marca com cartazes, potes, caixas, o kit e a ecobag.',
          en: 'The purple brand stand with posters, jars, boxes, the kit and the bag.',
        },
      },
    ],
    palette: [
      { name: { pt: 'Roxo criativo', en: 'Creative Purple' }, hex: '#3B1E8C' },
      { name: { pt: 'Azul-tinta', en: 'Ink Blue' }, hex: '#23279A' },
      { name: { pt: 'Preto', en: 'Black' }, hex: '#111111' },
      { name: { pt: 'Branco', en: 'White' }, hex: '#FFFFFF' },
    ],
  },

  {
    slug: 'kozok',
    name: { pt: 'Kozok', en: 'Kozok' },
    tagline: { pt: 'Rebranding', en: 'Rebrand' },
    sector: { pt: 'Distribuidora', en: 'Distribution' },
    published: '2026-01-28',
    year: 2023,
    accent: '#0046BF',
    glow: '#3F7BFF',
    onAccent: '#FFFFFF',
    tools: ['Photoshop', 'Illustrator'],
    area: 'identity',
    fields: [
      { pt: 'Design gráfico', en: 'Graphic design' },
      { pt: 'Design de ícones', en: 'Icon design' },
      { pt: 'Design de logotipo', en: 'Logo design' },
    ],
    link: { kind: 'behance', url: 'https://www.behance.net/gallery/243082507/KOZOK' },
    cover: {
      key: 'kozok-1',
      alt: {
        pt: 'Capa do rebranding Kozok: ecobag azul com o novo ícone, pendurada numa grade metálica.',
        en: 'Kozok rebrand cover: a blue tote bag with the new icon, hanging on a metal mesh.',
      },
    },
    compare: {
      before: {
        key: 'kozok-antes',
        alt: {
          pt: 'Antes: marca Óculos Fácil, um carrinho de compras dentro de um celular amarelo.',
          en: 'Before: the Óculos Fácil mark, a shopping cart inside a yellow phone.',
        },
      },
      after: {
        key: 'kozok-depois',
        alt: {
          pt: 'Depois: logotipo Kozok em branco sobre azul, com grafismos pretos de trajeto.',
          en: 'After: the white Kozok logotype on blue, with black route-like shapes.',
        },
      },
      afterSection: 1,
    },
    sections: [
      {
        heading: { pt: 'O ponto de partida.', en: 'The starting point.' },
        body: [
          {
            pt: 'A Kozok passou por um processo completo de rebranding com o objetivo de corrigir limitações da identidade anterior e alinhar a marca a um posicionamento mais claro, profissional e tecnológico.',
            en: 'Kozok went through a complete rebrand to fix the limitations of its previous identity and align the brand with a clearer, more professional and more technological positioning.',
          },
        ],
      },
      {
        heading: { pt: 'Antes.', en: 'Before.' },
        body: [
          {
            pt: 'A identidade antiga utilizava um símbolo literal, baseado em um ícone de carrinho de compras dentro de um smartphone. Embora funcional em um primeiro momento, esse visual apresentava limitações evidentes: comunicação excessivamente óbvia, baixa diferenciação no mercado e pouca flexibilidade para aplicações institucionais e em larga escala. A marca ficava restrita a uma leitura simplista de e-commerce, sem refletir a complexidade logística, estratégica e operacional do negócio.',
            en: 'The old identity used a literal symbol: a shopping cart inside a smartphone. It worked at first, but its limits were obvious: overly literal communication, little differentiation in the market and almost no flexibility for institutional or large-scale use. The brand was stuck in a simplistic e-commerce reading that didn’t reflect the logistical, strategic and operational complexity of the business.',
          },
        ],
      },
      {
        heading: { pt: 'O conceito.', en: 'The concept.' },
        body: [
          {
            pt: 'O novo sistema visual da Kozok foi desenvolvido para resolver esses pontos. O logotipo e o ícone abandonam a representação literal e passam a trabalhar conceitos mais abstratos e duradouros, como movimento, direção, transporte, fluxo e visão estratégica. As formas sugerem caminhos, rotas e deslocamento, reforçando a ideia de logística eficiente e clareza nos processos.',
            en: 'Kozok’s new visual system was built to solve exactly that. The logotype and icon drop the literal depiction and work with more abstract, lasting ideas: movement, direction, transport, flow and strategic vision. The shapes suggest paths, routes and motion, reinforcing efficient logistics and clear processes.',
          },
        ],
      },
      {
        heading: { pt: 'O sistema.', en: 'The system.' },
        body: [
          {
            pt: 'A escolha das cores, tipografia e grafismos segue uma lógica tecnológica e contemporânea, priorizando legibilidade, impacto visual e reconhecimento rápido. A identidade foi pensada para funcionar de forma consistente em ambientes digitais, físicos e institucionais, garantindo versatilidade e solidez de marca.',
            en: 'Color, typography and graphic elements follow a technological, contemporary logic that puts legibility, visual impact and quick recognition first. The identity was designed to hold up across digital, physical and institutional touchpoints, giving the brand versatility and solidity.',
          },
        ],
      },
    ],
    gallery: [
      {
        key: 'kozok-3',
        caption: { pt: 'O logotipo em uma cor só, direto no papelão. O símbolo fica nas laterais e continua visível com as caixas empilhadas.', en: 'The logotype in a single color, straight on the cardboard. The symbol sits on the sides and stays visible when the boxes are stacked.' },
        alt: {
          pt: 'Caixas de papelão empilhadas com o logotipo Kozok impresso.',
          en: 'Stacked cardboard boxes printed with the Kozok logotype.',
        },
      },
      {
        key: 'kozok-4',
        caption: { pt: 'As formas de rota do conceito, ampliadas: outdoor, papelaria e cartões usam o mesmo desenho em escalas diferentes.', en: 'The route shapes from the concept, enlarged: billboard, stationery and cards use the same drawing at different scales.' },
        alt: {
          pt: 'Outdoor com a frase "Sua distribuidora favorita, de cara nova", seguido de papelaria, cartões, celular e caderno com a identidade Kozok.',
          en: 'A billboard reading "Your favorite distributor, with a new look", followed by Kozok stationery, business cards, a phone and a notebook.',
        },
      },
      {
        key: 'kozok-5',
        caption: { pt: '“Cheguei”: a fita fala com quem recebe a caixa.', en: '“Cheguei” means “I’m here”: the tape talks to whoever gets the box.' },
        alt: {
          pt: 'Fitas adesivas azuis e brancas com a palavra "cheguei" e o logotipo, e a página "cores & efeitos" com retícula de pontos azul.',
          en: 'Blue and white packing tape printed with "cheguei" (I’m here) and the logo, and the "colors & effects" page with a blue halftone.',
        },
      },
    ],
    palette: [
      { name: { pt: 'Azul', en: 'Blue' }, hex: '#0046BF' },
      { name: { pt: 'Azul-marinho', en: 'Navy' }, hex: '#102133' },
      { name: { pt: 'Preto', en: 'Black' }, hex: '#000000' },
      { name: { pt: 'Branco', en: 'White' }, hex: '#FFFFFF' },
    ],
  },

  {
    slug: 'tecinsoles',
    name: { pt: 'Tecinsoles', en: 'Tecinsoles' },
    tagline: { pt: 'Redesign', en: 'Redesign' },
    sector: { pt: 'Palmilhas', en: 'Insoles' },
    published: '2025-02-27',
    accent: '#26FF00',
    glow: '#3DFF1F',
    onAccent: '#000000',
    tools: [], // o Behance só registra "Behance Mobile", que é o app de upload, não ferramenta de design
    area: 'identity',
    fields: [
      { pt: 'Design gráfico', en: 'Graphic design' },
      { pt: 'Marca', en: 'Branding' },
      { pt: 'Design de logotipo', en: 'Logo design' },
    ],
    link: { kind: 'behance', url: 'https://www.behance.net/gallery/220323505/TECINSOLES-redesign' },
    cover: {
      key: 'tecinsoles-1',
      alt: {
        pt: 'Capa: atleta correndo em preto e branco, com o logotipo Tecinsoles empilhado e um traço verde saindo do pé.',
        en: 'Cover: a black-and-white runner with the stacked Tecinsoles logo and a green line coming off the foot.',
      },
    },
    compare: {
      before: {
        key: 'tecinsoles-antes',
        alt: {
          pt: 'Antes: engrenagem com ondas azuis ao lado da palavra Tecinsoles em azul e preto.',
          en: 'Before: a gear with blue waves next to the word Tecinsoles in blue and black.',
        },
      },
      after: {
        key: 'tecinsoles-depois',
        alt: {
          pt: 'Depois: logotipo Tecinsoles em branco sobre preto, com o L em verde no formato de um pé.',
          en: 'After: the white Tecinsoles logotype on black, with a green foot-shaped L.',
        },
      },
      afterSection: 0,
    },
    draft: true, // TODO(Eric): texto escrito a partir das peças; revisar.
    sections: [
      {
        heading: { pt: 'O ponto de partida.', en: 'The starting point.' },
        body: [
          {
            pt: 'A Tecinsoles é uma marca de palmilhas. A identidade anterior, uma engrenagem com ondas azuis ao lado de uma tipografia genérica, falava de indústria, não de quem calça o produto.',
            en: 'Tecinsoles is an insole brand. Its previous identity, a gear with blue waves next to generic lettering, spoke about industry, not about the people wearing the product.',
          },
        ],
      },
      {
        heading: { pt: 'Atributos da marca.', en: 'Brand attributes.' },
        body: [
          {
            pt: 'O redesign partiu de três atributos: confiança, modernidade e tecnologia. Eles orientaram cada decisão, da forma do logotipo à escolha da cor.',
            en: 'The redesign started from three attributes: trust, modernity and technology. They guided every decision, from the shape of the logotype to the choice of color.',
          },
        ],
      },
      {
        heading: { pt: 'O conceito.', en: 'The concept.' },
        body: [
          {
            pt: 'No novo logotipo, o L vira a sola de um pé e se desdobra num traço contínuo que percorre as aplicações, do ícone do app à ecobag. O verde-limão sobre preto dá energia e contraste à marca.',
            en: 'In the new logotype, the L becomes the sole of a foot and unfolds into a continuous line that runs through every touchpoint, from the app icon to the tote bag. Lime green on black gives the brand energy and contrast.',
          },
        ],
      },
    ],
    gallery: [
      {
        key: 'tecinsoles-2',
        alt: {
          pt: 'Atributos da marca: confiança, modernidade e tecnologia, ligados por um contorno verde contínuo.',
          en: 'Brand attributes (trust, modernity and technology) linked by one continuous green outline.',
        },
      },
      {
        key: 'tecinsoles-3',
        alt: {
          pt: 'Palmilha com o logotipo empilhado e fotos de um pé percorrido pelo traço verde.',
          en: 'An insole with the stacked logo and photos of a foot traced by the green line.',
        },
      },
      {
        key: 'tecinsoles-4',
        alt: {
          pt: 'Variações do logotipo, ícone do app na tela de um iPhone e blocos de cor da marca.',
          en: 'Logotype variations, the app icon on an iPhone home screen and brand color blocks.',
        },
      },
      {
        key: 'tecinsoles-5',
        alt: {
          pt: 'Cartão, ecobag verde e capinha de celular com o grafismo da marca.',
          en: 'A card, a green tote bag and a phone case carrying the brand graphic.',
        },
      },
    ],
    palette: [
      { name: { pt: 'Verde', en: 'Green' }, hex: '#26FF00' },
      { name: { pt: 'Preto', en: 'Black' }, hex: '#000000' },
      { name: { pt: 'Branco', en: 'White' }, hex: '#FFFFFF' },
    ],
  },

  {
    slug: 'raizes',
    focusY: '12%',
    name: { pt: 'Raízes', en: 'Raízes' },
    tagline: { pt: 'Sabor sem glúten', en: 'Gluten-free flavor' },
    sector: { pt: 'Alimentação sem glúten', en: 'Gluten-free food' },
    published: '2024-09-20',
    accent: '#05A098',
    glow: '#12C9BE',
    onAccent: '#FFF9CA',
    tools: ['Photoshop', 'Illustrator'],
    area: 'identity',
    fields: [
      { pt: 'Design gráfico', en: 'Graphic design' },
      { pt: 'Ilustração', en: 'Illustration' },
      { pt: 'Design de logotipo', en: 'Logo design' },
    ],
    link: { kind: 'behance', url: 'https://www.behance.net/gallery/208384195/Raizes-sabor-sem-gluten' },
    cover: {
      key: 'raizes-1', // no widget comprido, o recorte sobe para mostrar o logotipo inteiro
      alt: {
        pt: 'Capa: logotipo Raízes sobre verde, com um pote de alho e a frase "sabor sem glúten".',
        en: 'Cover: the Raízes logotype on green, with a jar of garlic and the line "gluten-free flavor".',
      },
    },
    compare: {
      before: {
        key: 'raizes-2',
        alt: {
          pt: 'Antes: "Raízes" em letra cursiva dourada sobre verde-escuro.',
          en: 'Before: "Raízes" in gold script lettering on dark green.',
        },
      },
      after: {
        key: 'raizes-3',
        alt: {
          pt: 'Depois: logotipo Raízes em caixa alta condensada, creme sobre verde, com "sabor sem glúten" em amarelo.',
          en: 'After: the condensed Raízes logotype in cream on green, with "gluten-free flavor" in yellow.',
        },
      },
      afterSection: 0,
    },
    sections: [
      {
        heading: { pt: 'A marca.', en: 'The brand.' },
        body: [
          {
            pt: 'Há alguns anos, o Raízes surgiu de uma ambição empreendedora e da necessidade de se reinventar em um mercado competitivo. Com o intuito de inovar e atender às necessidades de um público com restrições alimentares, Lailah, a fundadora da empresa, criou o conceito do Raízes: sabor sem glúten.',
            en: 'A few years ago, Raízes was born from an entrepreneurial drive and the need to reinvent itself in a competitive market. Aiming to innovate and serve people with dietary restrictions, Lailah, the company’s founder, created the Raízes concept: gluten-free flavor.',
          },
          {
            pt: 'Celíaca, Lailah estava frustrada com a escassez de produtos de qualidade para pessoas com intolerâncias alimentares e para aqueles que buscam uma alimentação mais saudável. Com essa visão em mente, a missão da empresa é fornecer produtos sem glúten e sem conservantes, para atender um público que busca uma vida mais saudável e precisa lidar com restrições alimentares, em um ambiente livre de glúten.',
            en: 'Lailah, who has celiac disease, was frustrated by how few quality products existed for people with food intolerances and for those looking to eat more healthily. With that in mind, the company’s mission is to offer gluten-free, preservative-free products to people who want a healthier life and need to manage dietary restrictions, in a gluten-free environment.',
          },
        ],
      },
      {
        heading: { pt: 'A nova identidade.', en: 'The new identity.' },
        body: [
          {
            pt: 'Com o intuito de consolidar sua posição no mercado de alimentos, o Raízes adotou uma nova identidade visual, que busca firmar a empresa em seu ramo por meio de cores mais marcantes e tipografias adequadas ao mercado em que atua. A nova identidade visual foi pensada para destacar a empresa em relação aos produtos de empresas concorrentes e facilitar a assimilação da marca.',
            en: 'To consolidate its position in the food market, Raízes adopted a new visual identity that anchors the company in its field through bolder colors and typefaces suited to its segment. It was designed to set the company apart from competitors’ products and to make the brand easier to recognize.',
          },
        ],
      },
      {
        heading: { pt: 'O próximo passo.', en: 'The next step.' },
        body: [
          {
            pt: 'Com a visão de se tornar uma referência no mercado de alimentos, o Raízes busca ser conhecido pela qualidade e pelos sabores diferenciados, e a adoção de uma nova identidade visual é um passo importante nessa direção.',
            en: 'Aiming to become a leading name in the food market, Raízes wants to be known for its quality and distinctive flavors, and a new visual identity is an important step in that direction.',
          },
        ],
      },
    ],
    gallery: [
      {
        key: 'raizes-4',
        alt: {
          pt: 'Variações do logotipo sobre verde e creme, e selo circular "sem glúten" sobre amarelo.',
          en: 'Logotype variations on green and cream, and a circular gluten-free seal on yellow.',
        },
      },
      {
        key: 'raizes-5',
        alt: {
          pt: 'Padrão de ícones de alimentos dentro de selos recortados, sobre amarelo com pontos vermelhos.',
          en: 'A pattern of food icons inside scalloped badges, on yellow with red dots.',
        },
      },
      {
        key: 'raizes-6',
        alt: {
          pt: 'Logotipo creme sobre papel verde amassado, com um saco de papel da marca.',
          en: 'The cream logotype on crumpled green paper, with a branded paper bag.',
        },
      },
      {
        key: 'raizes-7',
        alt: {
          pt: 'Embalagem de coxinhas com o selo Raízes e a amostra da cor Raízes Green.',
          en: 'Coxinha packaging with the Raízes seal, and the Raízes Green swatch.',
        },
      },
    ],
    palette: [
      { name: { pt: 'Verde Raízes', en: 'Raízes Green' }, hex: '#05A098' },
      { name: { pt: 'Creme Raízes', en: 'Raízes Cream' }, hex: '#FFF9CA' },
      { name: { pt: 'Verde-escuro Raízes', en: 'Raízes Deep Green' }, hex: '#006D6A' },
      { name: { pt: 'Amarelo Raízes', en: 'Raízes Yellow' }, hex: '#FFC200' },
      { name: { pt: 'Vermelho Raízes', en: 'Raízes Red' }, hex: '#FF1515' },
    ],
  },
]

/** Ano mostrado no site. */
export const yearOf = (p: Project) => String(p.year ?? p.published.slice(0, 4))

export const projectBySlug = Object.fromEntries(projects.map((p) => [p.slug, p])) as Record<
  Project['slug'],
  Project
>

/** Cada campo com os seus projetos, na ordem em que aparecem no site */
export const areaList = (Object.keys(areas) as Area[]).map((key) => {
  const items = projects.filter((p) => p.area === key)
  return { key, ...areas[key], count: items.length, covers: items.slice(0, 3).map((p) => p.cover.key) }
})

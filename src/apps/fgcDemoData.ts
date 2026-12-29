import type { L } from '../i18n'
import { offers as reinvest, ui as shared, type Offer } from './chatDemoData'

// Simulação do fluxo do FGC, em três etapas. A ordem e o tom das mensagens seguem o fluxo original;
// a empresa e o banco que quebrou não são citados, e produtos, taxas, prazos e valores são inventados.
// Os bancos se chamam "Fictício A, B e C" de propósito: não trocar por nome que possa existir.

export type Stage = 0 | 1 | 2

export const ui = {
  lead: {
    pt: 'Este protótipo é interativo: escolha uma etapa, toque nos botões e escreva suas dúvidas, como o cliente faria. Na vida real, as três mensagens chegam em momentos diferentes.',
    en: 'This prototype is interactive: pick a stage, tap the buttons and type your questions, as a customer would. In real life, the three messages arrive at different times.',
  },
  notice: {
    pt: 'O projeto é real; os dados são fictícios. Os nomes foram ocultados, e bancos, produtos, taxas e prazos foram inventados. Não é oferta de investimento.',
    en: 'The project is real; the data is fictional. Names are hidden, and banks, products, rates and terms are made up. Not an investment offer.',
  },
  stages: { pt: 'Etapas do fluxo', en: 'Flow stages' },
  stage: { pt: 'Etapa', en: 'Stage' },
  today: { pt: 'Hoje', en: 'Today' },
  log: { pt: 'Conversa simulada', en: 'Simulated chat' },
  message: { pt: 'Mensagem', en: 'Message' },
  send: { pt: 'Enviar', en: 'Send' },
  hint: { pt: 'Envie esta mensagem ou escreva outra', en: 'Send this or type your own' },
  video: { pt: 'Vídeo ilustrativo, 1 minuto e 28 segundos', en: 'Illustrative video, 1 minute 28 seconds' },
  end: { pt: 'A simulação termina aqui', en: 'The simulation ends here' },
  stageEnd: { pt: 'Fim desta etapa', en: 'End of this stage' },
  goTo: { pt: 'Ir para a etapa', en: 'Go to stage' },
} satisfies Record<string, L>

export const stages: { name: L; desc: L; when: L; notes: L[] }[] = [
  {
    name: { pt: 'Cadastro', en: 'Sign-up' },
    desc: { pt: 'Antes de o pedido abrir', en: 'Before claims open' },
    when: {
      pt: 'A primeira mensagem ensina como fazer, para ninguém deixar para a última hora. O cliente aprende a se cadastrar no app do FGC e a indicar a conta que vai receber o dinheiro.',
      en: 'The first message teaches customers what to do, so nobody is caught off guard. They learn how to sign up in the FGC app and set the account that will receive the money.',
    },
    notes: [
      { pt: 'O tema é novo para quase todos: vídeo curto primeiro, passo a passo escrito logo depois.', en: 'The topic is new to almost everyone: a short video first, written steps right after.' },
      { pt: '“Agora não” não encerra a conversa. O convite continua a um toque.', en: '“Not now” doesn’t end the chat. The invitation stays one tap away.' },
      { pt: 'Dúvidas são digitadas, e o assistente responde sem perder o ponto do fluxo.', en: 'Questions are typed, and the assistant answers without losing its place in the flow.' },
    ],
  },
  {
    name: { pt: 'Solicitação', en: 'Claim' },
    desc: { pt: 'Quando o pedido abre', en: 'When claims open' },
    when: {
      pt: 'A segunda mensagem só sai quando o FGC libera os pedidos. Ela avisa que o cliente já pode solicitar a garantia.',
      en: 'The second message only goes out once the FGC opens claims. It tells customers they can now claim the guarantee.',
    },
    notes: [
      { pt: 'O título já diz o que mudou: a solicitação está disponível.', en: 'The title says what changed: claims are open.' },
      { pt: 'Uma pergunta separa quem já se cadastrou de quem ainda precisa do passo a passo.', en: 'One question separates those who have signed up from those who still need the steps.' },
      { pt: 'Quem prefere falar com uma pessoa encontra o assessor na primeira mensagem.', en: 'Those who prefer a person can reach an advisor from the very first message.' },
    ],
  },
  {
    name: { pt: 'Reinvestimento', en: 'Reinvestment' },
    desc: { pt: 'Quando o dinheiro cai', en: 'When the money arrives' },
    when: {
      pt: 'A terceira mensagem espera o pagamento. Com o dinheiro na conta, o cliente vê opções de renda fixa que também contam com a proteção do FGC.',
      en: 'The third message waits for the payment. With the money in their account, customers see fixed-income options that are also protected by the FGC.',
    },
    notes: [
      { pt: 'Primeiro a boa notícia, depois a oferta.', en: 'The good news first, the offer second.' },
      { pt: 'Os três produtos têm cobertura do FGC, e isso aparece em cada cartão.', en: 'All three products are covered by the FGC, and every card says so.' },
      { pt: 'Recusar abre uma pergunta curta, que ajuda a acertar a próxima oferta.', en: 'Declining opens one short question, which helps improve the next offer.' },
    ],
  },
]

/**
 * Os mesmos produtos do reinvestimento, menos o CRA, que não tem cobertura do FGC. No lugar dele
 * entra uma LCA, porque aqui a promessa é voltar a investir com essa proteção.
 */
export const offers: Offer[] = [
  ...reinvest.filter((o) => o.fgc),
  {
    name: { pt: 'LCA BANCO FICTÍCIO C - SET/2028', en: 'LCA FICTIONAL BANK C - SEP/2028' },
    rate: { pt: '91% CDI', en: '91% CDI' },
    index: { pt: 'Pós-fixado', en: 'Floating' },
    due: { pt: '14/09/2028', en: '14 Sep 2028' },
    min: { pt: 'R$ 500,00', en: 'R$500.00' },
    max: { pt: 'R$ 300.000,00', en: 'R$300,000.00' },
    unit: { pt: 'R$ 100,00', en: 'R$100.00' },
    minQty: { pt: '5', en: '5' },
    maxQty: { pt: '3.000', en: '3,000' },
    risk: { pt: 'baixo', en: 'low' },
    rating: { pt: 'AA (fictícia)', en: 'AA (fictional)' },
    tag: { pt: 'Isento de IR', en: 'Income-tax free' },
    taxFree: true,
    fgc: true,
    cents: { min: 50_000, unit: 10_000 },
  },
].map((o) => ({ ...o, tag: { pt: 'Cobertura FGC', en: 'FGC protection' } }))

/** `ask`: a partir daqui o cliente pode digitar uma dúvida. `feedback`: ele conta o que procura. */
export type Phase = 'buttons' | 'ask' | 'feedback'
export type Node =
  | 'start0' | 'later' | 'learn' | 'apps0'
  | 'start1' | 'ready' | 'follow' | 'learnFollow' | 'apps1'
  | 'start2' | 'shelf' | 'why' | 'again'
  | 'advisor' | 'end'
export type Act = { text: L; to: Node; link?: true }
export type Bot =
  | { kind: 'text'; text: L; acts?: Act[] }
  | { kind: 'notice'; stage: Stage; text: L; acts: Act[] }
  | { kind: 'video'; text: L }
  | { kind: 'claim'; text: L }
  | { kind: 'offers' }
  | { kind: 'end' }

const says = (pt: string, en: string, acts?: Act[]): Bot => ({ kind: 'text', text: { pt, en }, acts })
const act = (pt: string, en: string, to: Node, link?: true): Act => ({ text: { pt, en }, to, link })

const video: Bot = {
  kind: 'video',
  text: {
    pt: 'Neste vídeo, você encontra um passo a passo simples para solicitar o **Fundo Garantidor de Créditos (FGC).**',
    en: 'In this video, you’ll find simple steps to claim from the **Credit Guarantee Fund (FGC).**',
  },
}
const steps: Bot[] = [
  video,
  says(
    '**Para solicitar seu FGC:**\n\n1. Baixe o app do FGC.\n2. Faça seu cadastro.\n3. Crie uma senha e valide seu e-mail.\n4. Faça login no app.',
    '**To claim from the FGC:**\n\n1. Download the FGC app.\n2. Sign up.\n3. Create a password and verify your email.\n4. Log in to the app.',
  ),
  says(
    '**Para cadastrar sua conta no app do FGC:**\n\n1. Vá em “Meu perfil” e em “Contas bancárias”.\n2. Busque a nossa corretora e informe os dados da sua conta.\n3. Pronto! Sua conta está configurada para receber a garantia.',
    '**To add your account in the FGC app:**\n\n1. Go to “My profile”, then “Bank accounts”.\n2. Find our broker and enter your account details.\n3. Done! Your account is set to receive the guarantee.',
  ),
]
const follow: Bot = {
  kind: 'claim',
  text: {
    pt: '**Segue o passo a passo** para acompanhar sua solicitação do Fundo Garantidor de Créditos (FGC):\n\n1. Acesse o aplicativo oficial do FGC no seu celular.\n2. Solicite a garantia com identificação pessoal, a partir de RG ou CNH, e assinatura do termo de cessão.\n3. Acompanhe sua solicitação pelo app do FGC.\n4. O pagamento da garantia será feito na conta indicada, de sua titularidade.',
    en: '**Here are the steps** to follow your claim with the Credit Guarantee Fund (FGC):\n\n1. Open the official FGC app on your phone.\n2. Claim the guarantee by confirming your identity with an ID and signing the assignment agreement.\n3. Track your claim in the FGC app.\n4. The guarantee will be paid into the account you chose, held in your name.',
  },
}
export const doubt = (stage: Stage): Bot =>
  says('Ainda tem alguma dúvida? Pode escrever que eu te ajudo!', 'Any questions left? Just type them and I’ll help!', [
    act('Não tenho dúvidas', 'No questions', stage === 0 ? 'apps0' : 'apps1'),
  ])
const apps = (pt: string, en: string): Bot => says(pt, en, [act('App do FGC para iOS', 'FGC app for iOS', 'end', true), act('App do FGC para Android', 'FGC app for Android', 'end', true)])

export const flow: Record<Node, { msgs: Bot[]; phase?: Phase }> = {
  start0: {
    msgs: [
      {
        kind: 'notice',
        stage: 0,
        text: {
          pt: '**Entenda como abrir a sua solicitação no Fundo Garantidor de Créditos (FGC).**\n\nPreparamos um vídeo rápido, com o passo a passo, para ajudar você nesse processo. É simples e leva menos de 5 minutos!\n\n**Vamos começar?**',
          en: '**Learn how to open your claim with the Credit Guarantee Fund (FGC).**\n\nWe made a quick step-by-step video to help you through the process. It’s simple and takes less than 5 minutes!\n\n**Shall we start?**',
        },
        acts: [act('Vamos começar', 'Let’s start', 'learn'), act('Agora não', 'Not now', 'later')],
      },
    ],
  },
  later: {
    msgs: [
      says('Tudo bem, entendo que este pode não ser um bom momento para você.', 'No problem, I understand this may not be a good time for you.'),
      says('Quando quiser abrir sua solicitação, é só tocar no botão abaixo!', 'Whenever you want to open your claim, just tap the button below!', [act('Vamos começar', 'Let’s start', 'learn')]),
    ],
  },
  learn: { msgs: [...steps, doubt(0)], phase: 'ask' },
  apps0: {
    msgs: [
      apps(
        'Agora que você já sabe como funciona, instale o app do FGC e **deixe seu cadastro pronto.**\n\nEscolha o sistema do seu celular:',
        'Now that you know how it works, install the FGC app and **have your sign-up ready.**\n\nChoose your phone’s system:',
      ),
    ],
  },
  start1: {
    msgs: [
      {
        kind: 'notice',
        stage: 1,
        text: {
          pt: '✅ **Solicitação de garantia no FGC disponível!**\n\nVocê já pode solicitar a garantia do FGC dos seus ativos emitidos pelo Banco Fictício X, diretamente pelo app do FGC.\n\nClique em **“Saber mais”** ou conte com a ajuda da nossa assessoria.',
          en: '✅ **You can now claim your FGC guarantee!**\n\nYou can now claim the FGC guarantee for your assets issued by Fictional Bank X, directly in the FGC app.\n\nTap **“Learn more”** or count on our advisors for help.',
        },
        acts: [act('Saber mais', 'Learn more', 'ready'), act('Falar com assessor', 'Talk to an advisor', 'advisor')],
      },
    ],
  },
  ready: {
    msgs: [
      says(
        'Você **já seguiu o passo a passo que enviamos antes,** com o cadastro no FGC e na sua conta?',
        'Have you **already followed the steps we sent before,** to sign up with the FGC and add your account?',
        [act('Sim', 'Yes', 'follow'), act('Não', 'No', 'learnFollow')],
      ),
    ],
  },
  follow: { msgs: [follow, doubt(1)], phase: 'ask' },
  learnFollow: { msgs: [...steps, follow, doubt(1)], phase: 'ask' },
  apps1: {
    msgs: [
      apps(
        'Tudo pronto! Toque no botão abaixo para abrir o app do FGC e **iniciar seu pedido.**\n\nEscolha o sistema do seu celular:',
        'All set! Tap a button below to open the FGC app and **start your claim.**\n\nChoose your phone’s system:',
      ),
    ],
  },
  start2: {
    msgs: [
      {
        kind: 'notice',
        stage: 2,
        text: {
          pt: 'Olá! **Seus valores depositados pelo FGC já estão disponíveis em sua conta!**\n\nPara potencializar seus investimentos e continuar investindo, separamos as opções ideais para o seu perfil.\n\nSe preferir, fale com seu assessor para saber mais sobre as oportunidades disponíveis!',
          en: 'Hello! **The amount deposited by the FGC is now available in your account!**\n\nTo boost your investments and keep investing, we picked the ideal options for your profile.\n\nIf you prefer, talk to your advisor to learn more about the opportunities available!',
        },
        acts: [act('Ver produtos', 'See products', 'shelf'), act('Falar com assessor', 'Talk to an advisor', 'advisor')],
      },
    ],
  },
  shelf: { msgs: [{ kind: 'text', text: shared.offersMsg }, { kind: 'offers' }] },
  why: {
    msgs: [
      says('Entendi que este produto pode não ser o ideal neste momento.', 'I see this product may not be the right one for now.'),
      says('Em uma frase, que tipo de investimento você está buscando?', 'In one sentence, what kind of investment are you looking for?'),
    ],
    phase: 'feedback',
  },
  again: { msgs: [says('Obrigado! Vamos usar sua resposta nas próximas ofertas. Se quiser rever as opções, aqui estão elas:', 'Thank you! We’ll use your answer in the next offers. If you want to see the options again, here they are:'), { kind: 'offers' }] },
  advisor: { msgs: [says('Certo! Seu assessor vai continuar o atendimento por aqui.', 'Sure! Your advisor will take it from here in this chat.'), { kind: 'end' }] },
  end: { msgs: [{ kind: 'end' }] },
}

export const starts: Node[] = ['start0', 'start1', 'start2']

/** Dúvidas que o assistente da simulação responde, pelas palavras que as pessoas usam. */
const answers: [RegExp, Bot[]][] = [
  [
    /quanto tempo|quando|prazo|demora|when|how long|how soon/i,
    [says('O prazo depende da análise do FGC. Você acompanha cada passo pelo app deles, e nós avisamos aqui quando o dinheiro cair na sua conta.', 'It depends on the FGC’s review. You can track every step in their app, and we’ll let you know here when the money reaches your account.')],
  ],
  [
    /quanto|limite|valor|cobre|cobertura|250|how much|limit|cover|amount/i,
    [says('O FGC cobre até **R$ 250 mil por CPF ou CNPJ,** por instituição financeira, com limite de R$ 1 milhão a cada 4 anos.', 'The FGC covers up to **R$250,000 per person or company,** at each institution, capped at R$1 million every 4 years.')],
  ],
  [
    /segur|confi|golpe|verdade|real|perigo|risco|m[aá]fia|perder|safe|trust|scam|legit|risk|lose/i,
    [
      says('Entendo sua preocupação.', 'I understand your concern.'),
      says('O FGC é uma entidade privada, sem fins lucrativos, mantida pelas próprias instituições financeiras. Ele existe para proteger quem investe quando uma delas quebra.', 'The FGC is a private, non-profit organization funded by financial institutions. It exists to protect investors when one of them fails.'),
    ],
  ],
  [
    /o que [eé]|que seria|what is|what’s|what's/i,
    [says('O Fundo Garantidor de Créditos devolve o dinheiro investido em produtos como CDB, LCI e LCA, até um limite, se o banco quebrar.', 'The Credit Guarantee Fund pays back money invested in products such as CDBs, LCIs and LCAs, up to a limit, if a bank fails.')],
  ],
]
const unknown = [says('Nesta simulação, eu respondo sobre a segurança, o limite e o prazo do FGC.', 'In this simulation, I can answer questions about the FGC’s safety, limit and timing.')]
export const answer = (q: string): Bot[] => answers.find(([re]) => re.test(q))?.[1] ?? unknown

export const suggestions: L[] = [
  { pt: 'O FGC é seguro mesmo?', en: 'Is the FGC really safe?' },
  { pt: 'Quanto ele cobre?', en: 'How much does it cover?' },
  { pt: 'Quando recebo meu dinheiro?', en: 'When do I get my money?' },
]
export const wish: L = { pt: 'Algo com prazo mais curto', en: 'Something with a shorter term' }

export const glossary: [string | L, L][] = [
  ['FGC', { pt: 'Fundo Garantidor de Créditos. Devolve o dinheiro, até um limite, se o banco quebrar.', en: 'Brazil’s Credit Guarantee Fund. It pays savers back, up to a limit, if a bank fails.' }],
  ['CDB', { pt: 'Título emitido por um banco: você empresta dinheiro a ele e recebe juros.', en: 'A certificate of deposit: you lend money to a bank and earn interest.' }],
  [{ pt: 'LCI e LCA', en: 'LCI and LCA' }, { pt: 'Títulos de banco ligados ao setor imobiliário e ao agronegócio, isentos de imposto de renda para pessoas físicas.', en: 'Bank notes backed by real-estate and agribusiness loans, income-tax free for individuals.' }],
  ['CDI', { pt: 'Taxa de referência da renda fixa no Brasil.', en: 'Brazil’s benchmark rate for fixed income.' }],
]

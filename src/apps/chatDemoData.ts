import type { L } from '../i18n'

// Simulação do fluxo de reinvestimento. A notificação e o visual foram refeitos para o portfólio;
// o nome da empresa foi retirado e os produtos, taxas, datas e valores são fictícios.
// Não trocar por dados reais. Os emissores se chamam “Fictício” de propósito: nomes inventados
// podem coincidir com bancos e empresas que existem.

export const ui = {
  lead: { pt: 'Este protótipo é interativo: toque nos botões da conversa, como o cliente faria.', en: 'This prototype is interactive: tap the buttons in the chat, as a customer would.' },
  today: { pt: 'Hoje', en: 'Today' },
  restart: { pt: 'Recomeçar conversa', en: 'Restart chat' },
  log: { pt: 'Conversa simulada', en: 'Simulated chat' },
  offersLabel: { pt: 'Opções de investimento', en: 'Investment options' },
  notice: {
    pt: 'O projeto é real; textos e visual foram adaptados para o portfólio. O nome da empresa foi ocultado, e produtos, taxas, datas e valores foram inventados. Não é oferta de investimento.',
    en: 'The project is real; copy and visuals were adapted for this portfolio. The company’s name is hidden, and products, rates, dates and amounts are made up. Not an investment offer.',
  },
  artTitle: { pt: 'Dinheiro parado\nnão cresce.', en: 'Idle money\ndoesn’t grow.' },
  artText: { pt: 'Em poucos toques, isso muda.', en: 'A few taps can change that.' },
  matured: { pt: 'Seu investimento venceu.', en: 'Your investment has matured.' },
  maturedText: { pt: 'Separamos opções para o seu dinheiro voltar a render. Quer dar uma olhada?', en: 'We picked some options to get your money growing again. Want to take a look?' },
  yes: { pt: 'Quero ver', en: 'Show me' },
  no: { pt: 'Agora não', en: 'Not now' },
  offersMsg: { pt: 'Confira estes produtos de Renda Fixa que separamos para você:', en: 'Check out these Fixed Income products we picked for you:' },
  details: { pt: 'Detalhes do produto', en: 'Product details' },
  invest: { pt: 'Investir agora', en: 'Invest now' },
  detailsMsg: { pt: 'Ótimo! Vou te apresentar mais sobre o produto.', en: 'Great! Let me tell you more about the product.' },
  next: { pt: 'O que você deseja fazer?', en: 'What would you like to do?' },
  notInterested: { pt: 'Não tenho interesse', en: 'I’m not interested' },
  end: { pt: 'A simulação termina aqui', en: 'The simulation ends here' },
  back: { pt: 'Voltar para a conversa', en: 'Back to the chat' },
  platform: { pt: 'Você está na plataforma da empresa', en: 'You are on the company’s platform' },
  shelf: { pt: 'Renda Fixa', en: 'Fixed Income' },
  filters: { pt: 'Filtros', en: 'Filters' },
  f2: { pt: 'Mercado secundário', en: 'Secondary market' },
  f3: { pt: 'Isento de IR', en: 'Income-tax free' },
  sort: { pt: 'Ordenar', en: 'Sort' },
  more: { pt: 'Saiba mais', en: 'Learn more' },
  investShort: { pt: 'Investir', en: 'Invest' },
  redemption: { pt: 'Resgate', en: 'Redemption' },
  asset: { pt: 'Ativo', en: 'Asset' },
  gross: { pt: 'Taxa Bruta', en: 'Gross rate' },
  minimum: { pt: 'Aplicação mínima', en: 'Minimum amount' },
  rate: { pt: 'Rentabilidade', en: 'Return' },
  index: { pt: 'Indexador', en: 'Index' },
  liq: { pt: 'Liquidez', en: 'Liquidity' },
  liqV: { pt: 'No Vencimento', en: 'At maturity' },
  due: { pt: 'Vencimento', en: 'Maturity' },
  dName: { pt: 'Nome do ativo', en: 'Asset name' },
  dGross: { pt: 'Taxa bruta', en: 'Gross rate' },
  dLock: { pt: 'Carência para resgate', en: 'Redemption lock-up' },
  dDue: { pt: 'Data de vencimento', en: 'Maturity date' },
  dMin: { pt: 'Investimento mínimo', en: 'Minimum investment' },
  dRisk: { pt: 'Classificação de risco', en: 'Risk rating' },
  // plataforma: detalhes do produto
  backShelf: { pt: 'Voltar para a lista', en: 'Back to the list' },
  pRate: { pt: 'Rentabilidade (a.a.)', en: 'Return (per year)' },
  pDetails: { pt: 'Detalhes', en: 'Details' },
  pMax: { pt: 'Investimento máximo', en: 'Maximum investment' },
  pInterest: { pt: 'Juros', en: 'Interest' },
  pAmort: { pt: 'Amortização', en: 'Amortization' },
  pMinQty: { pt: 'Quantidade mínima', en: 'Minimum quantity' },
  pMaxQty: { pt: 'Quantidade máxima', en: 'Maximum quantity' },
  pUnit: { pt: 'Preço unitário', en: 'Unit price' },
  pFgc: { pt: 'Garantia FGC', en: 'FGC guarantee' },
  pFgcYes: {
    pt: 'O Fundo Garantidor de Créditos protege até R$ 250 mil por pessoa ou empresa em cada instituição, com teto de R$ 1 milhão a cada quatro anos.',
    en: 'Brazil’s Credit Guarantee Fund (FGC) protects up to R$250,000 per person or company at each institution, capped at R$1 million every four years.',
  },
  pFgcNo: {
    pt: 'Este tipo de produto não tem a proteção do Fundo Garantidor de Créditos.',
    en: 'This type of product isn’t protected by Brazil’s Credit Guarantee Fund (FGC).',
  },
  // plataforma: valor, a última tela
  backDetails: { pt: 'Voltar para os detalhes', en: 'Back to the details' },
  aTitle: { pt: 'Quanto você deseja investir?', en: 'How much would you like to invest?' },
  aBalance: { pt: 'Saldo disponível para investir:', en: 'Available to invest:' },
  aMin: { pt: 'O valor mínimo é', en: 'The minimum amount is' },
  aField: { pt: 'Valor do investimento', en: 'Investment amount' },
  aTotal: { pt: 'Total', en: 'All' },
  aAdd: { pt: 'Somar', en: 'Add' },
  aOver: { pt: 'O valor passa do saldo disponível.', en: 'The amount is over your available balance.' },
  aStep: { pt: 'Use múltiplos de', en: 'Use multiples of' },
  aMaxV: { pt: 'Valor máximo', en: 'Maximum amount' },
  aRisk: { pt: 'Risco da sua carteira', en: 'Your portfolio’s risk' },
  aRiskWait: { pt: 'Escolha um valor', en: 'Choose an amount' },
  aNext: { pt: 'Continuar para o resumo', en: 'Continue to summary' },
  aQty: { pt: 'Quantidade', en: 'Quantity' },
  aDate: { pt: 'Data do investimento', en: 'Investment date' },
  // plataforma: resumo, assinatura e comprovante
  backAmount: { pt: 'Voltar para o valor', en: 'Back to the amount' },
  backSummary: { pt: 'Voltar para o resumo', en: 'Back to the summary' },
  sTitle: { pt: 'Confira o resumo', en: 'Review your investment' },
  sYou: { pt: 'Você vai investir', en: 'You will invest' },
  sTax: { pt: 'Imposto de renda', en: 'Income tax' },
  sTaxYes: { pt: 'Sobre o rendimento', en: 'On earnings only' },
  sTaxNo: { pt: 'Isento', en: 'Exempt' },
  sAfter: { pt: 'Saldo depois de investir', en: 'Balance after investing' },
  sTerms: { pt: 'Li e concordo com o termo de adesão e com as condições do produto.', en: 'I have read and agree to the subscription terms and the product’s conditions.' },
  sNext: { pt: 'Confirmar investimento', en: 'Confirm investment' },
  gTitle: { pt: 'Assine para confirmar', en: 'Sign to confirm' },
  gText: { pt: 'A assinatura eletrônica protege seu dinheiro. Nesta simulação, ela já vem preenchida.', en: 'Your electronic signature protects your money. In this simulation, it is already filled in.' },
  gField: { pt: 'Assinatura eletrônica, já preenchida', en: 'Electronic signature, already filled in' },
  gNext: { pt: 'Assinar e investir', en: 'Sign and invest' },
  gWait: { pt: 'Enviando…', en: 'Sending…' },
  okTitle: { pt: 'Investimento enviado!', en: 'Investment sent!' },
  okText: { pt: 'Agora é só acompanhar na sua carteira.', en: 'Now just keep track of it in your portfolio.' },
  okValue: { pt: 'Valor investido', en: 'Amount invested' },
  okStatus: { pt: 'Situação', en: 'Status' },
  okStatusV: { pt: 'Em processamento', en: 'Processing' },
  endText: {
    pt: 'A simulação termina aqui: nada foi contratado de verdade.',
    en: 'The simulation ends here: nothing was actually invested.',
  },
} satisfies Record<string, L>

export type Offer = {
  name: L
  rate: L
  index: L
  due: L
  min: L
  max: L
  unit: L
  minQty: L
  maxQty: L
  risk: L
  rating: L
  tag: L
  /** isento de imposto de renda para pessoas físicas */
  taxFree?: boolean
  fgc: boolean
  /** mínimo e preço unitário em centavos, para as contas da tela de valor */
  cents: { min: number; unit: number }
}

/** Saldo inventado do cliente da simulação, em centavos. */
export const balance = 800_000
export const offers: Offer[] = [
  {
    name: { pt: 'CDB BANCO FICTÍCIO A - MAR/2029', en: 'CDB FICTIONAL BANK A - MAR/2029' },
    rate: { pt: '108% CDI', en: '108% CDI' },
    index: { pt: 'Pós-fixado', en: 'Floating' },
    due: { pt: '12/03/2029', en: '12 Mar 2029' },
    min: { pt: 'R$ 500,00', en: 'R$500.00' },
    max: { pt: 'R$ 500.000,00', en: 'R$500,000.00' },
    unit: { pt: 'R$ 100,00', en: 'R$100.00' },
    minQty: { pt: '5', en: '5' },
    maxQty: { pt: '5.000', en: '5,000' },
    risk: { pt: 'baixo', en: 'low' },
    rating: { pt: 'AA (fictícia)', en: 'AA (fictional)' },
    tag: { pt: 'Cobertura FGC', en: 'FGC protection' },
    fgc: true,
    cents: { min: 50_000, unit: 10_000 },
  },
  {
    name: { pt: 'LCI BANCO FICTÍCIO B - JUN/2028', en: 'LCI FICTIONAL BANK B - JUN/2028' },
    rate: { pt: '10%', en: '10%' },
    index: { pt: 'Pré-fixado', en: 'Fixed' },
    due: { pt: '20/06/2028', en: '20 Jun 2028' },
    min: { pt: 'R$ 1.000,00', en: 'R$1,000.00' },
    max: { pt: 'R$ 300.000,00', en: 'R$300,000.00' },
    unit: { pt: 'R$ 100,00', en: 'R$100.00' },
    minQty: { pt: '10', en: '10' },
    maxQty: { pt: '3.000', en: '3,000' },
    risk: { pt: 'baixo', en: 'low' },
    rating: { pt: 'AA (fictícia)', en: 'AA (fictional)' },
    tag: { pt: 'Isento de IR', en: 'Income-tax free' },
    taxFree: true,
    fgc: true,
    cents: { min: 100_000, unit: 10_000 },
  },
  {
    name: { pt: 'CRA EMPRESA FICTÍCIA C - SET/2031', en: 'CRA FICTIONAL COMPANY C - SEP/2031' },
    rate: { pt: 'IPCA + 6%', en: 'IPCA + 6%' },
    index: { pt: 'Inflação', en: 'Inflation' },
    due: { pt: '15/09/2031', en: '15 Sep 2031' },
    min: { pt: 'R$ 2.000,00', en: 'R$2,000.00' },
    max: { pt: 'R$ 200.000,00', en: 'R$200,000.00' },
    unit: { pt: 'R$ 1.000,00', en: 'R$1,000.00' },
    minQty: { pt: '2', en: '2' },
    maxQty: { pt: '200', en: '200' },
    risk: { pt: 'médio', en: 'medium' },
    rating: { pt: 'BBB (fictícia)', en: 'BBB (fictional)' },
    tag: { pt: 'Isento de IR', en: 'Income-tax free' },
    taxFree: true,
    fgc: false,
    cents: { min: 200_000, unit: 100_000 },
  },
]

/** Termos do mercado brasileiro que aparecem no protótipo. */
export const glossary: [string, L][] = [
  ['CDB', { pt: 'Título emitido por um banco: você empresta dinheiro a ele e recebe juros.', en: 'A certificate of deposit: you lend money to a bank and earn interest.' }],
  ['LCI', { pt: 'Título de banco ligado ao crédito imobiliário, isento de imposto de renda para pessoas físicas.', en: 'A bank note backed by real-estate loans, income-tax free for individuals.' }],
  ['CRA', { pt: 'Título ligado a dívidas do agronegócio, também isento de imposto de renda para pessoas físicas. Não tem proteção do FGC.', en: 'A security backed by agribusiness debt, also income-tax free for individuals. Not covered by the FGC.' }],
  ['CDI', { pt: 'Taxa de referência da renda fixa. “108% CDI” rende 1,08 vez essa taxa.', en: 'Brazil’s benchmark rate for fixed income. “108% CDI” pays 1.08 times that rate.' }],
  ['IPCA', { pt: 'Índice oficial de inflação do Brasil. “IPCA + 6%” rende a inflação mais 6% ao ano.', en: 'Brazil’s official inflation index. “IPCA + 6%” pays inflation plus 6% a year.' }],
  ['FGC', { pt: 'Fundo que devolve o dinheiro, até um limite, se o banco quebrar.', en: 'The fund that pays savers back, up to a limit, if a bank fails.' }],
]

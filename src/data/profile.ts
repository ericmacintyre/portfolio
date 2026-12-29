// Tudo o que é dado pessoal do Eric fica aqui, num lugar só.
// Fonte: Behance (conteudo/behance/projetos.md), post do Healthy Creatives no LinkedIn
// (conteudo/linkedin/projeto.md) + contatos passados pelo Isaac.

import type { L } from '../i18n'

export const profile = {
  name: 'Eric Macintyre',
  fullName: 'Eric Macintyre',
  role: { pt: 'Product Designer', en: 'Product Designer' } satisfies L,
  city: { pt: 'São Paulo, Brasil', en: 'São Paulo, Brazil' } satisfies L,
  education: { pt: 'Design Gráfico · Belas Artes SP, 2025', en: 'Graphic Design · Belas Artes SP, 2025' } satisfies L,
  behanceSince: 2020,
  availability: {
    pt: ['freelance', 'tempo integral', 'remoto', 'relocação'],
    en: ['freelance', 'full-time', 'remote', 'relocation'],
  },
  toolGroups: [
    { label: { pt: 'Produto e UX', en: 'Product & UX' }, items: ['Figma', 'FigJam', 'Figma Make'] },
    { label: { pt: 'Conversacional e dados', en: 'Conversational & data' }, items: ['Blip', 'Databricks'] },
    { label: { pt: 'Marca e imagem', en: 'Brand & image' }, items: ['Illustrator', 'Photoshop'] },
    {
      label: { pt: 'Inteligência artificial', en: 'Artificial intelligence' },
      items: ['Claude', 'Claude Code', 'ChatGPT', 'Gemini', 'Midjourney', 'Adobe Firefly', 'Higgsfield', 'Kling'],
    },
  ],
  disciplines: {
    pt: ['product design', 'UX/UI', 'fluxos conversacionais', 'UX writing', 'identidade visual', 'rebranding', 'embalagem', 'logotipo', 'ícones', 'ilustração'],
    en: ['product design', 'UX/UI', 'conversational flows', 'UX writing', 'visual identity', 'rebranding', 'packaging', 'logotype', 'icons', 'illustration'],
  },

  // Agendamento (aba "Agendar conversa" do Contato). `endpoint` é a URL do Apps Script
  // publicado na conta do Eric; vazio, a aba vira sugestão de horário. Ver agenda/README.md.
  booking: {
    endpoint: 'https://script.google.com/macros/s/AKfycbzL5v4V8LvCWoYJJFcbuTV6Xh4K-EkuyuRsa_i1ox37i5NXFSGgf5w1ZNSZ6NZGhu1O/exec' as string,
    startHour: 9,
    endHour: 18,
    minutes: 30,
    leadHours: 4,
    horizonDays: 60,
  },

  contact: {
    email: 'oericmac@gmail.com',
    phoneDisplay: '+55 12 99748-9200',
    phoneHref: 'tel:+5512997489200',
    whatsapp: 'https://wa.me/5512997489200',
    linkedin: 'https://www.linkedin.com/in/eric-macintyre-61863b259/',
    behance: 'https://www.behance.net/ericmacintyre1',
    instagram: 'https://www.instagram.com/oericmac/',
    instagramHandle: '@oericmac',
  },
} as const

// Comentários deixados nos projetos do Behance (Tecinsoles, 27/02/2025).
export const testimonials = [
  {
    author: 'André Barbosa',
    date: '2025-02-27',
    project: 'tecinsoles',
    text: 'Projeto ótimo e com conceito impecável!',
    translation: 'Great project, with a flawless concept!',
  },
  {
    author: 'ADD Branding',
    date: '2025-02-27',
    project: 'tecinsoles',
    text: 'Lindo projeto',
    translation: 'Beautiful project',
  },
] as const

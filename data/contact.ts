import contact from './contact.json'

export const WHATSAPP_PHONE_NUMBER = contact.whatsappPhoneNumber

export type ContactAttribution = {
  page: string
  cta: string
}

// Somente artigos publicados podem se declarar como origem editorial em links da home.
const ALLOWED_BLOG_ORIGINS = new Set([
  'blog/como-melhorar-sua-produtividade',
  'blog/automacao-de-tarefas-repetitivas',
  'blog/cuidar-do-cliente-ou-do-negocio',
  'blog/atendimento-ia-alem-respostas-automaticas',
  'blog/como-automatizar-atendimento-whatsapp',
  'blog/agendamento-automatico-whatsapp',
  'blog/chatbot-ou-agente-de-ia-whatsapp',
  'blog/agenda-para-salao-de-beleza',
  'blog/como-treinar-ia-atendimento-empresa',
  'blog/como-evitar-conflitos-agendamento',
  'blog/quanto-custa-automatizar-atendimento',
  'blog/calculadora-retorno-automacao',
  'blog/modelo-de-preco-techway',
  'blog/etiquetas-whatsapp-business',
  'blog/como-recuperar-clientes-whatsapp',
  'blog/teste-cliente-oculto-atendimento-whatsapp',
])

export const isKnownBlogOrigin = (value: string): boolean => ALLOWED_BLOG_ORIGINS.has(value)

const normalizeContactCode = (value: string): string =>
  value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9/-]+/g, '-')
    .replace(/-{2,}/g, '-')
    .replace(/^[-/]+|[-/]+$/g, '')
    .slice(0, 100) || 'desconhecida'

export const getContactPage = (asPath: string): string => {
  const url = new URL(asPath || '/', 'https://techway.one')
  const path = url.pathname.replace(/\/+$/, '') || '/'

  if (path === '/') {
    const origem = url.searchParams.get('origem')
    return origem && ALLOWED_BLOG_ORIGINS.has(origem) ? origem : 'home'
  }

  return normalizeContactCode(path)
}

export const getContactAttribution = ({ page, cta }: ContactAttribution): ContactAttribution => ({
  page: normalizeContactCode(page),
  cta: normalizeContactCode(cta),
})

export const getAttributedWhatsAppMessage = (
  message: string,
  attribution?: ContactAttribution,
): string => {
  const cleanMessage = message.trim()
  if (!attribution) return cleanMessage

  const { page, cta } = getContactAttribution(attribution)
  return `${cleanMessage}\n\nOrigem: ${page} | CTA: ${cta}`
}

export const getWhatsAppUrl = (message: string, attribution?: ContactAttribution): string =>
  `https://wa.me/${WHATSAPP_PHONE_NUMBER}?text=${encodeURIComponent(getAttributedWhatsAppMessage(message, attribution))}`

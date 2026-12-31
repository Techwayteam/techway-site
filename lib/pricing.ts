// Modelo comercial aprovado: valores em centavos para evitar erros de arredondamento.
// A simulação não consulta o sistema de cobrança.
export const PRICING = { connection: 5000, attendance: 90, booking: 50, setup: 0 } as const
export const brl = (cents: number) => new Intl.NumberFormat('pt-BR', {
  style: 'currency', currency: 'BRL',
}).format(cents / 100)

export const pricingFAQ =
  'Nas condições comerciais atuais, a implantação não tem custo. O modelo da Techway combina R$ 50 por conexão de WhatsApp por mês, R$ 0,90 por atendimento qualificado (uma vez por cliente no dia) e R$ 0,50 por novo agendamento efetuado pelo atendente de IA com o cliente. Você não paga por mensagem. O valor mensal varia conforme o uso.'

export function estimatePrice(connections: number, attendances: number, bookings: number) {
  const connection = connections * PRICING.connection
  const attendance = attendances * PRICING.attendance
  const booking = bookings * PRICING.booking
  return { connection, attendance, booking, total: connection + attendance + booking }
}

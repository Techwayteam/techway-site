import Link from "next/link"
import { ArrowRight, Cable, CalendarCheck2, CheckCircle2, MessageCircleMore, Calculator } from "lucide-react"
import { brl, PRICING, estimatePrice } from "../lib/pricing"
import WhatsAppLink from "./WhatsAppLink"

const units = [
  { title: "Conexão", icon: Cable, amount: PRICING.connection, unit: "por WhatsApp / mês", description: "Conecta o número da empresa para seu atendente conversar com os clientes." },
  { title: "Atendimento", icon: MessageCircleMore, amount: PRICING.attendance, unit: "por atendimento qualificado", description: "Uma vez por cliente no dia: quando a conversa avança em duas trocas com a IA ou gera uma nova reserva. Não é por mensagem." },
  { title: "Agendamento", icon: CalendarCheck2, amount: PRICING.booking, unit: "por nova reserva efetivada", description: "Somente quando o atendente de IA cria uma nova reserva no atendimento ao cliente." },
]

const volumes = [{a:50,b:10},{a:100,b:30},{a:200,b:60}]

export default function PricingSection({ page }: { page: string }) {
  return (
    <section id="precos" className="tw-pricing scroll-mt-24" aria-labelledby="precos-title">
      <div className="mx-auto max-w-6xl px-4 py-16 md:py-24">
        <div className="tw-price-heading">
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.16em] text-blue-700">Um modelo simples</p>
            <h2 id="precos-title" className="mt-4 max-w-[780px] text-3xl font-extrabold leading-[1.12] tracking-tight text-[#102047] md:text-5xl">
              Invista no atendimento.<br className="hidden sm:block" /> <span className="text-[#1457f5]">Cresça no seu ritmo.</span>
            </h2>
            <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-600 md:text-lg">
              Seu atendente e o Tech trabalham juntos para cuidar das conversas e da gestão do atendimento. O valor mensal acompanha o uso do seu negócio, sem cobrança por mensagem.
            </p>
          </div>
          <div className="tw-price-setup">
            <CheckCircle2 className="h-6 w-6 text-blue-600" aria-hidden="true" />
            <span><strong>Implantação sem custo</strong><small>Nas condições comerciais atuais.</small></span>
          </div>
        </div>

        <div className="tw-price-formula" aria-label="Três componentes do valor mensal">
          {units.map(({title, icon: Icon, amount, unit, description}, index) => (
            <div className="tw-price-unit" key={title}>
              <div className="tw-price-icon"><Icon aria-hidden="true" size={25} strokeWidth={1.9}/></div>
              <p className="tw-price-unit-title">{title}</p>
              <p className="tw-price-value">{brl(amount)}</p>
              <p className="tw-price-measure">{unit}</p>
              <p className="tw-price-description">{description}</p>
              {index !== units.length-1 && <span className="tw-price-plus" aria-hidden="true">+</span>}
            </div>
          ))}
        </div>

        <div className="tw-price-support">
          <CheckCircle2 aria-hidden="true" className="h-5 w-5 flex-none text-blue-600"/>
          <p><strong>O Tech, os lembretes e as retomadas automáticas não têm cobrança avulsa.</strong> Consultas, remarcações, cancelamentos e agendamentos feitos pela equipe também não geram tarifa de nova reserva.</p>
        </div>

        <div className="tw-price-examples">
          <div className="tw-price-example-copy">
            <p className="text-xs font-bold uppercase tracking-[0.17em] text-blue-200">Na prática</p>
            <h3 className="mt-2 text-2xl font-bold leading-tight">Quanto seria por mês?</h3>
            <p className="mt-3 text-sm leading-relaxed text-blue-100">Três cenários ilustrativos, considerando uma conexão e os volumes mensais indicados. O total real depende do uso.</p>
          </div>
          <div className="tw-price-example-grid">
            {volumes.map(({a,b})=>(
              <div className="tw-price-example" key={a}>
                <p><strong>{a}</strong> atendimentos</p>
                <p><strong>{b}</strong> novas reservas</p>
                <div className="tw-price-example-result" data-testid={'pricing-scenario-'+a}>{brl(estimatePrice(1,a,b).total)}</div>
                <small>estimativa mensal</small>
              </div>
            ))}
          </div>
        </div>

        <div className="tw-price-footer">
          <div className="tw-price-links">
            <Link href="/blog/calculadora-retorno-automacao" className="tw-price-sim"><Calculator size={18} aria-hidden="true"/> Simular meu investimento <ArrowRight size={17} aria-hidden="true"/></Link>
            <Link href="/blog/modelo-de-preco-techway" className="font-bold text-blue-700 underline underline-offset-4">Entenda o modelo em detalhe</Link>
          </div>
          <WhatsAppLink message="Olá! Quero conhecer o atendimento da Techway e entender o investimento para minha empresa." page={page} cta="precos" className="tw-btn tw-btn-outline">Vamos conversar? <ArrowRight className="h-4 w-4" aria-hidden="true"/></WhatsAppLink>
        </div>
        <p className="mt-5 text-xs leading-relaxed text-slate-500">Modelo comercial atual; valores estimados, não uma fatura. Novos projetos ou integrações fora do escopo são avaliados com você.</p>
      </div>
    </section>
  )
}

import { CalendarClock, Check, ClipboardList, ContactRound, MessageCircle, RefreshCw, UserRound, ChartNoAxesCombined, ShieldCheck } from "lucide-react"

const attendants = [
  { name: "Luluzinha", niche: "Salão Lu Galdino", note: "Em operação", image: "/illustrations/agentes/luluzinha.jpg", example: false },
  { name: "Bento", niche: "Gastronomia", note: "Exemplo ilustrativo", image: "/illustrations/agentes/bento-referencia.webp", example: true },
  { name: "Clara", niche: "Saúde e bem-estar", note: "Exemplo ilustrativo", image: "/illustrations/agentes/clara-referencia.webp", example: true },
]

const customerTasks = [
  { Icon: MessageCircle, title: "Responde e entende pedidos", text: "Usa os dados do negócio para esclarecer dúvidas e coletar informações." },
  { Icon: CalendarClock, title: "Cuida dos agendamentos", text: "Consulta, marca, remarca e cancela. Confirmações e lembretes quando habilitados." },
  { Icon: RefreshCw, title: "Retoma conversas", text: "Faz follow-up em momentos configurados, quando faz sentido." },
  { Icon: UserRound, title: "Encaminha exceções", text: "Passa o atendimento com contexto quando a situação exige uma pessoa." },
]

const managementTasks = [
  { Icon: ContactRound, title: "Consulta informações dos clientes", text: "Encontre cadastros e contexto de atendimentos sem procurar conversa por conversa." },
  { Icon: CalendarClock, title: "Ajuda a gerenciar a agenda", text: "Consulte compromissos, marque, remaneje e cancele horários conforme as permissões." },
  { Icon: ChartNoAxesCombined, title: "Acompanha a operação", text: "Receba parciais e consolidados do dia, com os indicadores de atendimento configurados." },
  { Icon: ClipboardList, title: "Organiza as decisões", text: "Receba encaminhamentos com contexto e assuma conversas quando precisar." },
]

function TaskList({ tasks }: { tasks: typeof customerTasks }) {
  return (
    <ul className="mt-7 grid gap-5 sm:grid-cols-2">
      {tasks.map(({ Icon, title, text }) => (
        <li key={title} className="flex items-start gap-3 min-w-0">
          <span className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-blue-50 text-blue-700">
            <Icon className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <h4 className="font-bold leading-snug text-[#102047]">{title}</h4>
            <p className="mt-1 text-sm leading-relaxed text-slate-600">{text}</p>
          </div>
        </li>
      ))}
    </ul>
  )
}

export default function AgentRoles() {
  return (
    <div className="mt-10 space-y-7">
      <article className="rounded-[28px] border border-blue-100 bg-white p-6 shadow-sm md:p-9">
        <div className="grid gap-9 lg:grid-cols-[1.15fr_0.85fr] lg:items-center">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full bg-blue-50 px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-blue-800">
              <MessageCircle className="h-4 w-4" aria-hidden="true" /> Fala com seus clientes
            </p>
            <h3 className="mt-4 text-3xl font-extrabold leading-tight text-[#102047] md:text-4xl">Seu atendente. <span className="text-blue-700">A cara do seu negócio.</span></h3>
            <p className="mt-4 leading-relaxed text-slate-600">Nome, aparência, jeito de conversar, informações e regras: configuramos seu atendente de IA para refletir a realidade da sua empresa.</p>
            <TaskList tasks={customerTasks} />
          </div>
          <div className="rounded-3xl bg-[#f2f6ff] p-4 sm:p-5">
            <p className="text-center text-xs font-bold uppercase tracking-wider text-blue-800">Cada negócio, uma personalidade</p>
            <div className="mt-5 grid grid-cols-3 gap-2 sm:gap-3">
              {attendants.map(person => (
                <figure key={person.name} className="min-w-0">
                  <div className="aspect-square overflow-hidden rounded-2xl border-2 border-white bg-white shadow-sm">
                    {person.example ? (
                      <div role="img" aria-label={`Retrato ilustrativo de ${person.name}`} className="h-full w-full bg-no-repeat" style={{ backgroundImage: `url(${person.image})`, backgroundSize: "244% auto", backgroundPosition: "13% 56%" }} />
                    ) : (
                      <img src={person.image} alt="Retrato oficial da Luluzinha" width={700} height={700} loading="lazy" className="h-full w-full object-cover" />
                    )}
                  </div>
                  <figcaption className="mt-3 text-center">
                    <p className="text-sm font-extrabold text-[#102047] sm:text-base">{person.name}</p>
                    <p className="mt-0.5 text-xs leading-snug text-slate-600">{person.niche}</p>
                    <p className={`mt-2 text-[10px] font-semibold leading-tight ${person.example ? "text-slate-600" : "text-green-700"}`}>{person.note}</p>
                  </figcaption>
                </figure>
              ))}
            </div>
            <p className="mt-5 text-center text-xs leading-relaxed text-slate-600">Luluzinha atende no salão. Bento e Clara são exemplos de como seu atendente pode ter uma identidade própria.</p>
          </div>
        </div>
      </article>
      <article className="rounded-[28px] border border-blue-100 bg-gradient-to-br from-[#f2f6ff] to-white p-6 shadow-sm md:p-9">
        <div className="grid gap-8 lg:grid-cols-[0.45fr_1fr] lg:items-center">
          <figure className="mx-auto w-full max-w-[270px] lg:max-w-none">
            <div className="overflow-hidden rounded-[24px] border-4 border-white bg-white shadow-md">
              <img src="/illustrations/agentes/tech.webp" alt="Tech, personagem oficial da Techway, com headset e tablet" width={700} height={700} loading="lazy" className="aspect-square w-full object-cover" />
            </div>
            <figcaption className="mt-3 text-center">
              <p className="text-xl font-extrabold text-[#102047]">Tech</p>
              <p className="text-xs font-semibold text-blue-800">Gestor de atendimento</p>
            </figcaption>
          </figure>
          <div>
            <p className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-blue-800">
              <ShieldCheck className="h-4 w-4" aria-hidden="true" /> Fala com você
            </p>
            <h3 className="mt-4 text-3xl font-extrabold leading-tight text-[#102047] md:text-4xl">Conheça o Tech. <span className="text-blue-700">Seu gestor de atendimento.</span></h3>
            <p className="mt-4 leading-relaxed text-slate-600">Enquanto seu atendente cuida dos clientes, o Tech ajuda você a acompanhar e gerir o atendimento pelo WhatsApp administrativo.</p>
            <TaskList tasks={managementTasks} />
          </div>
        </div>
      </article>
      <div className="flex items-start gap-3 rounded-2xl border border-blue-100 bg-blue-50/70 px-5 py-4 sm:items-center">
        <Check className="mt-0.5 h-5 w-5 shrink-0 text-blue-700" aria-hidden="true" />
        <p className="text-sm leading-relaxed text-slate-700"><strong className="text-[#102047]">Duas funções. Os mesmos dados da empresa.</strong> Seu cliente conversa com seu atendente; você conversa com o Tech. Tudo respeita suas regras, configurações e permissões.</p>
      </div>
    </div>
  )
}

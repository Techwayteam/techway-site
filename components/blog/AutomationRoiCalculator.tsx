import Link from 'next/link';
import { useState } from 'react';
import { brl, estimatePrice, PRICING } from '../../lib/pricing';

const usageFields = [
  { key: 'connections', label: 'Conexões de WhatsApp', initial: '1', max: 10000, min: 1, step: '1', hint: 'Números de WhatsApp conectados.' },
  { key: 'attendances', label: 'Atendimentos qualificados por mês', initial: '100', max: 10000000, min: 0, step: '1', hint: 'Conte cada cliente apenas uma vez por dia quando a conversa qualificar.' },
  { key: 'bookings', label: 'Novos agendamentos da IA por mês', initial: '30', max: 10000000, min: 0, step: '1', hint: 'Apenas novas reservas no atendimento ao cliente.' },
] as const;
const benefitFields = [
  { key: 'resolved', label: 'Atendimentos que poupam tempo (%)', initial: '100', max: 100, min: 0, step: '0.1', hint: 'Estime a parcela com ganho de tempo líquido.' },
  { key: 'minutes', label: 'Minutos poupados por atendimento', initial: '6', max: 1440, min: 0, step: '0.1', hint: 'Desconte a revisão humana que ainda será necessária.' },
  { key: 'hourly', label: 'Valor de uma hora de trabalho (R$)', initial: '30', max: 1000000, min: 0, step: '0.01', hint: 'Use seu próprio custo de tempo, não faturamento por hora.' },
] as const;
const fields = [...usageFields, ...benefitFields];
type Key = typeof fields[number]['key'];
type Values = Record<Key, string>;
const defaults = Object.fromEntries(fields.map(f => [f.key, f.initial])) as Values;
const decimal = new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const money = (n: number) => brl(Math.round(n * 100));
const scenarios = [
  { attendances: 50, bookings: 10 },
  { attendances: 100, bookings: 30 },
  { attendances: 200, bookings: 60 },
];

export default function AutomationRoiCalculator() {
  const [values, setValues] = useState<Values>({ ...defaults });
  const n = (key: Key) => Number(values[key]);
  const fieldInvalid = (f: typeof fields[number]) => values[f.key].trim() === '' || !Number.isFinite(n(f.key)) || n(f.key) < f.min || n(f.key) > f.max || (f.step === '1' && !Number.isInteger(n(f.key)));
  const usageInvalid = usageFields.some(fieldInvalid) || (n('attendances') === 0 && n('bookings') > 0);
  const benefitInvalid = benefitFields.some(fieldInvalid);
  const pricing = estimatePrice(n('connections'), n('attendances'), n('bookings'));
  const monthly = pricing.total / 100;
  const hours = n('attendances') * n('resolved') / 100 * n('minutes') / 60;
  const value = hours * n('hourly');
  const balance = value - monthly;
  const cost = 12 * monthly;
  const year = 12 * balance;
  const result = [
    { key: 'hours', label: 'Horas liberadas por mês', text: decimal.format(hours) + ' h' },
    { key: 'value', label: 'Valor mensal do tempo', text: money(value) },
    { key: 'balance', label: 'Saldo econômico mensal', text: money(balance) },
    { key: 'year', label: 'Saldo em 12 meses', text: money(year) },
    { key: 'percent', label: 'ROI em 12 meses', text: decimal.format(year / cost * 100) + '%' },
    { key: 'payback', label: 'Implantação', text: 'Sem custo' },
  ];
  const renderField = (f: typeof fields[number]) => (
    <label key={f.key} className="block min-w-0 text-sm font-semibold text-slate-700">
      {f.label}
      <input className="mt-2 block w-full min-w-0 rounded-xl border border-slate-300 bg-white p-3 font-semibold text-slate-900 focus-visible:ring-2 focus-visible:ring-blue-600" type="number" min={f.min} max={f.max} step={f.step} value={values[f.key]} onChange={e => setValues(old => ({ ...old, [f.key]: e.target.value }))} aria-invalid={fieldInvalid(f) || undefined}/>
      <span className="mt-1.5 block text-xs font-normal leading-relaxed text-slate-500">{f.hint}</span>
    </label>
  );
  return (
    <div id="simulador" className="my-8 rounded-3xl border border-blue-100 bg-[#f2f6ff] p-4 sm:p-7" aria-label="Calculadora de investimento e retorno da Techway">
      <p className="text-xs font-extrabold uppercase tracking-widest text-blue-700">Simulador Techway</p>
      <p className="mt-2 text-xl font-bold text-[#102047]">Quanto custaria na minha empresa?</p>
      <p className="mt-2 text-sm leading-relaxed text-slate-600">Escolha um cenário ou ajuste o uso mensal. Valores iniciais ilustrativos.</p>
      <div className="mt-4 flex flex-wrap gap-2" aria-label="Cenários com uma conexão">
        {scenarios.map(s => <button type="button" key={s.attendances} className="rounded-full border border-blue-200 bg-white px-3 py-2 text-xs font-bold text-blue-800 hover:bg-blue-100 focus-visible:ring-2 focus-visible:ring-blue-600" onClick={() => setValues(old=>({...old, connections:'1', attendances:String(s.attendances), bookings:String(s.bookings)}))}>{s.attendances} atend. / {s.bookings} reservas</button>)}
      </div>
      <div className="mt-5 grid gap-4 sm:grid-cols-3">
        {usageFields.map(renderField)}
      </div>
      <div className="mt-5 rounded-2xl bg-[#102047] p-5 text-white sm:p-6" aria-live="polite">
        {usageInvalid ? <p data-testid="roi-invalid" className="text-sm text-white">Informe uma ou mais conexões e quantidades inteiras não negativas. Uma nova reserva da IA também qualifica o atendimento daquele cliente no dia.</p> :
          <>
            <p className="text-sm font-semibold text-blue-200">Investimento mensal estimado</p>
            <p data-testid="roi-monthly" className="mt-1 break-words text-4xl font-extrabold tracking-tight text-white">{brl(pricing.total)}</p>
            <dl className="mt-4 space-y-2 border-t border-blue-300/30 pt-4 text-sm">
              <div className="flex flex-wrap justify-between gap-x-3"><dt>{n('connections')} × {brl(PRICING.connection)} conexão</dt><dd>{brl(pricing.connection)}</dd></div>
              <div className="flex flex-wrap justify-between gap-x-3"><dt>{n('attendances')} × {brl(PRICING.attendance)} atendimento</dt><dd>{brl(pricing.attendance)}</dd></div>
              <div className="flex flex-wrap justify-between gap-x-3"><dt>{n('bookings')} × {brl(PRICING.booking)} nova reserva</dt><dd>{brl(pricing.booking)}</dd></div>
              <div className="flex flex-wrap justify-between gap-x-3 border-t border-blue-300/30 pt-3 text-blue-200"><dt>Implantação nas condições atuais</dt><dd>{brl(PRICING.setup)}</dd></div>
            </dl>
          </>
        }
      </div>
      <p className="mt-3 text-xs leading-relaxed text-slate-600">Estimativa do modelo comercial atual. Não é uma fatura. <Link href="/blog/modelo-de-preco-techway" className="font-bold text-blue-700 underline">Veja quando cada item entra na conta.</Link></p>
      <p className="mt-8 text-xl font-bold text-[#102047]">E se eu recuperar esse tempo?</p>
      <p className="mt-2 text-sm leading-relaxed text-slate-600">Estime o ganho de capacidade da sua equipe com a automação.</p>
      <div className="mt-5 grid gap-4 sm:grid-cols-3">
        {benefitFields.map(renderField)}
      </div>
      <div className="mt-5" aria-live="polite">
        {usageInvalid ? null : benefitInvalid ? <p data-testid="roi-invalid" className="text-sm text-red-700">Preencha os valores de tempo e hora. O percentual deve estar entre 0 e 100.</p> :
          <dl className="grid gap-3 sm:grid-cols-2">
            {result.map(item => <div key={item.key} className="min-w-0 rounded-xl border border-slate-200 bg-white p-4"><dt className="text-sm text-slate-600">{item.label}</dt><dd data-testid={'roi-' + item.key} className="mt-1 break-words text-lg font-semibold text-slate-900">{item.text}</dd></div>)}
          </dl>}
      </div>
      <button type="button" className="mt-5 rounded-xl border border-blue-700 px-4 py-2 text-sm font-semibold text-blue-700 hover:bg-blue-100 focus-visible:ring-2 focus-visible:ring-blue-600" onClick={() => setValues({...defaults})}>Restaurar exemplo</button>
      <p className="mt-4 text-sm leading-relaxed text-slate-600">Benefício econômico estimado, não garantia de economia, lucro ou receita. Considera uso constante, sem custos externos adicionais. Os dados da simulação ficam no navegador.</p>
    </div>
  );
}

const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const posts = require('../data/blogPosts.json');

const html = fs.readFileSync(path.resolve(__dirname, '../out/index.html'), 'utf8');
const main = html.split('<main')[1]?.split('</main>')[0] || '';
assert(main, 'A home exportada deve conter <main>');
const readable = main.replace(/<script\b[^>]*>[\s\S]*?<\/script>/g, ' ')
  .replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&')
  .replace(/&quot;/g, '"').replace(/&#x27;|&#39;/g, "'")
  .replace(/\s+/g, ' ').trim();

const required = [
  'Seu atendimento acompanha o crescimento do seu negócio.',
  'Seu WhatsApp chama. Você nem sempre pode parar para responder.',
  'Feito para pequenos negócios',
  'Implantação sem custo',
  'Entenda o modelo em detalhe',
  'Simular meu investimento',
  'Começamos pelo atendimento que mais toma o seu tempo.',
  'O atendimento é só o começo.',
  'Hoje, começamos pelo atendimento e pela agenda no WhatsApp.',
  'Seu negócio cresce. A Techway cresce junto com você.',
  'Se o seu negócio cresce, a Techway cresce junto.',
  'Avaliamos juntos',
  'Agendamentos disponíveis',
  'Atendimento e agendamentos pelo WhatsApp já podem ser contratados.',
  'Da primeira mensagem ao horário marcado.',
  'Funcionário digital em ação',
  'Simulação visual com dados fictícios.',
  'Empresa Exemplo',
  'Entenda como funcionam o atendimento e os agendamentos',
  'Os horários e a reserva mostrados são apenas exemplos',
];
for (const phrase of required) {
  assert(readable.includes(phrase), 'Trecho ausente na home exportada: ' + phrase);
}
// As mensagens aparecem por estado do React, portanto não constam no HTML inicial.
const demoSource = fs.readFileSync(path.resolve(__dirname, '../components/WhatsAppDemo.tsx'), 'utf8');
assert(demoSource.includes('Agendamento ilustrativo'), 'A confirmação animada deve ser identificada como exemplo');
assert(demoSource.includes('data-from={message.from}'), 'A demo precisa diferenciar os lados da conversa');
assert(demoSource.includes('prefers-reduced-motion: reduce'), 'A demo deve respeitar acessibilidade de movimento');
assert(!readable.includes('Agendamentos estão em desenvolvimento'), 'Oferta antiga da agenda não pode voltar');
assert(!readable.includes('O agendamento autônomo pelos clientes ainda não está liberado como oferta padrão'), 'Oferta aprovada não pode ser descrita como indisponível');
assert(!readable.includes('Early Access'), 'Programa antigo não deve aparecer na oferta');
assert(!readable.includes('Follow-up automático não integra a oferta atual'), 'FAQ não pode contradizer a oferta atual');
assert(readable.includes('Retoma conversas') && readable.includes('Seu gestor de atendimento.') && readable.includes('Exemplo ilustrativo') && readable.includes('Duas funções. Os mesmos dados da empresa.'), 'Capacidades atuais ausentes');
assert(!readable.includes('Já faz agendamentos e follow-up?'), 'FAQ antiga não pode voltar');
assert(!readable.includes('Atendimento da Empresa Exemplo'), 'Card antigo de chat estático não pode voltar');
assert(!readable.includes('Outros funcionários digitais fazem parte da nossa visão de futuro'), 'Promessa genérica de módulos futuros não pode voltar');
assert(readable.includes('Ideias e sugestões não são promessas de desenvolvimento.'), 'Evolução não deve prometer funcionalidades sem avaliação');
assert.equal((main.match(/<h1\b/g) || []).length, 1, 'A home precisa de um único H1');
assert(html.includes('href="/atendimento-agendamentos-whatsapp"'), "Link contextual da oferta ausente");
for (const id of ['hero', 'solucoes', 'exemplo', 'como-funciona', 'limites', 'early-access', 'precos', 'faq', 'visao', 'contato']) {
  assert(html.includes('id="' + id + '"'), 'Âncora ausente: #' + id);
}
assert(readable.indexOf('O atendimento é só o começo.') < readable.indexOf('Seu negócio tem planos. Vamos abrir espaço para eles?'),
  'A visão deve anteceder o convite comercial final');
for (const name of ['luluzinha.jpg', 'tech.webp']) {
  const file = path.resolve(__dirname, '../out/illustrations/agentes', name);
  assert(fs.existsSync(file), 'Avatar oficial ausente no export: ' + name);
  const bytes = fs.readFileSync(file);
  assert(bytes.length > 1000 && (name.endsWith('.jpg')
    ? bytes[0] === 255 && bytes[1] === 216
    : bytes.toString('ascii', 0, 4) === 'RIFF' && bytes.toString('ascii', 8, 12) === 'WEBP'),
    'Avatar ausente ou corrompido: ' + name);
}

// Contrato D040: artigo educativo anterior preservado e publicação comercial separada.
const costGuide = posts.find(p=>p.slug==='quanto-custa-automatizar-atendimento');
assert.equal(crypto.createHash('sha256').update(JSON.stringify(costGuide)).digest('hex'), 'c6784926d6db3dec09fc93e1ea17e8a4fca296e53759682bed5d32d8c9f7fd0b', 'O guia educativo original é intocável nesta entrega');
for (const route of ['index.html','atendimento-agendamentos-whatsapp.html']) {
  const page = fs.readFileSync(path.resolve(__dirname, '../out',route),'utf8');
  const pricing = page.split('id="precos"')[1]?.split('</section>')[0] || '';
  assert(pricing, 'Seção modelo comercial ausente: '+route);
  for(const price of ['50,00','0,90','0,50','100,00','155,00','260,00']) assert(pricing.includes(price),'Valor aprovado ausente: '+price);
  assert(pricing.includes('Implantação sem custo')&&pricing.includes('Nas condições comerciais atuais.'),'Condição comercial atual ausente');
  assert(pricing.includes('/blog/modelo-de-preco-techway')&&pricing.includes('/blog/calculadora-retorno-automacao'),'Jornada comercial incompleta');
}
console.log('Copy comercial aprovada: atendimento/agendamento, demo animada ilustrativa, crescimento conjunto, CTA e âncoras.');

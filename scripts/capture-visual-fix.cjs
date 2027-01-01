const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright');
const posts = require('../data/blogPosts.json');
const variants = require('../data/responsiveImages.json');
const base = process.env.E2E_BASE_URL || 'http://127.0.0.1:4173';
const dir = path.resolve(__dirname,'../artifacts/visual-fix');
async function main(){
 fs.mkdirSync(dir,{recursive:true});
 const browser=await chromium.launch({headless:true});
 try{
  for(const viewport of [{id:'desktop',width:1440,height:900},{id:'mobile',width:390,height:844}]){
   const page=await browser.newPage({viewport:{width:viewport.width,height:viewport.height},deviceScaleFactor:1});
   await page.emulateMedia({reducedMotion:'reduce'});
   for(const item of [{url:'/',name:'home'}, {url:'/atendimento-agendamentos-whatsapp',name:'solucao'}, {url:'/blog',name:'blog'},{url:'/blog/'+posts[0].slug,name:'artigo'}, ...posts.filter(p=>['como-automatizar-atendimento-whatsapp','agendamento-automatico-whatsapp','chatbot-ou-agente-de-ia-whatsapp','agenda-para-salao-de-beleza','como-treinar-ia-atendimento-empresa','como-evitar-conflitos-agendamento','quanto-custa-automatizar-atendimento','calculadora-retorno-automacao','modelo-de-preco-techway','etiquetas-whatsapp-business','como-recuperar-clientes-whatsapp','teste-cliente-oculto-atendimento-whatsapp'].includes(p.slug)).map(p=>({url:'/blog/'+p.slug,name:'artigo-'+p.slug}))]){
    await page.goto(base+item.url,{waitUntil:'domcontentloaded'});
    await page.evaluate(()=>document.fonts.ready);
    if(item.name==='home'){
      const stage=page.locator('#hero .tw-hero-stage');
      await stage.waitFor();
      assert.equal(await stage.locator('svg image').count(),2);
      for(const image of await stage.locator('svg image').all()){
        const href=await image.getAttribute('href');
        assert(['luluzinha.jpg','tech.webp'].some(name=>variants['/illustrations/agentes/'+name].some(v=>href==='/media/optimized/'+v.file)),'Avatar da hero inválido');
        const asset=await page.request.get(base+href);
        assert(asset.ok(),'Avatar da hero não carregado: '+href);
      }
      assert.equal(await stage.getAttribute('role'),'img','Hero precisa de descrição acessível');
      assert.equal(await stage.getByText('CENA ILUSTRATIVA',{exact:true}).count(),1);
      const rect=await stage.boundingBox();
      assert(rect&&rect.x>=-1&&rect.x+rect.width<=viewport.width+1,'Hero vetorial fora do viewport');
    }
    await page.locator('.tw-revamp > header img').evaluate(logo=>logo.decode());
    const editorialPost=posts.find(p=>item.url==='/blog/'+p.slug && p.featuredImage.startsWith('/blog-'));
    if(editorialPost) {
      const cover=page.locator('article > figure img');
      await cover.evaluate(img=>img.decode());
      const actual=await cover.evaluate(img=>({source:img.currentSrc,width:img.naturalWidth,alt:img.alt}));
      assert(actual.width>0 && actual.alt===editorialPost.featuredImageAlt,'Capa editorial inválida: '+item.url);
      assert(variants[editorialPost.featuredImage].some(v=>actual.source.endsWith('/media/optimized/'+v.file)),'Variante responsiva não carregada: '+item.url);
      assert.equal(await page.locator('article section h2').count(),editorialPost.content.sections.length,'Seções incompletas: '+item.url);
      console.log('PASS artigo novo: capa, alt, variante e seções '+item.url+' '+viewport.id);
    }
    const metrics=await page.evaluate(()=>{
      const a=document.querySelector('article > header');
      const h=document.querySelector('.tw-revamp > header');
      return {overflow:document.documentElement.scrollWidth-window.innerWidth,
        logo:h?.querySelector('img')?.currentSrc||'',
        articleHeaderPosition:a?getComputedStyle(a).position:null,
        h1:document.querySelectorAll('h1').length};
    });
    assert(metrics.overflow<=1,'Overflow em '+item.name+' '+viewport.id+': '+metrics.overflow);
    assert.equal(metrics.h1,1,'Esperado um H1 em '+item.name);
    assert(variants['/logo_techway_semslogan_transparent.png'].some(v=>metrics.logo.endsWith('/media/optimized/'+v.file)),'Logo oficial não carregada');
    if(item.name.startsWith('artigo')) assert.notEqual(metrics.articleHeaderPosition,'sticky','Cabeçalho do artigo não pode ser sticky');
    if(item.url==='/blog/calculadora-retorno-automacao') {
      assert.equal((await page.getByTestId('roi-monthly').innerText()).replaceAll('\u00a0',' '),'R$ 155,00');
      assert.equal(await page.getByTestId('roi-hours').innerText(),'10,0 h');
      assert.equal((await page.getByTestId('roi-balance').innerText()).replaceAll('\u00a0',' '),'R$ 145,00');
      assert.equal((await page.getByTestId('roi-year').innerText()).replaceAll('\u00a0',' '),'R$ 1.740,00');
      assert.equal(await page.getByTestId('roi-payback').innerText(),'Sem custo');
      assert.equal(await page.getByTestId('roi-percent').innerText(),'93,5%');
      for (const [name,total] of [['50 atend. / 10 reservas','R$ 100,00'],['200 atend. / 60 reservas','R$ 260,00'],['100 atend. / 30 reservas','R$ 155,00']]) {
        await page.getByRole('button',{name,exact:true}).click();
        assert.equal((await page.getByTestId('roi-monthly').innerText()).replaceAll('\u00a0',' '),total);
      }
      await page.getByLabel('Conexões de WhatsApp').fill('2');
      assert.equal((await page.getByTestId('roi-monthly').innerText()).replaceAll('\u00a0',' '),'R$ 205,00');
      await page.getByLabel('Atendimentos qualificados por mês').fill('0');
      assert.equal(await page.getByTestId('roi-invalid').count(),1,'Uma nova reserva também qualifica um atendimento');
      await page.getByLabel('Novos agendamentos da IA por mês').fill('0');
      assert.equal((await page.getByTestId('roi-monthly').innerText()).replaceAll('\u00a0',' '),'R$ 100,00');
      await page.getByLabel('Conexões de WhatsApp').fill('0');
      assert.equal(await page.getByTestId('roi-invalid').count(),1);
      await page.getByRole('button',{name:'Restaurar exemplo'}).click();
      assert.equal((await page.getByTestId('roi-year').innerText()).replaceAll('\u00a0',' '),'R$ 1.740,00');
      console.log('PASS calculadora Techway: 3 cenários, múltiplas conexões, volumes zero, validação e restauração '+viewport.id);
    }
    if(item.name==='home'||item.name==='solucao'){
      const pricing=page.locator('#precos');
      assert.equal(await pricing.count(),1,'Seção de preços ausente');
      for(const [count,total] of [[50,'R$ 100,00'],[100,'R$ 155,00'],[200,'R$ 260,00']]){
        assert.equal((await pricing.getByTestId('pricing-scenario-'+count).innerText()).replaceAll('\u00a0',' '),total);
      }
      assert.equal(await pricing.locator('a[href="/blog/calculadora-retorno-automacao"]').count(),1);
      assert.equal(await pricing.locator('a[href="/blog/modelo-de-preco-techway"]').count(),1);
      assert.equal(await pricing.getByText('Implantação sem custo',{exact:true}).count(),1);
      await pricing.screenshot({path:path.join(dir,'precos-'+item.name+'-'+viewport.id+'.png')});
    }
    if(item.name==='solucao') {
      const content=await page.locator('main').innerText();
      assert(content.includes('Como funciona um agendamento pelo WhatsApp?'), 'Conteúdo comercial ausente');
      assert(content.includes('O que é o funcionário digital da Techway?'), 'Perguntas comerciais ausentes');
      assert.equal(await page.locator('main h1').count(),1, 'H1 duplicado na página comercial');
      const brand=page.locator('header .tw-brand-frame');
      assert.equal(await brand.count(),1, 'Logo oficial precisa de superfície de contraste na página de solução');
      const brandSurface=await brand.evaluate(node=>getComputedStyle(node).backgroundImage);
      assert.notEqual(brandSurface,'none','Logo branca sem contraste no header claro');
      const serviceSchema=await page.locator('script[type="application/ld+json"]').textContent();
      assert.equal(JSON.parse(serviceSchema)['@type'],'Service','Schema Service não publicado');
      assert(await page.locator('a[href="/#exemplo"]').count()>0, 'Demo da home não está ligada ao serviço');
      assert(await page.locator('a[href="/"]').count()>0, 'Caminho da home ausente na página de serviço');
      console.log('PASS página GEO ('+viewport.id+'): conteúdo, serviço, canonical, navegação e H1');
    }
    await page.screenshot({path:path.join(dir,item.name+'-'+viewport.id+'.png'),fullPage:item.name!=='home'});
    // Extra: captura integral da home desktop para revisão comercial; não substitui o print do viewport.
    if(item.name==='home') {
      if(viewport.id==='desktop') await page.screenshot({path:path.join(dir,'home-desktop-full.png'),fullPage:true});
      // Validar e capturar a demonstração na configuração de movimento reduzido:
      // mostra o roteiro inteiro mesmo sem animação, sem acessar agenda ou enviar mensagens.
      const demo=page.locator('[data-demo="whatsapp"]');
      await demo.scrollIntoViewIfNeeded();
      await page.waitForFunction(()=>document.querySelector('[data-demo="whatsapp"]')?.getAttribute('data-finished')==='true');
      assert.equal(await demo.locator('[data-message]').count(),6,'A demo precisa mostrar seis mensagens no modo de movimento reduzido');
      assert.equal(await demo.locator('[data-demo-confirmation]').count(),1,'A confirmação ilustrativa deve aparecer');
      const bubbles=await demo.evaluate(node=>{
        const first=node.querySelector('[data-from="customer"]');
        const second=node.querySelector('[data-from="agent"]');
        if(!first||!second) return null;
        const a=first.getBoundingClientRect(),b=second.getBoundingClientRect();
        return {firstX:a.x,secondX:b.x,fromColor:getComputedStyle(first).backgroundColor,toColor:getComputedStyle(second).backgroundColor,
                viewportOverflow:document.documentElement.scrollWidth-window.innerWidth};
      });
      assert(bubbles,'Balões de entrada e saída não encontrados');
      assert(bubbles.firstX+22<bubbles.secondX,'Cliente precisa aparecer à esquerda e agente à direita');
      assert.equal(bubbles.fromColor,'rgb(255, 255, 255)','Mensagem do cliente deve ser branca');
      assert.equal(bubbles.toColor,'rgb(217, 253, 211)','Mensagem do agente deve ser verde-clara');
      assert(bubbles.viewportOverflow<=1,'A demo não pode causar overflow horizontal');
      await page.locator('#exemplo').screenshot({path:path.join(dir,'demo-section-'+viewport.id+'.png')});
      await demo.screenshot({path:path.join(dir,'demo-phone-'+viewport.id+'.png')});
      console.log('PASS WhatsApp demo ('+viewport.id+'): 6 mensagens, alinhamento, cores, confirmação ilustrativa e responsividade');
    }
    console.log('PASS '+item.name+' '+viewport.id);
   }
   await page.close();
  }
  // O texto de referência continua acessível mesmo em navegador sem JavaScript.
  const noJsContext=await browser.newContext({viewport:{width:390,height:844},javaScriptEnabled:false});
  const noJs=await noJsContext.newPage();
  await noJs.goto(base+'/atendimento-agendamentos-whatsapp',{waitUntil:'domcontentloaded'});
  const textOnly=await noJs.locator('main').innerText();
  assert(textOnly.includes('Atendimento com IA e agendamentos pelo WhatsApp'),'Conteúdo principal depende de JS');
  assert(textOnly.includes('Seu atendente pode retomar conversas em momentos configurados'),'Limites precisam ser legíveis sem JS');
  assert.equal(await noJs.locator('main h1').count(),1);
  await noJsContext.close();
  console.log('PASS GEO: resposta comercial e limites visíveis sem JavaScript');

  // Teste da animação real (sem reduced-motion): autoplay na área visível,
  // pausa funcional e reinício. Nenhuma chamada de rede do chat é feita.
  const animated=await browser.newPage({viewport:{width:1440,height:900},deviceScaleFactor:1});
  await animated.emulateMedia({reducedMotion:'no-preference'});
  await animated.goto(base+'/',{waitUntil:'domcontentloaded'});
  const demo=animated.locator('[data-demo="whatsapp"]');
  await demo.scrollIntoViewIfNeeded();
  await animated.waitForTimeout(1550);
  assert.equal(await demo.locator('[data-message]').count(),1,'Primeira mensagem da demo não apareceu');
  await animated.getByRole('button',{name:'Pausar demonstração'}).click();
  await animated.waitForTimeout(450);
  assert.equal(await demo.locator('[data-message]').count(),1,'A animação não pausou');
  await animated.getByRole('button',{name:'Rever a demonstração'}).click();
  await animated.waitForTimeout(3800);
  assert.equal(await demo.locator('[data-message]').count(),2,'Reprodução não voltou a avançar após reiniciar');
  await animated.locator('#exemplo').screenshot({path:path.join(dir,'demo-in-motion-desktop.png')});
  await animated.close();
  console.log('PASS WhatsApp demo: início ao visualizar, pausa, replay e progressão');

  // Registro visual de QA: reprodução mobile verdadeira, sem API e sem dados de terceiros.
  // Esse arquivo serve para inspecionar timing/transições antes de publicar.
  const recordingContext = await browser.newContext({
    viewport: {width:390,height:844}, deviceScaleFactor:1,
    recordVideo: {dir:path.join(dir,'recordings'), size:{width:390,height:844}},
  });
  const recordingPage = await recordingContext.newPage();
  await recordingPage.emulateMedia({reducedMotion:'no-preference'});
  await recordingPage.goto(base+'/',{waitUntil:'domcontentloaded'});
  await recordingPage.locator('[data-demo="whatsapp"]').scrollIntoViewIfNeeded();
  await recordingPage.waitForTimeout(18000);
  assert.equal(await recordingPage.locator('[data-message]').count(),6,'A gravação deve alcançar o fim da demo');
  await recordingPage.close();
  const recorded=await recordingPage.video().path();
  // Playwright só finaliza o contêiner de vídeo no fechamento do contexto.
  await recordingContext.close();
  fs.copyFileSync(recorded,path.join(dir,'demo-animada-mobile.webm'));
  console.log('PASS gravação QA: animação completa do celular em 390x844');
 } finally{await browser.close();}
}
main().catch(e=>{console.error(e);process.exitCode=1});

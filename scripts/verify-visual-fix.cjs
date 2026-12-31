const fs=require('node:fs');
const path=require('node:path');
const assert=require('node:assert/strict');
const posts=require('../data/blogPosts.json');
const out=path.resolve(__dirname,'../out');
for(const [name,minBytes] of [['luluzinha.jpg',12000],['tech.webp',4000]]){
  const src=path.resolve(__dirname,'../public/illustrations/agentes',name);
  const output=path.resolve(out,'illustrations/agentes',name);
  assert(fs.existsSync(src)&&fs.statSync(src).size>=minBytes,'Avatar oficial ausente ou comprimido em excesso: '+name);
  assert(fs.existsSync(output),'Avatar ausente no export: '+name);
  assert.deepEqual(fs.readFileSync(output),fs.readFileSync(src),'Export alterou avatar: '+name);
}
const home=fs.readFileSync(path.join(out,'index.html'),'utf8');
const hero=home.split('id="hero"')[1]?.split('</section>')[0]||'';
assert(hero.includes('tw-hero-stage')&&hero.includes('viewBox="0 0 570 530"'),'Hero precisa usar a nova ilustração vetorial');
assert(hero.includes('CENA ILUSTRATIVA')&&hero.includes('role="img"')&&hero.includes('aria-label="Exemplo ilustrativo:'),'Hero precisa identificar o exemplo e fornecer descrição acessível');
for(const name of ['luluzinha.jpg','tech.webp']) assert(hero.includes('/illustrations/agentes/'+name),'Avatar ausente na composição da hero: '+name);
assert(!hero.includes('techway-empreendedora-hq.webp')&&!hero.includes('techway-assistente-hq.webp'),'Hero antiga não pode voltar');
const listing=fs.readFileSync(path.join(out,'blog.html'),'utf8');
for(const content of ['tw-blog-hero','tw-blog-cards','tw-blog-card','tw-revamp']){
  assert(listing.includes(content),'Listagem sem design novo: '+content);
}
for(const post of posts){
  const html=fs.readFileSync(path.join(out,'blog',post.slug+'.html'),'utf8');
  assert(html.includes('tw-blog-article') && html.includes('tw-revamp'),'Artigo sem design novo: '+post.slug);
  assert(html.includes(post.title),'Título ausente: '+post.slug);
}
console.log('Visual blog/hero aprovado: hero vetorial com avatares oficiais, listagem e '+posts.length+' artigos preservados.');

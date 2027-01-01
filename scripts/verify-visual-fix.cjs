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
const variants = require('../data/responsiveImages.json');
for(const name of ['luluzinha.jpg','tech.webp']) {
  const v=variants['/illustrations/agentes/'+name].find(item=>item.width===128);
  assert(v && hero.includes('/media/optimized/'+v.file) && fs.existsSync(path.join(out,'media/optimized',v.file)), 'Variante oficial ausente na composição: '+name);
}
for(const options of Object.values(variants)) for(const v of options) {
  const bytes=fs.readFileSync(path.join(out,'media/optimized',v.file));
  assert(bytes.toString('ascii',0,4)==='RIFF' && bytes.toString('ascii',8,12)==='WEBP', 'Variante inválida: '+v.file);
  assert(v.file.endsWith(require('node:crypto').createHash('sha256').update(bytes).digest('hex').slice(0,10)+'.webp'), 'Variante divergente do conteúdo: '+v.file);
}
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
// Static export must actually advertise variants without requiring JS or an image server.
for(const post of posts) {
  const html=fs.readFileSync(path.join(out,'blog',post.slug+'.html'),'utf8');
  const coverVariant=variants[post.featuredImage][0].file;
  const cover=(html.match(/<img\b[^>]*>/g)||[]).find(tag=>tag.includes(coverVariant));
  assert(cover && /\bsrcset=/i.test(cover) && /\bsizes=/i.test(cover) && /\bloading="eager"/.test(cover), 'Capa sem variantes na primeira resposta: '+post.slug);
  assert((html.match(/<link\b[^>]*>/g)||[]).some(tag=>tag.includes(coverVariant)&&/rel="preload"/.test(tag)&&/imagesrcset=/i.test(tag)), 'Sem preload responsivo da capa: '+post.slug);
}

const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const { chromium } = require('playwright')

const base = process.env.ANALYTICS_QA_URL || 'http://127.0.0.1:4174'
const ID = 'G-D8F9XL2VK2'
const key = 'techway.analytics.consent.v1'
const dir = path.resolve(__dirname,'../artifacts/visual-fix')
const tags = page => page.evaluate(() => (window.dataLayer || []).map(a => Array.from(a)))
const events = async (page, name) => (await tags(page)).filter(a => a[0] === 'event' && a[1] === name)
async function waitForViews(page,n) {
  await page.waitForFunction(n => (window.dataLayer || []).filter(a => a[0] === 'event' && a[1] === 'page_view').length === n,n)
}
async function waitForConsent(page) { await page.getByTestId('analytics-consent').waitFor() }
async function assertNotTracking(page) {
  assert.equal((await tags(page)).length,0)
  assert.equal(await page.locator('script[src*="googletagmanager"], script[src*="google-analytics"]').count(),0)
  assert(!(await page.context().cookies()).some(c=>c.name === '_ga' || c.name === '_ga_D8F9XL2VK2'))
}
async function clickWa(page, selector) {
  const [popup] = await Promise.all([page.waitForEvent('popup'), page.locator(selector).click()])
  await popup.waitForURL(url=>url.hostname==='wa.me')
  await popup.close()
}
async function isolated(browser, viewport) {
  const context = await browser.newContext({viewport})
  const analyticsRequests = []
  await context.route('**/*', route => {
    const url = new URL(route.request().url())
    if (url.origin === base) return route.continue()
    if (url.hostname === 'wa.me') return route.fulfill({status:200,contentType:'text/html',body:'WhatsApp QA — nenhuma mensagem enviada'})
    // Absolutely no external network during QA, including analytics and external fonts.
    if (/google-analytics|googletagmanager|analytics\.google|doubleclick|googleadservices/i.test(url.hostname)) analyticsRequests.push(url.href)
    return route.abort()
  })
  return {context,analyticsRequests}
}

async function main() {
  fs.mkdirSync(dir,{recursive:true})
  const browser=await chromium.launch({headless:true})
  try {
    for (const [label,viewport] of [['desktop',{width:1440,height:900}],['mobile',{width:390,height:844}],['compact',{width:320,height:640}]]) {
      const {context,analyticsRequests}=await isolated(browser,viewport)
      const page=await context.newPage()
      await page.goto(base+'/?utm_source=ig&utm_medium=social&utm_content=link_in_bio&utm_campaign=person%40example.com&text=CONFIDENTIAL&phone=5521999999999#secret')
      await waitForConsent(page)
      await assertNotTracking(page)
      const banner=page.getByTestId('analytics-consent')
      const wa=page.locator('[data-contact-cta="flutuante"]')
      const b=await banner.boundingBox(), w=await wa.boundingBox()
      assert(b&&w&&b.x>=0&&b.x+b.width<=viewport.width&&b.y>=0&&b.y+b.height<=viewport.height,'Consentimento fora da tela')
      const overlaps = (a,c) => a.x < c.x+c.width && a.x+a.width > c.x && a.y < c.y+c.height && a.y+a.height > c.y
      assert(!overlaps(b,w), 'Banner bloqueia CTA flutuante')
      if (label !== 'compact') {
        const primary=page.locator('a[data-contact-cta="hero"]')
        const p=await primary.boundingBox()
        assert(p&&p.x>=0&&p.x+p.width<=viewport.width&&p.y>=0&&p.y+p.height<=viewport.height,'CTA principal deve estar todo visível em '+label)
        assert(!overlaps(b,p),'Banner cobre CTA principal da hero em '+label)
        assert(await primary.evaluate(e=>{
          const r=e.getBoundingClientRect()
          const hit=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)
          return hit===e || (hit&&e.contains(hit))
        }),'CTA principal obstruído por outro elemento em '+label)
      }
      // A caixa é não modal: roda do mouse/touchpad no conteúdo continua rolando a página.
      await page.mouse.move(Math.floor(viewport.width/2),200)
      await page.mouse.wheel(0,600)
      await page.waitForFunction(()=>window.scrollY>200)
      const scrolled=await banner.boundingBox()
      assert(scrolled&&Math.abs(scrolled.y-b.y)<=1,'Banner não permanece fixo durante scroll')
      await page.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}))
      await page.waitForFunction(()=>window.scrollY===0)
      for (const test of ['analytics-reject','analytics-accept']) {
        const rect=await page.getByTestId(test).boundingBox()
        assert(rect&&rect.height>=44,'Ação de consentimento pequena')
      }
      const reject=page.getByTestId('analytics-reject')
      const accept=page.getByTestId('analytics-accept')
      assert.equal(await reject.evaluate(e=>getComputedStyle(e).backgroundColor),await accept.evaluate(e=>getComputedStyle(e).backgroundColor),'Recusa e aceite devem ter peso equivalente')
      await page.screenshot({path:path.join(dir,'analytics-consent-'+label+'.png')})
      await clickWa(page,'a[data-contact-cta="flutuante"]')
      await assertNotTracking(page)
      await reject.click()
      await banner.waitFor({state:'hidden'})
      assert.equal(await page.evaluate(k=>JSON.parse(localStorage.getItem(k)).choice,key),'rejected')
      await page.reload()
      await page.locator('footer [data-testid="analytics-preferences"]').waitFor({state:'attached'})
      assert.equal(await banner.count(),0)
      await assertNotTracking(page)
      await page.locator('footer [data-testid="analytics-preferences"]').click()
      await waitForConsent(page)
      await accept.click()
      await waitForViews(page,1)
      const initial=(await events(page,'page_view'))[0][2]
      assert.equal(initial.page_location,'https://techway.one/?utm_source=ig&utm_medium=social&utm_content=link_in_bio')
      const data=await tags(page)
      const config=data.find(a=>a[0]==='config')
      assert.equal(config[1],ID)
      assert.equal(config[2].send_page_view,false)
      assert.equal(config[2].allow_google_signals,false)
      assert.equal(config[2].allow_ad_personalization_signals,false)
      for (const cmd of data.filter(a=>a[0]==='consent')) {
        assert.equal(cmd[2].ad_storage,'denied')
        assert.equal(cmd[2].ad_user_data,'denied')
        assert.equal(cmd[2].ad_personalization,'denied')
      }
      assert.equal(data.filter(a=>a[0]==='config').length,1)
      assert(!/CONFIDENTIAL|5521999999999|person%40example|person@example|#secret/.test(JSON.stringify(data)))
      await page.evaluate(()=>{window.location.hash='faq'})
      await page.waitForFunction(()=>location.hash==='#faq')
      assert.equal((await events(page,'page_view')).length,1,'Hash não é nova vista')
      await clickWa(page,'a[data-contact-cta="flutuante"]')
      const clicks=await events(page,'whatsapp_click')
      assert.equal(clicks.length,1)
      assert.equal(clicks[0][2].contact_page,'home')
      assert.equal(clicks[0][2].contact_cta,'flutuante')
      assert(!/https:\/\/wa\.me|5521991673541|Origem:|CONFIDENTIAL/.test(JSON.stringify(clicks)))
      // Consentimento permanece válido em navegação; nenhuma biblioteca externa carregada em QA.
      await page.reload()
      await waitForViews(page,1)
      assert.equal(await banner.count(),0)
      // Simular cookies de coleta já existente para assegurar revogação real.
      await page.evaluate(()=>{document.cookie='_ga=sample; Path=/';document.cookie='_ga_D8F9XL2VK2=sample; Path=/'})
      await page.locator('footer [data-testid="analytics-preferences"]').click()
      await waitForConsent(page)
      await page.screenshot({path:path.join(dir,'analytics-preferences-'+label+'.png')})
      await Promise.all([page.waitForEvent('load'),reject.click()])
      await page.locator('footer [data-testid="analytics-preferences"]').waitFor({state:'attached'})
      assert.equal(await banner.count(),0)
      assert.equal(await page.evaluate(k=>JSON.parse(localStorage.getItem(k)).choice,key),'rejected')
      await assertNotTracking(page)
      await clickWa(page,'a[data-contact-cta="flutuante"]')
      await assertNotTracking(page)
      assert.deepEqual(analyticsRequests,[],'QA tentou enviar tráfego a Google')
      await context.close()
      console.log('PASS ' + label + ': layout, CTA principal/flutuante livres, scroll, recusa/aceite, persistência, clique, revogação, zero tráfego')
    }
    // Real Next SPA navigation: blog, article and return with the existing editorial CTA code.
    const {context,analyticsRequests}=await isolated(browser,{width:1440,height:900})
    const page=await context.newPage()
    const posts=require('../data/blogPosts.json')
    const post=posts.find(p=>p.slug==='etiquetas-whatsapp-business')
    await page.goto(base+'/',{referer:'https://l.instagram.com/private/path?email=someone@example.com'})
    await waitForConsent(page)
    await page.getByTestId('analytics-accept').click()
    await waitForViews(page,1)
    const ref=(await events(page,'page_view'))[0][2].page_referrer
    assert.equal(ref,'https://l.instagram.com/')
    await page.locator('header nav[aria-label="Navegação principal"] a[href="/blog"]').click()
    await page.waitForURL(base+'/blog')
    await waitForViews(page,2)
    await page.locator('.tw-blog-card[href="/blog/'+post.slug+'"]').click()
    await page.waitForURL(base+'/blog/'+post.slug)
    await waitForViews(page,3)
    await page.getByRole('link',{name:post.cta.text,exact:true}).click()
    await page.waitForURL(url=>url.pathname==='/' && url.searchParams.get('origem')==='blog/'+post.slug)
    await waitForViews(page,4)
    await page.waitForFunction(slug=>document.querySelector('[data-contact-cta="hero"]')?.getAttribute('data-contact-page')==='blog/'+slug,post.slug)
    await clickWa(page,'[data-contact-cta="hero"]')
    const all=await tags(page)
    const v=await events(page,'page_view')
    assert.equal(v[3][2].page_location,'https://techway.one/','Origem editorial não vaza na URL de medição')
    assert.equal(v[3][2].page_referrer,'https://techway.one/blog/'+post.slug)
    assert.equal(all.filter(a=>a[0]==='config').length,1,'Uma configuração para toda a SPA')
    assert.equal((await events(page,'whatsapp_click'))[0][2].contact_page,'blog/'+post.slug)
    assert.equal((await events(page,'whatsapp_click'))[0][2].contact_cta,'hero')
    assert(!/someone@example|private\/path|5521991673541|wa\.me/.test(JSON.stringify(all)))
    assert.deepEqual(analyticsRequests,[])
    await context.close()
    console.log('PASS SPA: 4 visualizações únicas, referrer reduzido, origem editorial preservada, um clique')
    // With JS disabled, commercial links remain functional and no GA script is emitted by SSR.
    const nojs=await browser.newContext({javaScriptEnabled:false})
    await nojs.route('**/*',route=>new URL(route.request().url()).origin===base?route.continue():route.abort())
    const nojsPage=await nojs.newPage()
    await nojsPage.goto(base+'/')
    assert.equal(await nojsPage.locator('[data-testid="analytics-consent"]').count(),0)
    assert.equal(await nojsPage.locator('script[src*="googletagmanager"]').count(),0)
    assert.match(await nojsPage.locator('[data-contact-cta="hero"]').getAttribute('href'),/^https:\/\/wa\.me\//)
    await nojs.close()
    console.log('PASS sem JS: WhatsApp disponível, nenhuma tag GA')
  } finally { await browser.close() }
}
main().catch(err=>{console.error(err);process.exitCode=1})

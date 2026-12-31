const fs = require('node:fs')
const path = require('node:path')
const assert = require('node:assert/strict')
const { chromium } = require('playwright')

const root = path.resolve(__dirname, '../artifacts/t022')
const base = process.env.E2E_BASE_URL || 'http://127.0.0.1:4173'

async function main() {
  fs.mkdirSync(root, { recursive: true })
  const browser = await chromium.launch({ headless: true })
  try {
    for (const item of [
      { name: 'desktop', width: 1440, height: 900 },
      { name: 'tablet', width: 768, height: 900 },
      { name: 'mobile', width: 390, height: 844 },
    ]) {
      const page = await browser.newPage({ viewport: { width: item.width, height: item.height }, deviceScaleFactor: 1 })
      await page.goto(base, { waitUntil: 'domcontentloaded' })
      await page.locator('#hero .tw-hero-stage').waitFor()
      await page.waitForFunction(() => {
        const logo = document.querySelector('header a.tw-brand-frame img')
        return !!logo && logo.getAttribute('src')?.includes('logo_techway_semslogan_transparent.png')
          && logo.complete && logo.naturalWidth > 0 && !document.querySelector('.tw-brand-mark')
      }, { timeout: 25000 })
      const avatars=page.locator('#hero .tw-hero-stage svg image');
      assert.equal(await avatars.count(),2,'Hero deve conter os dois avatares');
      for(const image of await avatars.all()){
        const href=await image.getAttribute('href');
        assert(href?.startsWith('/illustrations/agentes/'),'Avatar inválido');
        assert((await page.request.get(base+href)).ok(),'Avatar não carregado: '+href);
      }
      await page.evaluate(() => document.fonts.ready)
      await page.emulateMedia({ reducedMotion: 'reduce' })
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
      assert(overflow <= 1, `Rolagem horizontal em ${item.name}: ${overflow}px`)
      assert.equal(await page.locator('h1').count(), 1, 'Esperado um H1 na home')
      await page.screenshot({ path: path.join(root, `${item.name}-hero.png`) })
      await page.screenshot({ path: path.join(root, `${item.name}-full.png`), fullPage: true })
      console.log(`T022 print ${item.name}: sem overflow, logo oficial e hero vetorial e avatares carregados, H1 único`)
      await page.close()
    }
  } finally {
    await browser.close()
  }
}
main().catch(e => { console.error(e); process.exitCode = 1 })

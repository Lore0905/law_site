import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
import fs from 'node:fs'

const browser = await chromium.launch({channel:'chrome'})
try {
  const page = await browser.newPage()
  const errors = []
  page.setDefaultTimeout(4000)
  page.on('pageerror', err => errors.push(err.message))
  const base = 'https://example.test/law_site/'
  await page.route('**/*', route => {
    const url = route.request().url()
    const file = 'dist/' + (url.slice(base.length) || 'index.html')
    if (!url.startsWith(base) || !fs.existsSync(file)) {
      errors.push(url)
      return route.abort()
    }
    return route.fulfill({path:file})
  })
  await page.goto(base)
  await page.evaluate(() => document.fonts.ready)
  assert.ok(await page.locator('img').evaluateAll(imgs => imgs.every(i => i.naturalWidth > 0)))
  assert.equal(await page.locator('[data-key], .bar, #login').count(), 0)
  const site = JSON.parse(fs.readFileSync('dist/site.json'))
  for (const width of [1440,390]) {
    await page.setViewportSize({width,height:844})
    await page.click('[data-act=consult]')
    const links = page.locator('dialog[open] .consult a')
    assert.equal(await links.count(),2)
    assert.equal(await links.first().getAttribute('href'),'tel:'+site.phone.replace(/[^+0-9]/g,''))
    assert.equal(await links.last().getAttribute('href'),'mailto:'+site.email+'?subject=Richiesta%20di%20consulenza')
    assert.ok(await page.locator('dialog').evaluate(el=>el.scrollWidth<=el.clientWidth))
    await page.keyboard.press('Escape')
  }
  if (await page.locator('article').count()) {
    await page.locator('article .open').first().click()
    await page.waitForSelector('dialog[open]')
  }
  assert.deepEqual(errors, [])
  console.log('GitHub Pages OK')
} finally {
  await browser.close()
}

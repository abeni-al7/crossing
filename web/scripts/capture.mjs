// Captures the states the finish review looks at:
//   node scripts/capture.mjs [url] [out-dir]

import { chromium } from 'playwright'

const url = (process.argv[2] ?? 'http://localhost:5250/').replace(/\/$/, '')
const out = process.argv[3] ?? '.impeccable/review'
const errors = []
const browser = await chromium.launch()

async function page(width, height, path = '/', wait = '.verdict') {
  const p = await browser.newPage({ viewport: { width, height } })
  p.on('pageerror', (e) => errors.push(String(e)))
  p.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
  await p.goto(url + path)
  await p.addStyleTag({ content: '.topbar { position: static !important; }' })
  await p.evaluate(() => document.fonts.ready)
  await p.locator(wait).waitFor({ timeout: 20000 })
  await p.waitForTimeout(400)
  return p
}

const shot = (p, name, opts = {}) => p.screenshot({ path: `${out}/${name}.png`, ...opts })

const d = await page(1440, 900, '/?e=dashboard')
await shot(d, 'desktop')
await shot(d, 'desktop-full', { fullPage: true })
await d.locator('#bay').screenshot({ path: `${out}/desktop-bay.png` })
await d.locator('.strip-face').first().click()
await d.waitForTimeout(400)
await d.locator('#bay').screenshot({ path: `${out}/desktop-bay-open.png` })
await d.locator('#findings').screenshot({ path: `${out}/desktop-findings.png` })
await d.getByRole('button', { name: 'Examples' }).click()
await shot(d, 'desktop-examples')
await d.keyboard.press('Escape')

for (const id of ['reflect', 'wildcard', 'raw']) {
  const p = await page(1440, 900, `/?e=${id}`)
  await shot(p, `desktop-${id}`, { fullPage: true })
  await p.close()
}

const empty = await page(1440, 900, '/')
await empty.locator('#setup-input').fill('')
await empty.waitForTimeout(300)
await shot(empty, 'desktop-empty')

const bad = await page(1440, 900, '/')
await bad.locator('#setup-input').fill('server:\n  origins: [https://a.test]\nrequests:\n  - fetch: GET nowhere\n    from: https://a.test\n')
await bad.waitForTimeout(400)
await bad.locator('.col-left').screenshot({ path: `${out}/desktop-problems.png` })

const t = await page(1024, 768, '/?e=dashboard')
await shot(t, 'tablet', { fullPage: true })
const m = await page(390, 844, '/?e=dashboard')
await shot(m, 'mobile')
await shot(m, 'mobile-full', { fullPage: true })
await m.locator('#bay').screenshot({ path: `${out}/mobile-bay.png` })
await t.locator('#bay').screenshot({ path: `${out}/tablet-bay.png` })
const mobileOverflow = await m.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)

await browser.close()
console.log(JSON.stringify({ errors, mobileOverflow }))

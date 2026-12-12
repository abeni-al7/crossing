// Records the demo video from a running site:
//   node scripts/record-demo.mjs [url] [out-dir]
// Writes a .webm; docs/media holds the mp4 and gif made from it with ffmpeg.

import { chromium } from 'playwright'

const url = (process.argv[2] ?? 'https://crossing-cors.vercel.app/').replace(/\/$/, '')
const out = process.argv[3] ?? 'demo-out'
const pause = (ms) => new Promise((r) => setTimeout(r, ms))
const scrollTo = (page, selector, offset = 24) =>
  page.evaluate(
    ([s, o]) => {
      const el = document.querySelector(s)
      if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - o, behavior: 'smooth' })
    },
    [selector, offset],
  )

const browser = await chromium.launch()
const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, recordVideo: { dir: out, size: { width: 1440, height: 900 } } })
const page = await context.newPage()
await page.goto(url + '/?e=dashboard')
await page.evaluate(() => document.fonts.ready)
await page.locator('.verdict').waitFor()
await pause(3600)

// The bay, then the held strip opened: the preflight, the answer and the console message.
await scrollTo(page, '#bay')
await pause(3000)
await page.locator('.strip-face').first().click()
await pause(4800)

// The look-alike domain that got through, and the finding that explains it.
await page.locator('.strip-face').first().click()
await page.locator('.strip-face').nth(2).click()
await pause(3400)
await scrollTo(page, '#findings')
await pause(3600)
await page.locator('.line-btn').first().click()
await pause(2600)

// The usual fix for a CORS error: echo every origin.
await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'smooth' }))
await pause(800)
await page.getByRole('button', { name: 'Examples' }).click()
await pause(1200)
await page.getByRole('button', { name: /Echo every origin/ }).click()
await page.locator('.verdict').waitFor()
await pause(2400)
await scrollTo(page, '#bay')
await pause(3800)

await context.close()
await browser.close()
console.log(`video written to ${out}`)

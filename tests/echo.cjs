// Control the animation clock without changing production game logic.
const { chromium } = require('playwright')
const assert = require('node:assert/strict')
const path = require('node:path')
const base = 'https://allen739.github.io/campuspal/play/'
;(async () => {
  const b = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH,
    args: ['--enable-unsafe-swiftshader'],
  })
  const errors = []
  const { invite } = await import('../play/echo.mjs')
  const click = (p, key) => p.locator('[data-a="' + key + '"]').dispatchEvent('click')
  async function page(url) {
    const p = await b.newPage({
      viewport: { width: 320, height: 640 },
      isMobile: true,
      hasTouch: true,
    })
    p.setDefaultTimeout(60000)
    p.on('pageerror', (e) => errors.push(e.message))
    await p.route('**/*', (r) => {
      const url = r.request().url()
      if (!url.startsWith(base)) return r.abort()
      return r.fulfill({
        path: path.join('play', url.slice(base.length).split('#')[0] || 'index.html'),
      })
    })
    await p.addInitScript(() => {
      let now = 0,
        callback
      performance.now = () => now
      if (!location.pathname.endsWith('sabotage.html'))
        window.requestAnimationFrame = (cb) => {
          callback = cb
          return 1
        }
      window.advance = () => {
        now += 115
        callback(now)
      }
    })
    await p.goto(url)
    await p.waitForSelector('button', { state: 'attached' })
    await p.evaluate(() => window.advance())
    return p
  }
  async function lap(p, number) {
    await click(p, 'go')
    assert.match(await p.locator('#lap').textContent(), new RegExp('Lap ' + number))
    if (number === 1) {
      await p.keyboard.press('ArrowLeft')
      assert.equal(await p.locator('.selected').getAttribute('data-a'), '0')
      await click(p, 'pause')
      await p.evaluate(() => window.advance())
      await click(p, 'go')
    }
    if (number === 2) {
      await click(p, 'arm')
      await p
        .locator('.blocked')
        .count()
        .then((n) => assert.equal(n, 0))
    }
    await p.evaluate((number) => {
      for (let i = 0; i < 9; i++) {
        const score = document.querySelector('#score').textContent
        const lane =
          number === 2 && i === 0
            ? document.querySelector('#lanes button:first-child')
            : document.querySelector('#lanes button:not(.blocked)')
        lane.click()
        let steps = 0
        while (document.querySelector('#score')?.textContent === score && steps++ < 22)
          window.advance()
        if (steps > 22) throw Error('Ring failed to advance')
      }
    }, number)

    if (number === 3) await p.waitForSelector('[data-a="share"]', { state: 'attached' })
  }
  try {
    const p = await page(base + 'echo.html')
    await click(p, 'daily')
    for (const n of [1, 2, 3]) await lap(p, n)
    await click(p, 'share')
    const url = await p.locator('#link').inputValue()
    const replay = invite(url.split('=')[1])
    assert.equal(replay.first, '000000000')
    assert.ok(replay.target > 0)
    await p.close()
    const guest = await page(url)
    assert.ok((await guest.locator('section').textContent()).includes(String(replay.target)))
    await lap(guest, 2)
    await lap(guest, 3)
    assert.equal(await guest.locator('h2').textContent(), 'Dead heat!')
    await click(guest, 'home')
    await guest.getByRole('button', { name: 'Closet' }).dispatchEvent('click')
    await guest.waitForSelector('#panel', { state: 'visible' })
    await guest.goto(base + '#s=bad')
    await guest.waitForURL(/sabotage.html#s=bad/)
    assert.deepEqual(errors, [])
    console.log('Echo Run, pause, steal, friend replay, shared closet and old link routing passed.')
  } finally {
    await b.close()
  }
})()

// Drive two isolated players with real DOM input and a controlled animation clock.
// Exercise the CDN-independent path, then boot the packaged Phaser renderer.
const { chromium } = require('playwright')
const assert = require('node:assert/strict')
const path = require('node:path')
const fs = require('node:fs')
const origin = 'https://allen739.github.io/campuspal/play/'
;(async () => {
  const { course, slotTick, decode, dayId } = await import('../play/rules.mjs')
  const { createApp } = await import('../server/index.mjs')
  const server = createApp(':memory:')
  await new Promise((r) => server.listen(0, '127.0.0.1', r))
  const b = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH,
    args: ['--enable-unsafe-swiftshader'],
  })
  const failures = []
  async function page(url = origin + 'sabotage.html', phaser = false) {
    const p = await b.newPage({
      viewport: { width: 390, height: 844 },
      hasTouch: true,
      isMobile: true,
      reducedMotion: 'reduce',
    })
    p.on('pageerror', (e) => failures.push(e.message))
    p.setDefaultTimeout(6000)
    await p.route('**/*', async (r) => {
      const u = r.request().url()
      if (u.startsWith(origin))
        return r.fulfill({
          path: path.join('play', u.slice(origin.length).split('#')[0] || 'index.html'),
        })
      if (u.endsWith('/api/sabotage')) {
        const res = await fetch('http://127.0.0.1:' + server.address().port + '/api/sabotage', {
          method: 'POST',
          body: r.request().postData(),
        })
        return r.fulfill({
          status: res.status,
          body: await res.text(),
          contentType: 'application/json',
          headers: { 'Access-Control-Allow-Origin': '*' },
        })
      }
      if (phaser && u.endsWith('phaser.min.js'))
        return r.fulfill({
          path: 'studio/node_modules/phaser/dist/phaser.min.js',
          headers: { 'Access-Control-Allow-Origin': '*' },
        })
      return r.abort()
    })
    if (!phaser)
      await p.addInitScript(() => {
        let next,
          now = 0
        window.requestAnimationFrame = (f) => {
          next = f
          return 1
        }
        window.runFrames = (length, jumps = []) => {
          if (!now) now = performance.now()
          for (let i = 0; i < length; i++) {
            if (jumps.includes(i))
              document.body.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }))
            now += 1000 / 60
            next(now)
          }
        }
      })
    await p.goto(url)
    await p.waitForSelector('#profile', { state: 'attached' })
    if (!phaser) await p.evaluate(() => window.runFrames(2))
    return p
  }
  const click = (p, a) =>
    p
      .locator('[data-a="' + a + '"]')
      .first()
      .evaluate((el) => el.click())
  async function run(p, c, win = true) {
    const taps = c.tiles.flatMap((k, i) => {
      const t = slotTick(i)
      return k === 'd' || k === '.' ? [] : ['t', 'b'].includes(k) ? [t - 30, t - 15] : [t - 19]
    })
    if (await p.locator('[data-a=begin]').count()) await click(p, 'begin')
    await p.evaluate((t) => window.runFrames(1260, t), win ? taps : [])
    await p.waitForSelector('#panel h1', { state: 'attached' })
  }
  try {
    const a = await page()
    await click(a, 'settings')
    await a.locator('#nickname').evaluate((el) => (el.value = 'Mika'))
    await click(a, 'save')
    await click(a, 'sabotage')
    await click(a, 'make')
    await click(a, 'trap-t')
    await click(a, 'verify')
    const first = course(0, [[5, 't', 'Mika']])
    await run(a, first, false)
    assert.match(await a.innerText('#panel'), /Try again/)
    await click(a, 'slow')
    await a.evaluate(() => window.runFrames(290))
    assert.match(await a.innerText('#panel'), /Try again/)
    await click(a, 'retry')
    await run(a, first)
    assert.match(await a.innerText('#panel'), /Trap verified/)
    await click(a, 'share')
    const link = await a.inputValue('#sharelink')
    assert.deepEqual(decode(link.split('#s=')[1]).c, first)
    const guest = await page(link.replace('/play/#', '/play/sabotage.html#'))
    assert.match(await guest.innerText('#panel'), /Totem by Mika/)
    await click(guest, 'watch')
    await run(guest, first, false)
    assert.match(await guest.innerText('#panel'), /Replay complete/)
    await click(guest, 'return')
    await click(guest, 'race')
    await run(guest, first)
    await click(guest, 'remix')
    await click(guest, 'trap-p')
    await click(guest, 'verify')
    const second = course(0, [
      [5, 't', 'Mika'],
      [0, 'p', 'Mango'],
    ])
    await run(guest, second)
    await click(guest, 'share')
    const out = await guest.inputValue('#sharelink')
    assert.deepEqual(decode(out.split('#s=')[1]).c, second)
    await click(guest, 'home')
    await click(guest, 'daily')
    await click(guest, 'cup')
    await run(guest, course(dayId()))
    await click(guest, 'publish')
    await guest.waitForSelector('[data-a=remove]', { state: 'attached' })
    await click(a, 'home')
    await click(a, 'board')
    await a.waitForSelector('[data-a=rival-0]', { state: 'attached' })
    await click(a, 'rival-0')
    await run(a, course(dayId()))
    assert.match(await a.innerText('#panel'), /Post best/)
    console.log('Two-player challenge, fail, retry, proof, replay, remix and Daily Cup passed.')
    await a.close()
    await guest.close()
    const real = await page(origin + 'sabotage.html', true)
    await real.click('[data-a=go]')
    await real.touchscreen.tap(220, 367)
    await real.touchscreen.tap(220, 367)
    await real.waitForFunction(() => document.querySelector('#seconds').textContent !== '20s')
    await real.click('[data-a=pause]')
    await real.click('[data-a=home]')
    for (const [width, height] of [
      [320, 568],
      [390, 844],
      [800, 375],
      [1366, 768],
    ]) {
      await real.setViewportSize({ width, height })
      await real.waitForFunction((w) => document.querySelector('#world').width === w, width)
      const controls = await real.locator('main button').evaluateAll((xs) =>
        xs.map((x) => {
          const r = x.getBoundingClientRect()
          return r.left >= 0 && r.top >= 0 && r.right <= innerWidth && r.bottom <= innerHeight
        }),
      )
      assert.ok(controls.every(Boolean))
    }
    assert.ok(
      await real.evaluate(
        () =>
          window.Phaser?.VERSION === '3.90.0' &&
          document.querySelector('#world').dataset.engine === 'phaser',
      ),
    )
    assert.deepEqual(failures, [])
    console.log('Phaser boot, touch controls, pause and responsive layout passed.')
  } finally {
    await b.close()
    server.close()
  }
})().catch((e) => {
  console.error(e)
  process.exitCode = 1
})

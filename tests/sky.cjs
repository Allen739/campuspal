const { chromium } = require('playwright')
const assert = require('node:assert/strict')
const path = require('node:path')
const base = 'https://allen739.github.io/campuspal/play/'
;(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH })
  const errors = []
  const { decode } = await import('../play/flight.mjs')
  async function page(url, controlled = true) {
    const p = await b.newPage({
      viewport: { width: 390, height: 844 },
      isMobile: true,
      hasTouch: true,
    })
    p.on('pageerror', (e) => errors.push(e.message))
    p.setDefaultTimeout(10000)
    await p.route('**/*', (r) => {
      const u = r.request().url()
      return u.startsWith(base)
        ? r.fulfill({ path: path.join('play', u.slice(base.length).split('#')[0] || 'index.html') })
        : r.abort()
    })
    if (controlled)
      await p.addInitScript(() => {
        let now = 0,
          cb
        performance.now = () => now
        window.requestAnimationFrame = (f) => {
          cb = f
          return 1
        }
        window.advance = () => cb((now += 1000 / 60))
        window.drive = (count) => {
          for (let i = 0; i < count && document.getElementById('tip'); i++) {
            const tip = document.getElementById('tip').textContent
            const pressing = !tip.includes('RELEASE') && tip !== 'STAY FREE'
            if (pressing !== !!window.held) {
              window.dispatchEvent(
                new KeyboardEvent(pressing ? 'keydown' : 'keyup', { code: 'Space' }),
              )
              window.held = pressing
            }
            window.advance()
          }
        }
      })
    await p.goto(url)
    await p.evaluate(() => document.fonts.ready)
    return p
  }
  const click = (p, a) => p.locator('[data-a="' + a + '"]').dispatchEvent('click')
  const shot = async (p, name) => {
    if (process.env.SHOTS) await p.screenshot({ path: path.join(process.env.SHOTS, name + '.png') })
  }
  try {
    const p = await page(base)
    await shot(p, 'menu')
    await click(p, 'settings')
    await p.fill('#name', 'Nia')
    await click(p, 'save')
    await click(p, 'daily')
    await p.evaluate(() => window.drive(32))
    await shot(p, 'swing')
    await p.evaluate(() => window.drive(440))
    await shot(p, 'rooftops')
    await p.evaluate(() => window.drive(60))
    await click(p, 'pause')
    assert.equal(await p.locator('h2').textContent(), 'Paused')
    await click(p, 'resume')
    await p.evaluate(() => {
      window.held = false
      window.drive(1040)
    })
    await shot(p, 'guard')
    await p.evaluate(() => window.drive(520))
    await shot(p, 'lagoon')
    await p.evaluate(() => window.drive(780))
    assert.equal(await p.locator('h2').textContent(), 'Mango saved!')
    await p.evaluate(() => {
      for (let i = 0; i < 92; i++) window.advance()
    })
    assert.equal(await p.locator('#curtain.saved').count(), 1)
    await shot(p, 'result')
    await click(p, 'share')
    const link = await p.locator('#url').inputValue()
    const run = decode(link.split('#fly=')[1])
    assert.equal(run.name, 'Nia')
    assert.ok(run.score > 2000)
    console.log('challenge', run.score)
    const q = await page(link)
    assert.match(await q.locator('section').textContent(), /Nia/)
    await click(q, 'play')
    await q.evaluate(() => window.drive(3000))
    assert.match(await q.locator('section').textContent(), /Nia scored/)
    await click(q, 'pass')
    await click(q, 'play')
    await q.evaluate(() => window.drive(40))
    await click(q, 'pause')
    await click(q, 'home')
    await click(q, 'style')
    assert.equal(await q.locator('[data-a=color4] svg').count(), 0)
    await click(q, 'color4')
    await click(q, 'home')
    await click(q, 'modes')
    await click(q, 'practice')
    await q.evaluate(() => window.drive(30))
    assert.equal(await q.locator('#hp').textContent(), '∞')
    await p.close()
    await q.close()
    const dive = await page(base)
    await click(dive, 'daily')
    const ring = await dive.evaluate(() => {
      const proto = CanvasRenderingContext2D.prototype
      const draw = proto.fillText
      let visible = false
      proto.fillText = function (text, ...args) {
        if (text === '+850') visible = true
        return draw.call(this, text, ...args)
      }
      for (let i = 0; i < 860; i++) {
        visible = false
        window.drive(1)
        if (document.getElementById('tip')?.classList.contains('dive')) break
      }
      const hooked = visible
      window.drive(8)
      visible = false
      window.dispatchEvent(new KeyboardEvent('keyup', { code: 'Space' }))
      window.advance()
      const airborne = visible
      for (let i = 0; i < 32; i++) window.advance()
      return [hooked, airborne, document.getElementById('banner').textContent]
    })
    assert.deepEqual(ring, [true, true, 'RING +850'])
    await dive.close()
    const live = await page(base, false)
    await live.tap('[data-a=play]')
    const cdp = await live.context().newCDPSession(live)
    await cdp.send('Input.dispatchTouchEvent', {
      type: 'touchStart',
      touchPoints: [{ x: 123, y: 371 }],
    })
    const frame = await live.evaluate(
      () =>
        new Promise((resolve) => {
          const frames = []
          let last = performance.now()
          function frame(t) {
            frames.push(t - last)
            last = t
            if (frames.length >= 100) resolve(frames.slice(5).sort((a, b) => a - b))
            else requestAnimationFrame(frame)
          }
          requestAnimationFrame(frame)
        }),
    )
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
    console.log('Frame times in ms, median', frame[47].toFixed(1), 'p95', frame[90].toFixed(1))
    assert.notEqual(await live.locator('#points').textContent(), '0')
    assert.deepEqual(errors, [])
    console.log('Mobile touch, local duel, ghost replay, rescue, practice and cosmetics passed.')
  } finally {
    await b.close()
  }
})()

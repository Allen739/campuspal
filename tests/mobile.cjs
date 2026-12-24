const { chromium } = require('playwright'),
  assert = require('node:assert/strict')
let base,
  server,
  now = Date.now()
let browser,
  p,
  b,
  errors = []
async function call(path, token, data = {}) {
  const r = await fetch(base + '/api/' + path, {
    method: 'POST',
    headers: { 'X-CampusPal-Format': '2', Authorization: 'Bearer ' + token },
    body: JSON.stringify(data),
  })
  const result = await r.json()
  if (result.error) throw Error(path + ': ' + result.error)
  return result
}
const click = async (t, page = p) =>
  page.getByRole('button', { name: t, exact: true }).last().click({ timeout: 4500 })
const see = async (t, page = p) =>
  page.getByText(t, { exact: true }).first().waitFor({ timeout: 7000 })
async function measureMotion(scene) {
  if (process.env.MEASURE_MOTION) {
    await p.emulateMedia({ reducedMotion: 'no-preference' })
    await p.waitForTimeout(850)
    const frames = await p.evaluate(async () => {
      const deltas = []
      const transforms = () =>
        Array.from(document.querySelectorAll('div'))
          .map((e) => e.style.transform)
          .join(' ')
      const initial = transforms()
      let last = performance.now()
      const start = last
      do {
        const next = await new Promise((resolve) => requestAnimationFrame(resolve))
        if (next > last) deltas.push(next - last)
        last = next
      } while (last - start < 3000)
      deltas.sort((a, b) => a - b)
      return {
        frames: deltas.length,
        p95ms: Math.round(deltas[Math.floor(deltas.length * 0.95)]),
        moving: initial !== transforms(),
        elements: document.querySelectorAll('*').length,
      }
    })
    console.log(scene, frames)
    assert.equal(frames.moving, true)
    await p.emulateMedia({ reducedMotion: 'reduce' })
  }
}
async function capture(page, name) {
  if (!process.env.CAPTURE_DIR) return
  await page.evaluate(() => document.fonts.ready)
  await page.waitForTimeout(890)
  await page.screenshot({ path: process.env.CAPTURE_DIR + '/' + name + '.png' })
}
async function setup(w, h) {
  const page = await browser.newPage({
    viewport: { width: w, height: h },
    isMobile: true,
    hasTouch: true,
    permissions: ['geolocation'],
    geolocation: { latitude: -6.75, longitude: 39.2, accuracy: 5 },
  })
  page.on('pageerror', (e) => {
    errors.push(e.message)
    console.log('ERROR', e.message)
  })
  page.on('console', (m) => {
    if (m.type() === 'error') console.log(m.text().slice(0, 150))
  })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto(base)
  await see('Create a circle', page)
  return page
}
async function account(page, join = false) {
  await click(join ? 'Join with a code' : 'Create a circle', page)
  const fill = (t, v) => page.getByPlaceholder(t, { exact: true }).fill(v, { timeout: 3000 })
  await fill('Your display name', join ? 'Callum' : 'Allen')
  if (join) {
    await click('Avatar 2', page)
    await fill('Invite code', join)
  } else await fill('Circle name', 'West Campus')
  await fill('Username', join ? 'Callum' : 'Allen')
  await fill('Password (8+ characters)', 'testing-password')
  await click(join ? 'Join circle' : 'Create circle', page)
  await click('Map', page)
  await see('You', page)
  return page.evaluate(() => localStorage.getItem('campuspal.session'))
}
;(async () => {
  const { createApp } = await import('../server/index.mjs')
  server = createApp(':memory:', () => now)
  await new Promise((r) => server.listen(0, '127.0.0.1', r))
  base = 'http://127.0.0.1:' + server.address().port
  browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH })
  p = await setup(402, 874)
  await capture(p, 'welcome')
  const token = await account(p)
  const daylight = async (page) => {
    const day = page.getByRole('button', { name: 'Day map' })
    if (await day.isVisible()) await click('Day map', page)
  }
  await daylight(p)
  await capture(p, 'first')
  await click('Make a plan')
  await see('Share circle invite')
  await click('Close')
  await click('Explore on foot')
  await capture(p, 'trail')
  await click('Lost letters')
  await see('The lost letters')
  await capture(p, 'letters')
  await click('Close letters')
  await p.emulateMedia({ reducedMotion: 'no-preference' })
  await p.waitForTimeout(180)
  await click('Go to Varsity Café')
  await see('On the way…')
  await see('Varsity Café')
  await p.waitForFunction(() => !document.body.innerText.includes('On the way…'))
  await p.emulateMedia({ reducedMotion: 'reduce' })
  await see('Passport · 2/15')
  await click('Go to Reading Room')
  await see('Passport · 3/15')
  await capture(p, 'scarf')
  await click('Trail passport')
  await capture(p, 'passport')
  await click('Travel to Clock Hall')
  await p.waitForFunction(() => document.body.innerText.includes('Follow the paths'), null, {
    timeout: 7000,
  })
  await click('Back to social map')
  await see('Continue exploring')
  await click('Explore the boat route')
  await see('Your atlas')
  await capture(p, 'atlas')
  await click('Preview Neon Crossing')
  await see('14 sparks to unlock')
  await click('Back to atlas')
  await click('Close')
  await click('Focus')
  await capture(p, 'focus')
  await click('Start 15-second breather')
  await see('Keep timer running')
  await click('Keep timer running')
  now += 16000
  await p.reload()
  await click('Map', p)
  await see('You')
  await daylight(p)
  await click('Focus')
  await click('Collect 1 spark')
  await see('New world unlocked!')
  await capture(p, 'reward')
  await click('Visit Baobab Bay')
  await capture(p, 'bay')
  await click('Focus')
  await click('Start 5 min focus')
  await see('Keep timer running')
  now += 301000
  await p.reload()
  await click('Map', p)
  await see('You')
  await daylight(p)
  await click('Focus')
  await click('Collect 2 sparks')
  await click('Visit Koi Garden')
  await capture(p, 'garden')
  await measureMotion('Koi Garden')
  await click('Explore on foot')
  await see('Passport · 0/15')
  await capture(p, 'sakura')
  await click('Back to social map')
  await click('Visit cottage')
  await click('Roof 3')
  await p.waitForFunction(
    async (token) => {
      const data = await (
        await fetch('/api/state', {
          method: 'POST',
          headers: { 'X-CampusPal-Format': '2', Authorization: 'Bearer ' + token },
          body: '{}',
        })
      ).json()
      return data.state.journey.roof === 2
    },
    token,
    { polling: 300, timeout: 5000 },
  )
  await click('Explore worlds')
  await click('Visit Campus Green')
  await click('My profile')
  await click('Close')
  const { state } = await call('state', token)
  b = await setup(360, 760)
  const friend = await account(b, state.code)
  assert.equal((await call('state', friend)).state.journey.total, 3)
  await click('Change availability', b)
  await click('Café', b)
  await click('I’m free for an hour', b)
  await click('Change availability')
  await click('Quad')
  await click('I’m free for an hour')
  await click('Free now')
  await see('Callum')
  await click('Close')
  await click('Explore on foot')
  for (let i = 0; i < 3; i++) {
    await click('Lost letters')
    if (await p.getByText('Signed and sealed', { exact: true }).isVisible()) break
    const next = p.getByRole('button', { name: /^Find letter at / }).nth(i)
    await next.click({ timeout: 6000 })
    await p.waitForFunction(() => !document.body.innerText.includes('On the way…'), null, {
      timeout: 6500,
    })
  }
  if (!(await p.getByText('Signed and sealed', { exact: true }).isVisible()))
    await click('Lost letters')
  await click('Send postcard to Callum')
  await see('Wish you were here! · Allen')
  await capture(p, 'postcard')
  assert.ok((await call('state', friend)).state.messages.some((m) => m.kind === 'postcard'))
  await click('Close')
  await click('Make a plan')
  await click('Plan with Callum')
  await see('Send invitation')
  await click('Close')
  await click('Chats')
  await see('Callum')
  await click('Message Callum')
  const composer = p.getByPlaceholder('Message Callum')
  const viewport = p.viewportSize()
  await composer.focus()
  await p.setViewportSize({ width: viewport.width, height: 430 })
  await composer.fill('One\ntwo\nthree\nfour')
  await p.waitForTimeout(250)
  const box = await composer.boundingBox()
  assert.ok(box.y >= 0 && box.y + box.height <= 430, 'Composer should fit in a resized window')
  await composer.fill('Come and find me.')
  await click('Send')
  await see('Come and find me.')
  await p.setViewportSize(viewport)
  const chooser = p.waitForEvent('filechooser', { timeout: 5000 })
  await click('Send photo')
  await (await chooser).setFiles('assets/icon.png')
  await p.getByRole('button', { name: 'Expand photo' }).waitFor({ timeout: 7000 })
  await click('Plan a walk')
  await p.getByPlaceholder('Landmark or time (optional)').fill('By the red awning')
  await click('Send invitation')
  await click('Chats', b)
  await see('Walk from Café', b)
  await click('Message Allen', b)
  await see('By the red awning', b)
  await click('Heart message', b)
  await click('Accept walk', b)
  await see('Walk together', b)
  await capture(b, 'invite')
  await click('Walk together', b)
  await click('Start walking', b)
  await see('Discard walk', b)
  await b.waitForTimeout(3600)
  await b.context().setGeolocation({ latitude: -6.74989, longitude: 39.2, accuracy: 5 })
  await see('12 m', b)
  await capture(b, 'tracker')
  now += 6000
  const other = await setup(375, 800)
  await other.addInitScript((session) => {
    localStorage.setItem('campuspal.session', session)
    window.samplesRequested = 0
    navigator.geolocation.watchPosition = () => ++window.samplesRequested
  }, friend)
  await other.reload()
  await click('Map', other)
  await see('You', other)
  await click('Walk', other)
  await see('No GPS access here', other)
  assert.equal(await other.evaluate(() => window.samplesRequested), 0)
  await other.close()
  const pauseStart = Date.now()
  await click('Pause', b)
  await see('Paused', b)
  await b.reload()
  await click('Map', b)
  await see('You', b)
  await click('Walk', b)
  await see('Paused', b)
  await click('Resume', b)
  // Keep the simulated server clock in step with the client's real pause across reload.
  now += Date.now() - pauseStart
  await see('12 m', b)
  await click('Finish walk', b)
  await see('First steps', b)
  await capture(b, 'summary')
  await click('Close', b)
  await click('Close')
  await click('Map')
  const names = ['Priya', 'Leo', 'Joan', 'Tola', 'Marcus', 'Mina']
  const group = [token, friend]
  for (const [i, name] of names.entries())
    group.push(
      (
        await call('signup', '', {
          login: name,
          name,
          password: 'testing-pass',
          face: i + 2,
          code: state.code,
        })
      ).token,
    )
  const meters = [11600, 11988, 9800, 18900, 21400, 16200, 14100, 4200]
  const starts = []
  for (const t of group) starts.push((await call('start', t)).state.walking)
  now += 7200000
  for (let i = 0; i < 8; i++)
    await call('finish', group[i], {
      meters: meters[i],
      start: starts[i],
      offset: 0,
      to: i === 0 ? 2 : 0,
    })
  for (let i = 0; i < 8; i++)
    await call('status', group[i], { place: [7, 1, 0, 3, 6, 2, 5, 4][i], free: true })
  await call('message', friend, { kind: 'text', to: 1, body: 'Still warm. Better be quick.' })
  await p.reload()
  await click('Map', p)
  await see('You')

  const hour = await p.evaluate(() => new Date().getHours())
  if (hour < 6 || hour >= 19) await click('Day map')
  await capture(p, 'map')
  await measureMotion('Campus Green with eight members')
  await click('Night map')
  await capture(p, 'night')
  await click('Explore worlds')
  await click('Back to the first worlds')
  await click('Visit Neon Crossing')
  await click('Explore on foot')
  await capture(p, 'citytrail')
  await click('Back to social map')
  await capture(p, 'city')
  const { destination, frontier } = await import('../src/journey.ts')
  const current = frontier((await call('state', token)).state.journey.total)
  assert(current > 10)
  await click('Explore worlds')
  await click('Visit ' + destination(current).name)
  await see(destination(current).name)
  assert.equal((await call('state', token)).state.journey.island, current)
  await capture(p, 'beyond')
  await click('Explore worlds')
  await see('Your atlas')
  await click('Close')
  await click('Zoom in')
  await click('Recenter map')
  await click('Leaderboard')
  await click('Walking ranks')
  await capture(p, 'leaderboard')
  await click('Open badges')
  await click('Switch badge layout')
  await capture(p, 'collection')
  await click('First steps')
  await capture(p, 'badges')
  await click('Wear it')
  await p.waitForTimeout(500)
  await click('First steps')
  await click('Show a friend')
  await click('Show Callum')
  await p.getByPlaceholder('Message Callum').waitFor()
  if (process.env.CAPTURE_DIR) await p.waitForTimeout(3200)
  await capture(p, 'chat')
  await click('Close')
  await click('Shop')
  const mirror = p.getByTestId('shop-preview')
  const portrait = mirror.locator('svg')
  await portrait.waitFor()
  const original = await portrait.innerHTML()
  const previews = new Set()
  for (const item of ['Shades', 'Headphones', 'Star glasses', 'Bow tie', 'Heart glasses']) {
    await click(item)
    await see('Cancel')
    const drawing = await portrait.innerHTML()
    assert.notEqual(drawing, original, item)
    assert.equal(await mirror.locator('img, image').count(), 0)
    previews.add(drawing)
    if (item === 'Shades') await capture(p, 'shop')
    if (item !== 'Heart glasses') {
      await click('Cancel')
      assert.equal(await portrait.innerHTML(), original)
    }
  }
  assert.equal(previews.size, 5)
  await click('Buy for 5 km')
  await see('6.6 km to spend')
  await click('Bow tie')
  await click('Gift this item')
  await click('Gift to Callum')
  await capture(p, 'gift')
  await click('Send for 2 km')
  await p.getByPlaceholder('Message Callum').waitFor({ timeout: 5500 })
  assert.deepEqual((await call('state', friend)).state.owned, [0])
  await click('Close')
  await see('4.6 km to spend')
  await click('Wardrobe')
  await click('Close')
  await click('Leaderboard')
  await click('Walking ranks')
  await click('Month')
  await click('Year')
  await click('Walk history')
  await click('Edit weekly goal')
  await click('Set goal to 20 km')
  await see('20 km goal')
  await capture(p, 'week')
  assert.equal((await call('state', token)).state.goal, 20000)
  assert.deepEqual(errors, [])
  console.log('Two-account browser flow passed')
})()
  .catch(async (e) => {
    console.error(e)
    process.exitCode = 1
  })
  .finally(async () => {
    await browser?.close()
    server?.close()
  })

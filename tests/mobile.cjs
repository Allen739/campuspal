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
    headers: { Authorization: 'Bearer ' + token },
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
  const token = await account(p)
  await click('My profile')
  await click('Close')
  const { state } = await call('state', token)
  b = await setup(360, 760)
  const friend = await account(b, state.code)
  await click('Change availability', b)
  await click('Café', b)
  await click('I’m free for an hour', b)
  await click('Change availability')
  await click('Quad')
  await click('I’m free for an hour')
  await click('Chats')
  await see('Callum')
  await click('Message Callum')
  await p.getByPlaceholder('Message Callum').fill('Come and find me.')
  await click('Send')
  await see('Come and find me.')
  const chooser = p.waitForEvent('filechooser', { timeout: 5000 })
  await click('Send photo')
  await (await chooser).setFiles('assets/frog.png')
  await p.getByRole('button', { name: 'Expand photo' }).waitFor({ timeout: 7000 })
  await click('Plan a walk')
  await click('Send invitation')
  await click('Chats', b)
  await see('Walk from Café', b)
  await click('Message Allen', b)
  await click('Accept walk', b)
  await see('Walk together', b)
  await click('Walk together', b)
  await click('Start walking', b)
  await see('Discard walk', b)
  await b.waitForTimeout(3600)
  await b.context().setGeolocation({ latitude: -6.74989, longitude: 39.2, accuracy: 5 })
  await see('12 m', b)
  now += 6000
  await click('Finish walk', b)
  await see('First steps', b)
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
  await see('You')

  await click('Leaderboard')
  await click('Open badges')
  await click('Switch badge layout')
  await click('First steps')
  await click('Wear it')
  await p.waitForTimeout(500)
  await click('First steps')
  await click('Show a friend')
  await click('Show Callum')
  await click('Close')
  await click('Shop')
  await click('Heart glasses')
  await click('Buy for 5 km')
  await see('6.6 km to spend')
  await click('Wardrobe')
  await click('Close')
  await click('Leaderboard')
  await click('Month')
  await click('Year')
  await click('Walk history')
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

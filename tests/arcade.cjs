const { chromium } = require('playwright')
const assert = require('node:assert/strict')
;(async () => {
  const { createApp } = await import('../server/index.mjs')
  const { levels, daily, today } = await import('../src/arcade/game.ts')
  const server = createApp(':memory:')
  await new Promise((r) => server.listen(0, '127.0.0.1', r))
  const base = 'http://127.0.0.1:' + server.address().port
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH })
  const p = await browser.newPage({
    viewport: { width: 390, height: 820 },
    isMobile: true,
    hasTouch: true,
  })
  const errors = []
  p.on('pageerror', (e) => {
    errors.push(e.message)
    console.error(e.message.slice(0, 180))
  })
  const snap = async (name) => {
    if (process.env.CAPTURE_DIR) {
      await p.waitForTimeout(720)
      await p.screenshot({ path: process.env.CAPTURE_DIR + '/' + name + '.png' })
    }
  }
  const api = async (path, data, token = '') => {
    const res = await fetch(base + '/api/' + path, {
      method: 'POST',
      body: JSON.stringify(data),
      headers: { 'X-CampusPal-Format': '2', Authorization: 'Bearer ' + token },
    })
    assert.equal(res.status, 200)
    return res.json()
  }
  const account = (login, face, code) =>
    api('signup', {
      name: login,
      login,
      face,
      code,
      circle: 'Pal club',
      password: 'test-pass-12345',
    })
  const btn = (name) => p.getByRole('button', { name, exact: true }).last()
  const tap = (name) => btn(name).click({ timeout: 8000 })
  const shoot = async (a) => {
    const rad = (a * Math.PI) / 1800
    await p.waitForTimeout(470)
    await p.mouse.move(194, 465)
    await p.mouse.down()
    await p.mouse.move(194 + Math.sin(rad) * 177, 465 - Math.cos(rad) * 177, { steps: 11 })
    await p.waitForTimeout(140)
    await p.mouse.up()
  }
  try {
    const a = await account('Allen', 0),
      b = await account('Priya', 2, a.state.code),
      c = await account('Mina', 5, a.state.code)
    const post = (token, route, angle) => api('arcade', { op: 'story', route, angle }, token)
    await post(b.token, 0, 12)
    await post(c.token, 0, 22)
    await p.addInitScript((token) => localStorage.setItem('campuspal.session', token), a.token)
    await p.goto(base)
    await btn('Play story').waitFor({ timeout: 14000 })
    await snap('home')
    await tap('Play story')
    await snap('play')
    await shoot(0)
    await btn('Continue').waitFor({ timeout: 7000 })
    await snap('win')
    await tap('Return home')
    await tap('Achievements')
    await snap('awards')
    await tap('First class')
    await snap('case')
    await tap('Back')
    await tap('Leaderboard')
    await btn('Shots by Allen').waitFor({ timeout: 10000 })
    await snap('rank')
    await post(b.token, 1, levels[1].angle)
    await p.waitForFunction(
      () => document.body.innerText.includes('pts to pass Priya'),
      {},
      { timeout: 14000 },
    )
    await snap('updated')
    console.log('Live circle updated')
    await tap('World')
    await tap('Join world board')
    await btn('Leave world board').waitFor({ timeout: 8000 })
    await snap('world')
    await tap('Circle')
    await tap('Shots by Priya')
    await tap('Race route 1')
    await shoot(0)
    await btn('Continue').waitFor({ timeout: 8000 })
    await snap('race')
    await tap('Return home')
    await tap('Play story')
    for (let i = 1; i < 12; i++) {
      await shoot(levels[i].angle)
      await btn('Continue').waitFor({ timeout: 7800 })
      console.log('Route', i + 1)
      if (i === 11) await tap('Return home')
      else await tap('Continue')
    }
    await tap('Postcards')
    await snap('album')
    await tap('Back')
    await tap('Daily Cup')
    for (let i = 0; i < 7; i++) {
      await p
        .getByText('DAILY CUP  ·  ' + (i + 1) + ' / 7', { exact: true })
        .waitFor({ timeout: 9000 })
      await shoot(daily(today(), i).angle)
    }
    await btn('Daily ranks').waitFor({ timeout: 7000 })
    await snap('cup')
    await tap('Daily ranks')
    await btn('Shots by Allen').waitFor({ timeout: 10000 })
    await tap('Shots by Allen')
    await tap('Replay ' + today() + ' 0')
    await tap('Play replay')
    await p.waitForTimeout(1950)
    await tap('Back')
    await tap('Map')
    await tap('Play')
    await p.setViewportSize({ width: 320, height: 550 })
    await snap('small')
    const state = await api('arcade', { op: 'progress' }, a.token)
    assert.equal(state.clears, 1)
    assert.equal(state.story.length, 12)
    assert.deepEqual(errors, [])
    console.log('Arcade tests passed')
  } catch (e) {
    console.error(e.message.slice(0, 430), (await p.locator('body').innerText()).slice(0, 230))
    await snap('error')
    process.exitCode = 1
  } finally {
    await browser.close()
    server.close()
  }
})()

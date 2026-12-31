import {
  attack,
  AMBUSH,
  END,
  HZ,
  start,
  tick,
  points,
  course,
  encode,
  decode,
  ready,
  diveWindow,
} from '../play/flight.mjs'
import { colors, renderer } from '../play/paint.mjs'
import { dayId, nameOK } from '../play/rules.mjs'
import { audio, play, icon } from '../play/ui.mjs'

const main = document.querySelector('main')!
const view = renderer(document.querySelector('canvas'))
const $ = (id: string) => document.getElementById(id)!
const key = 'campuspal.harbor.1'
const pref = {
  name: 'Kito',
  sound: true,
  motion: !matchMedia('(prefers-reduced-motion:reduce)').matches,
  toggle: false,
  best: 0,
  record: 0,
  runs: 0,
  shards: 0,
  kills: 0,
  chain: 0,
  rings: 0,
  escapes: 0,
  duels: 0,
  daily: 0,
  day: 0,
  style: 0,
}
let saved = true
try {
  const old = JSON.parse(localStorage.getItem('campuspal.sabotage.1') || '{}')
  Object.assign(
    pref,
    { name: old.name || 'Kito', motion: old.motion ?? pref.motion, sound: old.sound ?? true },
    JSON.parse(localStorage.getItem(key) || '{}'),
  )
} catch {
  saved = false
}
if (!nameOK(pref.name)) pref.name = 'Kito'
function save() {
  try {
    localStorage.setItem(key, JSON.stringify(pref))
  } catch {
    saved = false
  }
}
const fx = (name: string) => {
  if (pref.sound) play(name)
}
const fmt = (v: number) => v.toLocaleString('en-US')
const btn = (a: string, s: string, ic = '', css = '') =>
  `<button data-a="${a}" class="${css}">${icon(ic)}${s}</button>`
const mini = (a: string, title: string, ic: string) =>
  btn(a, `<span class="sr">${title}</span>`, ic, 'mini')
const back = btn('home', 'Back', 'back', 'quiet')
const button = btn('play', 'Play', 'play', 'go')
const instructions = () =>
  pref.toggle ? 'Tap to hook · Tap again to release' : 'Hold to hook · Release on gold'
const seed = () => crypto.getRandomValues(new Uint32Array(1))[0] || 1
let flight = start(course(1)),
  ghost: ReturnType<typeof start> | null = null
let rival: ReturnType<typeof decode> | null = null
let mode = 'home',
  day = false,
  practice = false,
  held = false,
  pressed = -1,
  acc = 0,
  last = 0,
  freeze = 0,
  started = false,
  lastScore = -1
const styleNames = ['Crimson', 'Lagoon', 'Violet', 'Solar', 'Moonlight']
function unlocked(i: number) {
  return [true, pref.shards >= 30, pref.chain >= 5, pref.kills >= 15, pref.duels >= 1][i]
}
function panel(title: string, body: string) {
  main.innerHTML = `<section><h2>${title}</h2>${body}</section>`
}
function home() {
  rival = null
  mode = 'home'
  practice = false
  day = false
  if (location.hash) history.replaceState(null, '', location.pathname)
  document.body.className = pref.motion ? '' : 'still'
  main.innerHTML = `<header><div>${btn('profile', pref.name, 'star', 'badge')}</div><div>${btn('records', fmt(pref.best), 'cup', 'badge')}${mini('settings', 'Settings', 'gear')}</div></header>
 <div class="branding"><h1><img src="wordmark.svg" alt="CampusPal"></h1><div class="city">Dar es Salaam</div></div>
 <button class="hero" data-a="pose" aria-label="Meet Kito and Mango"><span>Story</span></button>
 <div class="cinders" aria-hidden="true">${Array.from({ length: 18 }, (_, i) => `<i style="left:${(i * 19) % 99}%;animation-delay:-${i * 1.7}s;animation-duration:${4 + (i % 5)}s"></i>`).join('')}</div>
 <footer>${button}<nav>${btn('daily', 'Daily', 'calendar')}${btn('style', 'Style', 'shirt')}${btn('records', 'Medals', 'medal')}${btn('modes', 'Arcade', 'map')}</nav></footer>`
}
function settings() {
  mode = 'settings'
  panel(
    'Your player',
    `<label>Runner name<input maxlength="12" value="${pref.name}" id="name"></label>
 ${btn('sound', 'Sound · ' + (pref.sound ? 'On' : 'Off'))}
 ${btn('motion', 'Extra motion · ' + (pref.motion ? 'On' : 'Off'))}
 ${btn('toggle', 'Controls · ' + (pref.toggle ? 'Tap twice' : 'Hold & release'))}
 <p id="info">${saved ? 'Your name travels with race links.' : 'Storage unavailable. Progress is temporary.'}</p>${btn('save', 'Save', 'check', 'primary')}`,
  )
}
function story() {
  panel(
    'Kito & Mango',
    '<p>Above Dar es Salaam, a flying guard has trapped your pal Mango. You have 36 seconds to get him home.</p><p>Hook a beacon, then release when it turns gold. Your dash breaks drones. On pink, release early to dive for an 850-point ring. When the guard fires, watch the closing ring around Kito. Cut the line on red. Hold on blue. Keep that pose until impact. Return four shots to free Mango. Then hit the white sweet spot to send him after a drone.</p>' +
      btn('play', 'Fly', 'play', 'primary') +
      btn('practice', 'Try training') +
      back,
  )
}
function styles() {
  mode = 'style'
  const i = pref.style
  panel(
    'Scarf studio',
    `<div class="sample" style="--t:${colors[i]}"><canvas id="preview" aria-label="In-flight style preview" width="510" height="365"></canvas><b>${styleNames[i]}</b></div>
 <div class="swatches">${colors.map((c, n) => `<button data-a="color${n}" aria-label="${styleNames[n]}" style="background:${c}">${icon(n === i ? 'check' : unlocked(n) ? '' : 'lock')}</button>`).join('')}</div>
 <p id="status">In-flight scarf and trail · ${pref.shards} shards</p>
 ${back}`,
  )
}
function records() {
  const awards = [
    ['First crossing', pref.escapes, 1],
    ['Chain reaction', pref.chain, 5],
    ['Drone hunter', pref.kills, 15],
    ['Ring diver', pref.rings, 3],
    ['Friendly fire', pref.duels, 1],
  ]
  panel(
    'Your medals',
    `<h3>${fmt(pref.best)} best</h3><p>${pref.runs} runs · ${pref.shards} shards · ${fmt(pref.day === dayId() ? pref.daily : 0)} daily best</p>
 ${awards.map(([label, v, total]) => `<div class="stat">${icon(+v >= +total ? 'medal' : 'lock')}${label}<b>${Math.min(+v, +total)} / ${total}</b></div>`).join('')}
 ${btn('practice', 'Training', 'play', 'primary')}${back}`,
  )
}
function modes() {
  panel(
    'Arcade',
    `<p>Learn the ropes at half speed. Training has unlimited hearts and gives no rewards.</p>
 ${btn('practice', 'Training', 'play', 'primary')}
 ${btn('echo', 'Echo Run', 'star')}
 ${btn('classic', 'Sabotage · Daily Cup', 'cup')}${back}`,
  )
}
function lobby() {
  const hash = location.hash
  if (!hash.startsWith('#fly=')) return home()
  try {
    rival = decode(hash.slice(5))
    panel(
      'Rival run',
      `<h3>${rival.name} · ${fmt(rival.score)}</h3><p>Race the recorded run on the same skyline. The blue scarf marks your rival.</p>${btn('play', 'Race now', 'play', 'primary')}${back}`,
    )
  } catch {
    panel('Broken link', '<p>Ask for the full CampusPal link.</p>' + back)
  }
}
function begin(again = false) {
  const map = rival?.map ?? (again ? flight.map : course(day ? dayId() : seed()))
  flight = start(map)
  ghost = rival ? start(map) : null
  started = false
  view.reset()
  resume()
}
function resume() {
  mode = 'flight'
  held = false
  pressed = -1
  last = performance.now()
  acc = 0
  freeze = 0
  lastScore = -1
  document.body.classList.add('run')
  main.innerHTML = `<header><div class="points"><small>${practice ? 'TRAINING' : day ? 'DAILY' : 'SCORE'}</small><b id="points"></b></div>
 <div class="time"><b id="time"></b><i id="hp"></i></div>${mini('pause', 'Pause', 'pause')}</header>
 <div id="banner" aria-live="polite"></div>
 <div class="guide"><div id="streak"></div><strong id="tip"></strong><small id="help"></small></div>`
  view.draw(flight, ghost, 0, colors[pref.style], pref.motion, rival?.name)
  hud()
}
function set(id: string, txt: string) {
  const el = $(id)
  if (el.textContent !== txt) el.textContent = txt
}
function hud() {
  const s = flight
  if (lastScore !== points(s)) {
    set('points', fmt(points(s)))
    lastScore = points(s)
  }
  set('time', Math.ceil((END - s.t) / HZ) + 's')
  set('hp', practice ? '∞' : '♥'.repeat(s.hp))
  set(
    'streak',
    rival
      ? `${rival.name} · ${fmt(points(ghost!))} / ${fmt(rival.score)}`
      : s.streak
        ? `${s.streak} PERFECT  ·  ×${Math.min(5, s.streak)}`
        : '',
  )
  const wave = attack(s)
  if (wave && wave.left <= 42) {
    const tip =
      s.held === wave.brace
        ? wave.brace
          ? 'KEEP HOLDING'
          : 'STAY FREE'
        : wave.brace
          ? pref.toggle
            ? 'TAP TO HOLD'
            : 'HOLD TO BLOCK'
          : pref.toggle
            ? 'TAP TO CUT'
            : 'RELEASE TO CUT'
    set('tip', tip)
    $('tip').className = wave.brace ? 'block' : 'cut'
    set(
      'help',
      wave.charged
        ? 'Stay like this until impact'
        : wave.brace
          ? 'Brace against the blast'
          : 'The line is live! Let go',
    )
    return
  }
  set(
    'tip',
    !started
      ? instructions()
      : diveWindow(s)
        ? pref.toggle
          ? 'TAP TO DIVE'
          : 'LET GO TO DIVE'
        : s.dive
          ? 'Dive!'
          : s.flip
            ? 'Catch the next hook'
            : ready(s)
              ? pref.toggle
                ? 'TAP NOW'
                : 'RELEASE NOW'
              : s.hook >= 0
                ? 'Wait for gold'
                : s.dash
                  ? 'Dash through drones!'
                  : pref.toggle
                    ? 'Tap to hook'
                    : 'Hold to hook',
  )
  set(
    'help',
    !started
      ? 'Save Mango from the guard · 36 seconds'
      : wave
        ? wave.brace
          ? 'Blue blast · hold when the ring closes'
          : 'Red surge · cut when the ring closes'
        : diveWindow(s)
          ? 'Pink for the ring · wait for gold to dash'
          : s.armor === 0
            ? s.map.version >= 3
              ? 'Bullseye sends Mango after a drone · +500'
              : 'Mango is free!  +1,500'
            : s.map.version >= 3 && s.t > 795
              ? `${4 - s.armor} / 4 returned   ·   Red cut   ·   Blue hold`
              : s.t >= AMBUSH - 60
                ? 'Break the shield with four perfect launches'
                : s.t < 430
                  ? 'Dodge red drones or hit them during a dash'
                  : s.t < 795
                    ? 'Release on the white ring for 75 extra points'
                    : `${s.shards} shards  ·  ${s.kills} drones`,
  )
  $('tip').className = diveWindow(s) ? 'dive' : ready(s) ? 'lit' : ''
}
function pause() {
  if (mode !== 'flight') return
  mode = 'pause'
  held = false
  panel('Paused', btn('resume', 'Resume', 'play', 'primary') + btn('again', 'Restart') + back)
}
function effects() {
  const s = flight
  for (const e of s.events) {
    if (e === 'hook') {
      fx('place')
      continue
    }
    if (e === 'cut') {
      fx('land')
      continue
    }
    if (e === 'dive') {
      fx('jump')
      continue
    }
    if (e === 'bounce') continue
    if (pref.motion) view.burst(s, e)
    if (e === 'shard') {
      fx('coin')
      continue
    }
    if (e === 'strike' || e === 'rescue') {
      fx(e === 'rescue' ? 'win' : 'double')
      freeze = pref.motion ? (e === 'rescue' ? 0.098 : 0.065) : 0
    } else fx(e === 'hurt' ? 'crash' : e === 'smash' ? 'star' : 'double')
    if (e === 'hurt' || e === 'smash' || e === 'ring') freeze = pref.motion ? 0.052 : 0
    const el = $('banner')
    el.textContent =
      e === 'assist'
        ? 'MANGO +500'
        : e === 'strike'
          ? s.map.version >= 3
            ? 'RETURN +300'
            : 'SHIELD HIT'
          : e === 'rescue'
            ? 'MANGO SAVED!'
            : e === 'ring'
              ? 'RING +850'
              : e === 'miss'
                ? 'MISSED!'
                : e === 'hurt'
                  ? s.failed === s.t - 1
                    ? 'GUARD HIT!'
                    : 'HIT!'
                  : e === 'smash'
                    ? 'SMASH +240'
                    : e === 'bullseye'
                      ? 'BULLSEYE +' + (75 + 50 * Math.min(5, s.streak))
                      : 'PERFECT +' + 50 * Math.min(5, s.streak)
    el.getAnimations().forEach((a) => a.cancel())
    el.animate(
      [
        { opacity: 1, transform: pref.motion ? 'scale(1.2)' : 'none' },
        { opacity: 1, offset: 0.56 },
        { opacity: 0 },
      ],
      { duration: e === 'rescue' ? 960 : 420, fill: 'forwards' },
    )
  }
}
let landedAt = 0,
  landingDone = false
function drawLanding(now: number) {
  const surface = $('curtain')
  if (surface)
    view.ending(
      surface,
      colors[pref.style],
      pref.motion ? (now - landedAt) / 1000 : 2,
      Boolean(flight.hp && !flight.armor),
    )
}
function frame(now: number) {
  requestAnimationFrame(frame)
  if (mode === 'results' && pref.motion && now - last >= 33 && !landingDone) {
    landingDone = now - landedAt >= 6000
    drawLanding(now)
    last = now
    return
  }
  if (mode === 'style') {
    if (now - last >= 33 && $('preview')) {
      view.portrait($('preview'), colors[pref.style], pref.motion ? now / 1000 : 1)
      last = now
    }
    return
  }
  if (mode !== 'flight') return
  if (!started) {
    if (now - last >= (pref.motion ? 33 : 250)) {
      view.draw(
        flight,
        ghost,
        Math.min(0.05, (now - last) / 1000),
        colors[pref.style],
        pref.motion,
        rival?.name,
      )
      last = now
    }
    return
  }
  const dt = Math.min(0.1, Math.max(0, (now - last) / 1000))
  last = now
  if (freeze > 0) {
    freeze -= dt
    return
  }
  acc += dt * HZ * (practice ? 0.53 : 1)
  if (acc < 1) return
  const previousTick = flight.t
  while (acc >= 1 && !flight.ended) {
    tick(flight, held)
    if (practice) flight.hp = 3
    if (ghost && rival) tick(ghost, rival.moves.has(ghost.t) ? !ghost.held : ghost.held)
    effects()
    acc--
    if (freeze > 0) break
  }
  view.draw(
    flight,
    ghost,
    (flight.t - previousTick) / HZ,
    colors[pref.style],
    pref.motion,
    rival?.name,
  )
  hud()
  if (flight.ended) finish()
}
function finish() {
  mode = 'results'
  const s = flight,
    score = points(s)
  const record = score > pref.best
  const before = colors.map((_, i) => unlocked(i))
  if (!practice) {
    pref.best = Math.max(pref.best, score)
    pref.chain = Math.max(pref.chain, s.best)
    pref.kills += s.kills
    pref.rings += s.rings
    pref.shards += s.shards
    pref.runs++
    if (s.hp) pref.escapes++
    if (rival) pref.duels++
    if (day) {
      pref.daily = Math.max(pref.day === s.map.seed ? pref.daily : 0, score)
      pref.day = s.map.seed
    }
    save()
  }
  const gained = styleNames.filter((_, i) => !before[i] && unlocked(i))
  fx(s.hp ? 'win' : 'land')
  const title = practice
    ? 'Training done'
    : rival
      ? score === rival.score
        ? 'Tied!'
        : score > rival.score
          ? 'You won!'
          : 'So close!'
      : s.hp
        ? s.armor
          ? 'Time up!'
          : 'Mango saved!'
        : 'Caught!'
  panel(
    title,
    `<canvas id="curtain" width="660" height="230" aria-hidden="true" class="${s.hp && !s.armor ? 'saved' : ''}"></canvas><div class="finish"><h3>${fmt(score)}</h3></div>
 <p>${rival ? `${rival.name} scored ${fmt(rival.score)}` : practice ? 'Practice score' : record ? 'New personal best' : 'Best ' + fmt(pref.best)}</p>
 <div class="stat">${icon('star')}${s.shards} shards · ${s.kills} drones · ${s.rings} rings${s.assists ? ' · ' + s.assists + ' assists' : ''}</div>
 <p>${gained.length ? 'Unlocked · ' + gained.join(', ') : s.perfect === 0 ? 'Release as the hook turns gold to launch a dash.' : s.hp ? (s.armor ? (s.map.version >= 3 ? 'Red means cut. Blue means hold. Stay there until impact to return four shots.' : 'Land four perfect launches in the last 12 seconds to rescue Mango.') : 'Send your ghost. Who can beat it?') : 'Chain gold releases to fly through red drones.'}</p>
 ${btn('again', 'Run again', 'play', 'primary')}${practice ? '' : btn('share', 'Challenge a friend', 'share') + btn('pass', 'Pass the phone', 'play')}${back}`,
  )
  landingDone = false
  landedAt = performance.now()
  drawLanding(landedAt)
}
function share() {
  const url = 'https://allen739.github.io/campuspal/play/#fly=' + encode(flight, pref.name)
  panel(
    'Send a ghost',
    `<h3>${fmt(points(flight))} to beat</h3>
 <p>The link includes your name and moves. Anyone with it can race your ghost.</p>
 <input id="url" readonly aria-label="Race link" value="${url}">${btn('send', 'Share run', 'share', 'primary')}${btn('copy', 'Copy link')}${back}`,
  )
}
async function send(copy: boolean) {
  const link = $('url') as HTMLInputElement
  const data = {
    title: 'CampusPal',
    text: `I hit ${fmt(points(flight))} on CampusPal. Beat my ghost!`,
    url: link.value,
  }
  const cap = (window as any).Capacitor
  try {
    if (!copy && cap?.isNativePlatform()) return await cap.Plugins.Share.share(data)
    if (!copy && navigator.share) return await navigator.share(data)
    await navigator.clipboard.writeText(link.value)
    document.querySelector('[data-a=copy]')!.textContent = 'Copied!'
  } catch {
    link.select()
  }
}

function control(on: boolean) {
  if (on) {
    audio()
    if (!started) {
      started = true
      last = performance.now()
    }
  }
  if (pref.toggle) {
    if (on) held = !held
  } else held = on
}
main.addEventListener('pointerdown', (e) => {
  if (mode !== 'flight' || pressed !== -1 || (e.target as Element).closest('button')) return
  pressed = e.pointerId
  main.setPointerCapture(pressed)
  control(true)
})
for (const event of ['pointerup', 'pointercancel', 'lostpointercapture'])
  main.addEventListener(event, (e) => {
    if ((e as PointerEvent).pointerId === pressed) {
      pressed = -1
      control(false)
    }
  })
window.addEventListener('keydown', (e) => {
  if (e.repeat) return
  if (e.key === 'Escape') {
    if (mode === 'flight') pause()
    else if (mode === 'pause') resume()
    else home()
    return
  }
  if (mode === 'flight' && e.code === 'Space') {
    e.preventDefault()
    control(true)
  }
})
window.addEventListener('keyup', (e) => {
  if (mode === 'flight' && e.code === 'Space') control(false)
})
main.addEventListener('click', (e) => {
  const b = (e.target as Element).closest('button'),
    a = b?.dataset.a
  if (!a || !b) return
  audio()
  fx('button')
  if (a.startsWith('color')) {
    const n = +a.slice(-1)
    if (unlocked(n)) {
      pref.style = n
      save()
      styles()
    } else
      set(
        'status',
        [
          '',
          'Collect 30 shards',
          'Chain 5 perfect releases',
          'Smash 15 drones',
          'Finish a friend challenge',
        ][n],
      )
    return
  }
  switch (a) {
    case 'play':
    case 'daily':
    case 'practice':
      day = a === 'daily'
      practice = a === 'practice'
      return begin()
    case 'profile':
    case 'settings':
      return settings()
    case 'home':
      return home()
    case 'style':
      return styles()
    case 'records':
      return records()
    case 'modes':
      return modes()
    case 'pause':
      return pause()
    case 'resume':
      return resume()
    case 'again':
      return begin(true)
    case 'share':
      return share()
    case 'pass': {
      rival = decode(encode(flight, pref.name))
      day = false
      panel(
        'Next runner',
        '<h3>' +
          fmt(rival.score) +
          ' to beat</h3><p>Hand over the phone. Follow the blue ghost, or find your own way across.</p>' +
          btn('play', 'Race ghost', 'play', 'primary') +
          back,
      )
      return
    }
    case 'copy':
    case 'send':
      return send(a === 'copy')
    case 'echo':
      return location.assign('echo.html')
    case 'classic':
      return location.assign('sabotage.html')
    case 'pose':
      fx('jump')
      return story()
    case 'sound':
    case 'motion':
    case 'toggle':
      pref[a] = !pref[a]
      b.textContent =
        a === 'toggle'
          ? 'Controls · ' + (pref.toggle ? 'Tap twice' : 'Hold & release')
          : (a === 'motion' ? 'Extra motion' : 'Sound') + ' · ' + (pref[a] ? 'On' : 'Off')
      return
    case 'save': {
      const n = ($('name') as HTMLInputElement).value.trim()
      if (!nameOK(n)) return set('info', 'Use 1–12 letters, numbers, spaces, _ or -')
      pref.name = n
      save()
      return home()
    }
  }
})
window.addEventListener('resize', () => {
  view.size()
  if (mode === 'flight' || mode === 'pause')
    view.draw(flight, ghost, 0, colors[pref.style], pref.motion, rival?.name)
})
document.addEventListener('visibilitychange', () => {
  if (document.hidden) pause()
})
window.addEventListener('blur', pause)
window.addEventListener('hashchange', () => {
  mode = 'home'
  document.body.classList.remove('run')
  lobby()
})
lobby()
requestAnimationFrame(frame)

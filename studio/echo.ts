import { island } from './island.mjs'
import {
  comboBonus,
  create,
  beats,
  multipliers,
  take,
  locked,
  length,
  invite,
  challenge,
} from '../play/echo.mjs'
import { icon, audio, play } from '../play/ui.mjs'
import { nameOK, dayId } from '../play/rules.mjs'

const $ = (sel: string) => document.querySelector<HTMLElement>(sel)!
const main = $('main'),
  storeKey = 'campuspal.sabotage.1'
const profile = {
  name: 'Mango',
  coins: 0,
  sound: true,
  motion: !matchMedia('(prefers-reduced-motion:reduce)').matches,
  skin: 0,
  echoBest: 0,
  echoDay: 0,
  echoToday: 0,
  echoWins: 0,
}
let persistent = true
try {
  Object.assign(profile, JSON.parse(localStorage.getItem(storeKey) || '{}'))
} catch {
  persistent = false
}
if (!nameOK(profile.name)) profile.name = 'Mango'
function save() {
  try {
    localStorage.setItem(storeKey, JSON.stringify(profile))
  } catch {
    persistent = false
  }
}
const fx = (id: string) => {
  if (profile.sound) play(id)
}
const btn = (action: string, label: string, ic = '', cls = '') =>
  `<button data-a="${action}" class="${cls}">${icon(ic)}${label}</button>`
const quality = ['', 'violet', 'teal', '', '', 'gold']
const panel = (title: string, body: string) => {
  main.innerHTML = `<section><h2>${title}</h2>${body}</section>`
}
const back = btn('home', 'Menu', 'back', 'small')
const scene = setup()
function setup() {
  try {
    return island($('canvas'), profile.skin, profile.motion)
  } catch {
    panel(
      'CampusPal',
      '<p>Echo Run needs WebGL 2. Try another browser or play our 2D race here.</p><a href="sabotage.html">Open Sabotage</a>',
    )
    throw Error('WebGL initialization failed')
  }
}
let run = create(1),
  rival: ReturnType<typeof invite> | undefined,
  mode = 'home',
  lap = 0,
  lane = 1,
  progress = 0,
  hearts = 3,
  armed = false,
  daily = false
let last = 0,
  paused = false,
  seed = 1,
  lapScore = 0,
  dirty = true
function home() {
  mode = 'home'
  paused = false
  rival = undefined
  daily = false
  dirty = true
  if (location.hash) history.replaceState(null, '', location.pathname)
  main.innerHTML = `<header>
 ${btn('stats', String(profile.echoBest), 'cup', 'chip')}
 <div>${btn('shop', String(profile.coins), 'coin', 'chip')}${btn('settings', '<span class="sr">Settings</span>', 'gear', 'circle')}</div></header>
 <div class="logo"><h1>Campus<i>Pal</i></h1><strong>✦ &nbsp; ECHO RUN &nbsp; ✦</strong></div>
 <footer>
 ${btn('start', 'PLAY', 'play', 'start')}
 <nav>${btn('daily', 'Daily', 'calendar')}${btn('harbor', 'CampusPal', 'play')}${btn('shop', 'Closet', 'shirt')}</nav>
 </footer>`
}
function start(isDaily = false, again = false) {
  if (!again) {
    daily = isDaily
    seed = rival?.seed ?? (daily ? dayId() : crypto.getRandomValues(new Uint32Array(1))[0] || 1)
  }
  run = create(seed)
  if (rival) for (const c of rival.first) take(run, +c)
  hearts = 3
  armed = false
  prepare()
}
function prepare() {
  mode = 'pre'
  paused = false
  dirty = true
  lane = 1
  progress = 0
  armed = false
  lap = run.tape.length / length
  lapScore = run.score
  const hint =
    lap === 0
      ? 'Tap a lane or swipe to steer. Every lane you take closes at that gate next lap.'
      : lap === 1
        ? (rival
            ? `${rival.name} left you their first lap. Beat ${rival.target} points.`
            : 'Your first route is now red.') +
          ' Dodge the X or arm Steal to take one blocked prize.'
        : 'The route you left is the only way through. Gold now pays 20 points!'
  const trail =
    lap === 0
      ? ''
      : '<div class="route" aria-label="Your blocked lanes">' +
        Array.from(
          { length },
          (_, i) =>
            '<div>' +
            [0, 1, 2].map((k) => (locked(run, i, k) ? '<i>×</i>' : '<i></i>')).join('') +
            '</div>',
        ).join('') +
        '</div>'
  panel(
    rival && lap === 1 ? rival.name + '’s echo' : daily ? 'Daily run' : 'Echo Run',
    `<h3>LAP ${lap + 1} / 3 &nbsp; · &nbsp; ${multipliers[lap]}×</h3>
 <p>${hint}</p>${trail}<div class="legend">${[1, 2, 5].map((v) => `<b class="${quality[v]}">${v === 5 ? '★ ' : ''}${v * multipliers[lap]}</b>`).join('')}</div>
 <p>${lap === 0 ? 'Three different colors in a row earn +12. Gold pays 20 on lap three.' : `${run.score} points banked`}</p>
 ${btn('go', lap ? 'Run next lap' : 'Run the pier', 'play', 'yellow')}${back}`,
  )
}
function resume() {
  mode = 'race'
  paused = false
  dirty = true
  last = performance.now()
  main.innerHTML = `<header><b class="chip" id="lap">Lap ${lap + 1}/3 · ${multipliers[lap]}×</b><b class="chip" id="score"></b>${btn('pause', '<span class="sr">Pause</span>', 'pause', 'circle')}</header>
 <div class="track"><div id="meter"></div></div><div id="ribbon"><div class="lives"></div><div id="combo"></div></div>
 <div id="hit"></div><div id="deck"><div id="special"></div><div id="lanes"></div></div>`
  hud()
}
function hud() {
  $('#score').innerHTML = icon('star') + run.score
  $('.lives').textContent = '♥'.repeat(hearts) + (rival ? '  /  Beat ' + rival.target : '')
  $('#combo').innerHTML =
    [1, 2, 5]
      .map(
        (v) =>
          `<i class="${run.chain.includes(v) ? quality[v] : ''}">${run.chain.includes(v) ? '✓' : v === 5 ? '★' : v}</i>`,
      )
      .join('') +
    ' +' +
    comboBonus
  const i = run.tape.length % length
  $('#special').innerHTML =
    lap === 0
      ? 'Tap a lane or swipe'
      : run.steal
        ? btn('arm', armed ? 'Steal armed · cancel' : 'Steal one X', 'star', armed ? 'yellow' : '')
        : 'Steal used'
  $('#lanes').innerHTML = run.gates[i]
    .map((v: number, k: number) => {
      const blocked = locked(run, i, k)
      return btn(
        String(k),
        `${blocked ? '× ' : v === 5 ? '★ ' : ''}${v * multipliers[lap]}`,
        '',
        `${blocked && !armed ? 'blocked' : quality[v]} ${lane === k ? 'selected' : ''}`,
      )
    })
    .join('')
}
function steer(k: number) {
  if (mode !== 'race' || paused || lane === k || k < 0 || k > 2) return
  lane = k
  fx('button')
  hud()
}
function pause() {
  if (mode !== 'race' || paused) return
  paused = true
  panel('Paused', btn('go', 'Resume', 'play', 'yellow') + btn('again', 'Restart') + back)
}
function cross() {
  const steal = locked(run, run.tape.length % length, lane)
  const bonus =
    run.chain.length === 2 && !run.chain.includes(run.gates[run.tape.length % length][lane])
  const points = take(run, lane, armed)
  if (!points) {
    fx('crash')
    hearts--
    progress = 0
    if (!hearts) {
      mode = 'lost'
      dirty = true
      panel(
        'Echo caught you',
        `<p>Lap ${lap + 1} · ${run.score} points</p>` +
          btn('again', 'Retry route', 'play', 'yellow') +
          back,
      )
      return
    }
    lane = run.gates[run.tape.length % length].findIndex(
      (_: number, i: number) => !locked(run, run.tape.length % length, i),
    )
  } else {
    if (steal) armed = false
    scene.burst(false)
    fx(steal || bonus ? 'double' : points >= 5 ? 'star' : 'coin')
    progress -= 1
    if (run.tape.length === length * 3) return finish()
    if (run.tape.length % length === 0) {
      fx('win')
      return prepare()
    }
  }
  hud()
  const hit = $('#hit')
  hit.textContent = points
    ? `${bonus ? 'TRIO ' : steal ? 'STEAL ' : ''}+${points}`
    : '−1 ♥  Rewind!'
  hit.getAnimations().forEach((a) => a.cancel())
  hit.animate(
    [
      { opacity: 1, transform: 'translateY(0)' },
      { opacity: 0, transform: 'translateY(-26px)' },
    ],
    { duration: 690, fill: 'both' },
  )
}
function finish() {
  mode = 'won'
  dirty = true
  fx('win')
  scene.burst(true)
  const earnings = 5 + hearts * 2
  profile.coins += earnings
  profile.echoWins++
  profile.echoBest = Math.max(profile.echoBest, run.score)
  if (daily) {
    profile.echoToday = Math.max(profile.echoDay === seed ? profile.echoToday : 0, run.score)
    profile.echoDay = seed
  }
  save()
  const title = rival
    ? run.score > rival.target
      ? 'You won!'
      : run.score === rival.target
        ? 'Dead heat!'
        : 'So close!'
    : 'Pier cleared!'
  panel(
    title,
    `<h3>${run.score} points</h3>
 <p>${rival ? `${rival.name} scored ${rival.target}` : `Final lap +${run.score - lapScore} · Best ${profile.echoBest}`} · +${earnings} coins</p>
 ${btn('share', 'Challenge a friend', 'share', 'yellow')}${btn('again', 'Retry route', 'play')}${back}`,
  )
}
function share() {
  const url = 'https://allen739.github.io/campuspal/play/#echo=' + challenge(run, profile.name)
  panel(
    'Pass your echo',
    `<p>Your friend inherits your first lap and tries to beat ${run.score}. Your nickname and moves travel in the link.</p><input readonly id="link" aria-label="Challenge link" value="${url}">` +
      btn('send', 'Send', 'share', 'yellow') +
      btn('copy', 'Copy link') +
      back,
  )
}
async function send(copy: boolean) {
  const link = $('#link') as HTMLInputElement
  const data = {
    title: 'CampusPal',
    text: `I scored ${run.score}. Can you beat my echo?`,
    url: link.value,
  }
  const cap = (window as any).Capacitor
  try {
    if (!copy && cap?.isNativePlatform()) return await cap.Plugins.Share.share(data)
    if (!copy && navigator.share) return await navigator.share(data)
    await navigator.clipboard.writeText(link.value)
    $('[data-a=copy]').textContent = 'Copied!'
  } catch {
    link.select()
  }
}

function settings() {
  panel(
    'Runner',
    `<label>Nickname<input id="name" maxlength="12" value="${profile.name}"></label>
 ${btn('sound', 'Sound ' + (profile.sound ? 'on' : 'off'))}${btn('motion', 'Extra motion ' + (profile.motion ? 'on' : 'off'))}
 <p id="note">${persistent ? 'Saved on this device' : 'Device storage unavailable'}</p>${btn('save', 'Done', 'check', 'yellow')}`,
  )
}
function route() {
  const code = location.hash
  if (!code.startsWith('#echo=')) return home()
  try {
    rival = invite(code.slice(6))
    start()
  } catch {
    home()
    panel('Invalid echo', '<p>Ask your friend for the full link.</p>' + back)
  }
}
main.addEventListener('click', (e) => {
  const action = (e.target as Element).closest('button')?.dataset.a
  if (!action) return
  audio()
  fx('button')
  switch (action) {
    case 'harbor':
      return location.assign('index.html')
    case 'classic':
      return location.assign('sabotage.html')
    case 'shop':
      return location.assign('sabotage.html#shop')
    case 'stats':
      return panel(
        'Your records',
        `<h3>${profile.echoBest} best</h3><p>${profile.echoWins} finishes · Today’s daily best ${profile.echoDay === dayId() ? profile.echoToday : 0}</p><p>Echo scores live on this device. Play Sabotage for the global Daily Cup.</p>` +
          btn('classic', 'Sabotage', 'cup', 'yellow') +
          back,
      )
    case 'home':
      return home()
    case 'settings':
      return settings()
    case 'motion':
    case 'sound':
      profile[action] = !profile[action]
      $('[data-a=' + action + ']').textContent =
        (action === 'motion' ? 'Extra motion ' : 'Sound ') + (profile[action] ? 'on' : 'off')
      return
    case 'save': {
      const value = ($('#name') as HTMLInputElement).value.trim()
      if (!nameOK(value)) {
        $('#note').textContent = 'Use 1–12 letters, numbers, spaces, _ or -'
        return
      }
      profile.name = value
      save()
      location.reload()
      return
    }
    case 'start':
      return start()
    case 'daily':
      return start(true)
    case 'again':
      return start(false, true)
    case 'go':
      return resume()
    case 'arm':
      armed = !armed
      hud()
      return
    case 'pause':
      return pause()
    case 'share':
      return share()
    case 'copy':
    case 'send':
      return send(action === 'copy')
    case '0':
    case '1':
    case '2':
      steer(+action)
  }
})
let touch: number | undefined
main.addEventListener('pointerdown', (e) => {
  if (mode === 'race' && !paused && !(e.target as Element).closest('button')) touch = e.clientX
})
main.addEventListener('pointercancel', () => {
  touch = undefined
})
main.addEventListener('pointerup', (e) => {
  if (touch === undefined) return
  const dx = e.clientX - touch
  touch = undefined
  steer(Math.abs(dx) > 24 ? lane + Math.sign(dx) : Math.floor((e.clientX * 3) / innerWidth))
})
window.addEventListener('keydown', (e) => {
  if (mode !== 'race') return
  if (e.key === 'Escape') return paused ? resume() : pause()
  if (paused) return
  if (e.key === 'ArrowLeft') steer(lane - 1)
  if (e.key === 'ArrowRight') steer(lane + 1)
  if (['1', '2', '3'].includes(e.key)) steer(+e.key - 1)
  if (e.key === ' ' && lap && run.steal && !e.repeat) {
    e.preventDefault()
    armed = !armed
    hud()
  }
})
document.addEventListener('visibilitychange', () => {
  if (document.hidden) pause()
})
addEventListener('resize', () => (dirty = true))
addEventListener('hashchange', route)
addEventListener('pageshow', (e) => {
  if (e.persisted) location.reload()
})
route()
function frame(now: number) {
  requestAnimationFrame(frame)
  if (document.hidden || paused) return
  const race = mode === 'race'
  if (
    !dirty &&
    !race &&
    ((mode !== 'home' && mode !== 'won') || !profile.motion || now - last < 33)
  )
    return
  const dt = Math.max(0, Math.min((now - last) / 1000, 0.12))
  last = now
  if (race) {
    progress += dt / beats[lap]
    if (progress >= 1) cross()
    if (mode === 'race')
      $('#meter').style.transform =
        'scaleX(' + ((run.tape.length % length) + progress) / length + ')'
  }
  scene.draw(dt, mode === 'race', run, lane, progress)
  dirty = false
}
requestAnimationFrame(frame)

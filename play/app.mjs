import * as A from './art.mjs'
import {
  course,
  stages,
  traps,
  start,
  step,
  dayId,
  decode,
  encode,
  nameOK,
  slotTick,
  SPEED,
  END,
} from './rules.mjs'
import { icon, btn, round, tag, row, stat, list, item, dock, $, small, audio, play } from './ui.mjs'
const menu = $('#menu'),
  shade = $('#shade'),
  panel = $('#panel')
const state = {
  name: 'Mango',
  coins: 0,
  skin: 0,
  owned: [0],
  best: {},
  peak: 0,
  stars: 0,
  wins: 0,
  proofs: 0,
  races: 0,
  cups: 0,
  sound: true,
  motion: !matchMedia('(prefers-reduced-motion:reduce)').matches,
  ghost: true,
  events: {},
  latest: '',
}
const key = 'campuspal.sabotage.1'
let persistent = true
try {
  Object.assign(state, JSON.parse(localStorage.getItem(key)))
} catch {
  persistent = false
}
function save() {
  try {
    localStorage.setItem(key, JSON.stringify(state))
  } catch {
    persistent = false
  }
}
if (!nameOK(state.name)) state.name = 'Mango'
if (!state.id) {
  state.id = Array.from(crypto.getRandomValues(new Uint8Array(24)), (i) =>
    i.toString(16).padStart(2, '0'),
  ).join('')
  save()
}
function count(e) {
  state.events[e] = (state.events[e] || 0) + 1
  save()
}
const root = 'https://allen739.github.io/campuspal/play/'
const api =
  ['127.0.0.1', 'localhost'].includes(location.hostname) && location.protocol === 'http:'
    ? 'http://127.0.0.1:8787'
    : 'https://campuspal-10t1.onrender.com'
const reduced = () => !state.motion
document.body.classList.toggle('reduce', reduced())
const sound = (k) => {
  if (state.sound) play(k)
}
let toastTimer
function toast(msg) {
  const box = $('#toast')
  box.textContent = msg
  box.classList.add('show')
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => box.classList.remove('show'), 2350)
}
let mode = 'home',
  phase = '',
  dialog = '',
  dismiss = null,
  sim,
  ghost,
  opponent,
  challenge,
  latestWin,
  editor,
  trackTime = 0,
  bounce = 0,
  elapsed = 0,
  pending = 0,
  attempt = 0,
  review = null,
  lastFrame,
  ghostOn = false,
  boardState,
  boardTimer,
  activeC,
  returnTo
let fx = { bits: [], squash: 0, age: 0 }
const titles = ['Baobab Bay', 'Saffron Skies', 'Moonlit Reef']
const scenes = [
  'A storm blew Mango’s stars across the bay. Follow the trail past the crabs.',
  'The market is closing. Bounce above the puffers and slip under delivery drones.',
  'The lighthouse needs its last spark. Double jump over the stacked totems.',
]
const levels = () => stages.filter((_, i) => state.best[i]).length
const nextStage = () => Math.min(levels(), 11)
const stageName = (c) => (c.level >= 19000 ? 'Daily Cup' : stages[c.level][0])
const coins = () => stat(small(state.coins), 'coin')
const face = (skin) =>
  '<canvas class="face" width="220" height="220" data-skin="' + skin + '"></canvas>'
function faces() {
  for (let el of document.querySelectorAll('.face')) {
    const ctx = el.getContext('2d')
    A.use(ctx)
    A.bird(110, 202, 1.9, 1.2, +el.dataset.skin)
  }
}
function hide() {
  clearTimeout(boardTimer)
  dialog = ''
  dismiss = null
  shade.hidden = true
  panel.innerHTML = ''
  $('#toast').classList.remove('show')
}
function modal(id, title, content, close = home) {
  hide()
  dialog = id
  dismiss = close
  shade.hidden = false
  panel.innerHTML =
    '<header><h1 id="heading">' +
    title +
    '</h1>' +
    (close ? round('close', 'close', 'Close', 'close rose') : '') +
    '</header><div class="stack">' +
    content +
    '</div>'
  panel.scrollTop = 0
  faces()
}
function home() {
  hide()
  mode = 'home'
  phase = ''
  menu.className = ''
  challenge = null
  review = null
  opponent = null
  activeC = null
  menu.innerHTML =
    '<div class="bar"><button id="profile" class="pill" data-a="echo">' +
    icon('back') +
    ' Echo Run</button>' +
    row(coins(), round('settings', 'gear', 'Settings')) +
    '</div>' +
    '<div class="logo" aria-label="CampusPal Sabotage"><span class="name">Campus<i>Pal</i></span><span class="ribbon">' +
    icon('star') +
    'SABOTAGE' +
    icon('star') +
    '</span></div>' +
    '<div class="home">' +
    btn('go', 'Play', 'gold', 'play') +
    btn('sabotage', 'Sabotage', 'violet', 'trap') +
    '</div>' +
    '<div class="dock">' +
    dock('map', 'map', 'Islands') +
    dock('daily', 'calendar', 'Daily Cup', state.day === dayId() ? '' : 'new') +
    dock('shop', 'shirt', 'Outfits') +
    dock('awards', 'medal', 'Awards') +
    dock('board', 'cup', 'Ranks') +
    '</div>'
  faces()
  if (!persistent) toast('Storage unavailable. Progress lasts this session.')
}
function mapPage(zone = Math.floor(nextStage() / 4)) {
  const current = nextStage()
  modal(
    'map',
    titles[zone],
    row(
      round('world-' + ((zone + 2) % 3), 'back', 'Previous island'),
      tag('ISLAND ' + (zone + 1) + ' / 3'),
      round('world-' + ((zone + 1) % 3), 'next', 'Next island'),
    ) +
      '<p>' +
      scenes[zone] +
      '</p>' +
      list(
        stages.slice(zone * 4, zone * 4 + 4).map(([name], i) => {
          const id = zone * 4 + i,
            r = state.best[id]
          return item(
            'stage-' + id,
            '<b class="badge">' + (id + 1) + '</b>',
            name,
            r
              ? small(r.score) + ' pts · ' + r.stars + ' / 15 stars'
              : id > current
                ? 'Clear the previous course'
                : 'Ready to run',
            icon(id > current ? 'lock' : r ? 'star' : 'play'),
            id > current ? 'off' : id === current ? 'me' : '',
          )
        }),
      ) +
      btn('sabotage', 'Remix a course', 'violet', 'trap'),
  )
}
function settings() {
  modal(
    'settings',
    'Your Pal',
    '<div class="crest">' +
      face(state.skin) +
      '</div><label>Nickname on shared links<input id="nickname" maxlength="12" value="' +
      state.name +
      '" autocomplete="off"></label><small>Friends can see this name in your challenges. Pick a nickname you’re happy to share.</small>' +
      list(
        [
          ['sound', 'Sound effects'],
          ['motion', 'Extra motion'],
          ['ghost', 'Show race ghost'],
        ].map(([k, v]) =>
          item('toggle-' + k, '', v, '', state[k] ? 'On' : 'Off', state[k] ? 'me' : ''),
        ),
      ) +
      btn('save', 'Save', 'gold', 'check') +
      btn('help', 'How to play') +
      '<small>Progress and play counters stay on this device. Daily Cup scores are only sent when you post them.</small><a class="foot" href="https://campuspal-10t1.onrender.com/" target="_blank" rel="noopener">Open the original CampusPal</a>',
  )
}
function help() {
  modal(
    'help',
    'Field guide',
    list(
      [
        ['play', 'Tap to jump', 'Tap again in the air to double jump. Space and ↑ work too.'],
        [
          'star',
          'Follow the stars',
          'Grab 10 in a row for a comet trail. Each 10 in your longest chain earns 10 bonus coins on a win.',
        ],
        [
          'trap',
          'Beat your trap',
          'Dodge crabs, spikes and gaps. Double jump over pink puffers and tall totems. Stay low for drones.',
        ],
        [
          'share',
          'Pass it on',
          'Add one trap, clear the new route, then send the link. Friends can race your ghost.',
        ],
      ].map(([i, t, d]) => item('none', icon(i), t, d)),
    ) + btn('go', 'Play', 'gold', 'play'),
  )
}
function shop() {
  modal(
    'shop',
    'Outfits',
    coins() +
      '<div class="tiles">' +
      A.skins
        .map(
          ([n], i) =>
            '<button data-a="wear-' +
            i +
            '" class="tile ' +
            (state.skin === i ? 'chosen' : '') +
            '">' +
            face(i) +
            n +
            '<small>' +
            (state.skin === i ? 'Wearing' : state.owned.includes(i) ? 'Equip' : i * 45 + ' coins') +
            '</small></button>',
        )
        .join('') +
      '</div><p>Earn coins by finishing courses. Every outfit has the same jump height.</p>',
  )
}
function achievements() {
  return [
    ['First flight', 'Finish a run', state.wins, 1],
    ['Bay explorer', 'Clear the first island', levels(), 4],
    ['Troublemaker', 'Prove your first trap', state.proofs, 1],
    ['Catch me', 'Finish a friend’s challenge', state.races, 1],
    ['Star power', 'Collect stars in winning runs', state.stars, 100],
    ['Golden touch', 'Build a 25-pickup combo', state.peak, 25],
    ['Morning bird', 'Finish a Daily Cup', state.cups, 1],
    ['Fashion flock', 'Own every outfit', state.owned.length, 6],
    ['Island legend', 'Clear all 12 courses', levels(), 12],
  ]
}
function awards() {
  const a = achievements()
  modal(
    'awards',
    'Your awards',
    tag(a.filter(([, , v, n]) => v >= n).length + ' / ' + a.length + ' UNLOCKED') +
      list(
        a.map(([title, desc, v, n]) =>
          item(
            'none',
            icon('medal'),
            title,
            desc +
              '<div class="meter"><div style="width:' +
              Math.min(100, (v / n) * 100) +
              '%"></div></div>',
            v >= n ? icon('check') : v + '/' + n,
            v >= n ? 'me' : 'off',
          ),
        ),
      ),
  )
}
function daily() {
  modal(
    'daily',
    'Daily Cup',
    tag('ONE COURSE · 24 HOURS') +
      '<p>Race today’s route as often as you like. Everyone gets the same traps until midnight UTC.</p>' +
      (state.day === dayId() ? stat('Best ' + small(state.dayScore) + ' pts', 'star') : '') +
      btn('cup', 'Start cup', 'gold', 'play') +
      btn('board', 'World rankings', 'violet', 'cup'),
  )
}
function hub() {
  modal(
    'hub',
    'Sabotage',
    tag('ONE MORE TRAP') +
      '<p>Pick a spot, drop a trap and beat your own creation. Send the replay to a friend and see what they add.</p>' +
      btn('make', 'Create challenge', 'gold', 'trap') +
      (state.latest ? btn('latest', 'My last challenge', '', 'share') : '') +
      (state.inbox ? btn('inbox', 'Last received challenge') : '') +
      '<textarea aria-label="Challenge link" placeholder="Paste a friend’s link here" maxlength="2550" id="invite"></textarea>' +
      btn('join', 'Open challenge', 'violet', 'play') +
      '<small>Placing traps as ' +
      state.name +
      '. Change your nickname in Settings.</small>',
  )
}
function invite(raw) {
  try {
    const code = raw.trim().split('#s=').at(-1)
    challenge = decode(code)
    count('opened')
    state.inbox = code
    save()
    const { c, score, by } = challenge
    modal(
      'invite',
      by + '’s challenge',
      tag(stageName(c)) +
        '<p>' +
        c.added.length +
        ' added traps · ' +
        small(score) +
        ' points to beat</p>' +
        (c.added.length
          ? list(
              c.added
                .slice(-3)
                .reverse()
                .map(([i, k, n]) =>
                  item('none', icon('trap'), traps[k] + ' by ' + n, 'Spot ' + (i + 1)),
                ),
            )
          : '') +
        btn('race', 'Race the ghost', 'gold', 'play') +
        btn('watch', 'Watch replay') +
        '<small>Complete the run to add your own trap. Nicknames are chosen by players.</small>',
    )
  } catch {
    toast('Invalid challenge. Copy the entire link.')
  }
}
function edit(c, spot = 0, k = 'c') {
  const free = c.tiles.flatMap((a, i) => (a === '.' ? [i] : []))
  if (!free.length) {
    toast('Course full! Start a new chain.')
    return
  }
  hide()
  mode = 'edit'
  phase = ''
  spot = (spot + free.length) % free.length
  const slot = free[spot]
  editor = { c, spot, k, slot }
  const next = course(c.level, [...c.added, [slot, k, state.name]])
  sim = start(next)
  sim.tick = slotTick(slot)
  fx = { bits: [], age: 0, squash: 0 }
  const tip = {
    c: 'Jump over the claw',
    b: 'Double jump the bounce',
    d: 'Stay below the drone',
    p: 'Jump the spikes',
    g: 'Watch the edge',
    t: 'Double jump the stack',
  }
  const slots = next.tiles
    .map(
      (a, i) =>
        '<button aria-label="Spot ' +
        (i + 1) +
        '" data-a="slot-' +
        free.indexOf(i) +
        '" ' +
        (i === slot ? 'class="current"' : a !== '.' ? 'disabled' : '') +
        '></button>',
    )
    .join('')
  menu.innerHTML =
    '<div class="editTip">' +
    tag('PLACE ONE TRAP') +
    '<div class="slots">' +
    slots +
    '</div><div>' +
    tip[k] +
    '</div></div><div class="row spread" id="editnav">' +
    round('home', 'close', 'Cancel', 'rose') +
    row(
      round('left', 'back', 'Previous spot'),
      stat('Spot ' + (slot + 1) + ' / 15', 'trap'),
      round('right', 'next', 'Next spot'),
    ) +
    '</div>' +
    '<div id="editor"><div class="row">' +
    Object.entries(traps)
      .map(
        ([id, n]) =>
          '<button class="tile ' +
          (id === k ? 'chosen' : '') +
          '" data-a="trap-' +
          id +
          '"><canvas width="88" height="88" data-trap="' +
          id +
          '"></canvas>' +
          n +
          '</button>',
      )
      .join('') +
    '</div>' +
    row(btn('verify', 'Beat your trap', 'gold', 'play')) +
    '</div>'
  for (const el of document.querySelectorAll('[data-trap]')) {
    const id = el.dataset.trap,
      ctx = el.getContext('2d')
    A.use(ctx)
    ctx.scale(2, 2)
    ctx.translate(22, id === 'g' ? 3 : 40)
    let size = { g: 0.57, d: 0.41, b: 0.78, t: 0.36, c: 0.64, p: 0.88 }[id]
    ctx.scale(size, size)
    A.hazard(id, 0, 0, 0)
  }
}
function startRun(c, type, rival = null, back = null) {
  hide()
  mode = type
  activeC = c
  opponent = rival
  returnTo = back
  attempt = 0
  resetRun()
}
function resetRun(fast = false) {
  hide()
  phase = fast ? 'run' : 'ready'
  attempt++
  elapsed = pending = 0
  review = null
  sim = start(activeC)
  ghost = opponent ? start(activeC) : null
  ghostOn = !!ghost && state.ghost && mode !== 'replay'
  fx = { bits: [], age: 0, squash: 0 }
  menu.className = 'run'
  menu.innerHTML =
    '<div class="bar">' +
    stat('<span id="points">0</span>', 'star') +
    '<div id="racebar"><div class="track"><div id="fill"></div></div></div>' +
    stat('<span id="seconds">20s</span>', '') +
    round('pause', 'pause', 'Pause') +
    '</div><div id="combo"></div><div class="strip" id="strip">' +
    tag(
      mode === 'verify'
        ? 'PROVE YOUR TRAP'
        : mode === 'race'
          ? 'RACE ' + opponent.by
          : mode === 'replay'
            ? 'REPLAY'
            : mode === 'cup'
              ? 'DAILY CUP'
              : 'COURSE ' + (activeC.level + 1) + ' / 12',
    ) +
    '<h2>' +
    stageName(activeC) +
    '</h2></div><div id="prompt" class="prompt"></div>'
  if (!fast)
    $('#prompt').innerHTML =
      '<button class="tag tap" data-a="begin">' +
      icon('play') +
      (mode === 'replay' ? 'Watch run' : 'Tap to start') +
      '</button>' +
      (mode === 'replay'
        ? 'Recorded run'
        : activeC.tiles.includes('t')
          ? 'Double jump the totems · Stay low for drones'
          : activeC.tiles.includes('b')
            ? 'Double jump the puffers'
            : 'Tap to jump · Tap again for a double')
  else begin()
}
function begin() {
  phase = 'run'
  $('#strip').hidden = true
  $('#prompt').innerHTML = mode === 'replay' ? tag('REPLAY · ' + opponent.by) : ''
  if (mode !== 'replay') {
    count('started')
    sound('button')
  }
}
function pause() {
  if (phase !== 'run' && phase !== 'ready' && phase !== 'review') return
  const prev = phase
  phase = 'paused'
  pending = 0
  const resume = () => {
    hide()
    phase = prev
    elapsed = 0
  }
  modal(
    'pause',
    'Paused',
    tag(stageName(activeC)) +
      row(stat(sim.stars + ' / 15', 'star'), stat('Try ' + attempt, 'play')) +
      btn('close', 'Resume', 'gold', 'play') +
      btn('retry', 'Restart') +
      (mode === 'verify' ? btn('change', 'Move trap') : '') +
      btn('home', 'Back to menu'),
    resume,
  )
}
function finish() {
  if (mode === 'replay') {
    modal(
      'watched',
      'Replay complete',
      stat(small(sim.points) + ' pts', 'star') +
        btn('retry', 'Watch again', 'gold', 'play') +
        btn('return', 'Back'),
      returnTo || home,
    )
    return
  }
  if (sim.dead) {
    if (!review) count('crashes')
    const i = sim.cause,
      k = activeC.tiles[i],
      by = activeC.authors[i]
    const hint = {
      p: 'Jump just before the spikes.',
      c: 'Jump a little before you reach the crab.',
      b: 'Tap twice to clear the bouncing puffer.',
      d: 'Stay on the ground under the drone.',
      t: 'Jump early, then tap again on the way up.',
      g: 'Jump near the edge to clear the gap.',
    }[k]
    const crashTitle = by
      ? mode === 'verify' && by === state.name
        ? 'Your own trap!'
        : by + ' got you!'
      : { g: 'Splash!', c: 'Snapped!', p: 'Ouch!', t: 'Bonk!', b: 'Puffed!', d: 'Buzzed!' }[k]
    modal(
      'lost',
      crashTitle,
      tag(Math.floor(sim.tick / 12) + '% · TRY ' + attempt) +
        '<div class="crash"><canvas width="190" height="140" id="oops"></canvas></div><p>' +
        hint +
        '</p>' +
        btn('retry', 'Try again', 'gold', 'play') +
        btn('slow', 'See the crash in slow motion') +
        (mode === 'verify'
          ? btn('change', 'Move trap')
          : mode === 'race'
            ? btn('watch', 'Watch their run')
            : '') +
        btn('home', 'Back to menu'),
    )
    A.use($('#oops').getContext('2d'))
    A.bird(90, 130, 1.18, 2, state.skin, 'hurt', 0, -0.16)
    A.star(159, 27, 15, '#ffd524', A.ink, 3)
    A.star(39, 31, 10, '#ffe169', A.ink, 3)
    return
  }
  const before = achievements().map((a) => a[2] >= a[3])
  const bonus = Math.floor(sim.peak / 10) * 10,
    gain = sim.hits.size + 5 + bonus
  state.wins++
  state.stars += sim.stars
  state.coins += gain
  state.peak = Math.max(state.peak, sim.peak)
  let extra = '',
    title = 'Made it!'
  const rec = { score: sim.points, stars: sim.stars, taps: sim.taps }
  if (mode === 'story') {
    const i = activeC.level
    if (!state.best[i] || state.best[i].score < rec.score) state.best[i] = rec
    title = i === 11 ? 'Stars restored!' : (i + 1) % 4 === 0 ? 'Island clear!' : 'Course clear!'
    extra =
      i < 11
        ? btn('stage-' + (i + 1), 'Next course', 'gold', 'next')
        : '<p>The lighthouse shines again. Mango made it home!</p>' +
          btn('map', 'All islands', 'gold', 'map')
  } else if (mode === 'cup') {
    state.cups++
    if (activeC.level === dayId()) {
      if (state.day !== dayId() || sim.points > state.dayScore) {
        state.dayScore = sim.points
        state.dayTaps = sim.taps
      }
      state.day = dayId()
      extra =
        btn('publish', 'Post best to World', 'gold', 'cup') +
        '<small>Optional. Posts your best score and replay under a random alias until the cup resets.</small>'
    } else extra = btn('daily', 'New day · New cup', 'gold')
  } else if (mode === 'verify') {
    state.proofs++
    title = 'Trap verified!'
  } else {
    state.races++
    title =
      sim.points > opponent.score
        ? 'Ghost beaten!'
        : sim.points === opponent.score
          ? 'It’s a tie!'
          : 'Challenge clear!'
  }
  latestWin = { c: activeC, ...rec, by: state.name }
  const code = encode(activeC, state.name, sim.taps)
  if (mode === 'verify') {
    state.latest = code
    extra = btn('share', 'Challenge a friend', 'gold', 'share')
  }
  if (mode !== 'verify' && activeC.tiles.includes('.'))
    extra += btn('remix', 'Add a trap', 'violet', 'trap')
  const award = achievements()
    .filter((a, i) => !before[i] && a[2] >= a[3])
    .map((a) => a[0])
  count('finishes')
  modal(
    'won',
    title,
    tag(small(sim.points) + ' POINTS') +
      row(stat('+' + gain, 'coin'), stat(sim.stars + '/15', 'star'), stat('×' + sim.peak, '')) +
      (bonus ? '<p>Comet streak · ' + bonus + ' bonus coins included!</p>' : '') +
      (mode === 'race' ? '<p>' + opponent.by + ' scored ' + small(opponent.score) + '</p>' : '') +
      (award.length ? '<p>New award · ' + award.join(' · ') + '</p>' : '') +
      extra +
      row(
        btn('retry', 'Retry'),
        btn('replay', 'Replay'),
        mode !== 'verify' ? btn('share', 'Share', '', 'share') : '',
      ) +
      btn('home', 'Menu'),
  )
}
function winLink() {
  return root + '#s=' + encode(latestWin.c, latestWin.by, latestWin.taps)
}
function shareBox() {
  const link = winLink()
  state.latest = link.split('#s=')[1]
  save()
  modal(
    'link',
    'Your challenge',
    tag(stageName(latestWin.c)) +
      '<p>Anyone with the link can race this ghost, see the nicknames and add a trap after winning.</p><textarea readonly aria-label="Challenge link" id="sharelink">' +
      link +
      '</textarea>' +
      btn('send', 'Send challenge', 'gold', 'share') +
      btn('copy', 'Copy link') +
      btn('home', 'Menu'),
  )
}
async function share(send) {
  const url = winLink(),
    text = 'Can you beat my ' + latestWin.score + ' on ' + stageName(latestWin.c) + '?'
  try {
    if (send && window.Capacitor?.isNativePlatform()) {
      await window.Capacitor.Plugins.Share.share({ title: 'CampusPal', text, url })
      count('shared')
      return
    }
    if (send && navigator.share) {
      await navigator.share({ title: 'CampusPal', text, url })
      count('shared')
      return
    }
    await navigator.clipboard.writeText(url)
    count('copied')
    toast('Challenge link copied!')
  } catch (e) {
    if (e.name === 'AbortError') return
    $('#sharelink')?.select()
    if (document.execCommand('copy')) toast('Copied!')
    else toast('Select the link and copy it.')
  }
}
let request = 0
async function board(action = 'read') {
  const n = ++request,
    day = dayId()
  if (dialog !== 'board' || action !== 'read')
    modal(
      'board',
      'World ranks',
      tag('DAILY CUP') +
        '<p>' +
        (action === 'post' ? 'Checking your replay…' : 'Getting today’s scores…') +
        '</p><small>The free server can take a minute to wake up.</small>' +
        btn('daily', 'Play now', 'gold'),
    )
  clearTimeout(boardTimer)
  const timeout = new AbortController(),
    timer = setTimeout(() => timeout.abort(), 85000)
  try {
    const r = await fetch(api + '/api/sabotage', {
      method: 'POST',
      body: JSON.stringify({
        action,
        key: state.id,
        day,
        taps: action === 'post' ? state.dayTaps : undefined,
      }),
      signal: timeout.signal,
    })
    if (!r.ok) throw Error()
    const data = await r.json()
    if (dialog !== 'board' || n !== request) return
    const mine = data.rows.find((p) => p.me),
      scroll = panel.scrollTop
    boardState = data
    modal(
      'board',
      'World ranks',
      tag('DAILY CUP · UTC') +
        '<p>Today you’re ' +
        data.alias +
        '. Tap a score to race its ghost.</p>' +
        (data.rows.length
          ? list(
              data.rows.map((p, i) =>
                item(
                  'rival-' + i,
                  '<span class="badge">' + p.rank + '</span>',
                  p.me ? 'You' : p.name,
                  small(p.score) + ' pts',
                  icon('play'),
                  p.me ? 'me' : '',
                ),
              ),
            )
          : '<p>No runs posted yet. Set the first score!</p>') +
        btn('cup', 'Run today’s cup', 'gold', 'play') +
        (state.day === day && (!mine || mine.score < state.dayScore)
          ? btn('publish', 'Post my best replay') +
            '<small>Shares your taps and score under today’s alias.</small>'
          : '') +
        (mine ? btn('remove', 'Remove my score') : '') +
        '<small>Top 30 and your place · Updates every 30 seconds</small>',
    )
    panel.scrollTop = scroll
    boardTimer = setTimeout(() => {
      if (!document.hidden && dialog === 'board') board()
    }, 30000)
  } catch {
    if (dialog === 'board' && n === request)
      modal(
        'offline',
        'Ranks offline',
        '<p>Your best run is saved locally. Try again when connected.</p>' +
          btn('board', 'Reconnect', 'gold') +
          btn('cup', 'Play Daily Cup'),
      )
  } finally {
    clearTimeout(timer)
  }
}

let sceneFX = () => {}
function action(cmd) {
  const [a, id] = cmd.split('-'),
    i = Number(id)
  audio()
  if (a !== 'begin' && a !== 'none') sound('button')
  switch (a) {
    case 'close':
      return dismiss?.()
    case 'home':
      return home()
    case 'go':
      return startRun(course(nextStage()), 'story', state.best[nextStage()] || null)
    case 'echo':
      return location.assign('./index.html')
    case 'settings':
      return settings()
    case 'help':
      return help()
    case 'toggle':
      state[id] = !state[id]
      document.body.classList.toggle('reduce', reduced())
      save()
      {
        const v = $('#nickname').value
        settings()
        $('#nickname').value = v
      }
      return
    case 'save': {
      let v = $('#nickname').value.trim()
      if (!nameOK(v)) return toast('Use 1–12 letters, numbers, spaces, - or _.')
      state.name = v
      save()
      return home()
    }
    case 'shop':
      return shop()
    case 'wear': {
      if (!state.owned.includes(i)) {
        if (state.coins < i * 45)
          return toast('Finish more runs to earn ' + (i * 45 - state.coins) + ' coins.')
        return modal(
          'buy',
          'Unlock ' + A.skins[i][0] + '?',
          '<div class="crest">' +
            face(i) +
            '</div>' +
            coins() +
            btn('buy-' + i, 'Spend ' + i * 45 + ' coins', 'gold', 'coin'),
          shop,
        )
      }
      state.skin = i
      save()
      home()
      shop()
      bounce = 1
      return
    }
    case 'buy':
      if (!state.owned.includes(i) && state.coins >= i * 45) {
        state.coins -= i * 45
        state.owned.push(i)
        action('wear-' + i)
        sound('win')
      }
      return
    case 'map':
      return mapPage()
    case 'world':
      return mapPage(i)
    case 'stage':
      if (i > nextStage()) return toast('Finish the previous course first.')
      return startRun(course(i), 'story', state.best[i] || null)
    case 'awards':
      return awards()
    case 'daily':
      return daily()
    case 'cup':
      return startRun(course(dayId()), 'cup')
    case 'board':
      return board()
    case 'publish':
      return board('post')
    case 'remove':
      return board('remove')
    case 'rival': {
      let p = boardState.rows[i]
      return startRun(course(boardState.day), 'cup', { by: p.name, taps: p.taps, score: p.score })
    }
    case 'sabotage':
      return hub()
    case 'latest':
      return invite(state.latest)
    case 'inbox':
      return invite(state.inbox)
    case 'join':
      return invite($('#invite').value)
    case 'watch':
      return startRun(challenge.c, 'replay', challenge, () => {
        home()
        invite(state.inbox)
      })
    case 'race':
      return startRun(challenge.c, 'race', challenge)
    case 'make':
      return edit(course(0), 4)
    case 'remix':
      return edit(activeC)
    case 'slot':
      if (i >= 0) edit(editor.c, i, editor.k)
      return
    case 'trap':
      sound('place')
      return edit(editor.c, editor.spot, id)
    case 'left':
    case 'right':
      return edit(editor.c, editor.spot + (a === 'left' ? -1 : 1), editor.k)
    case 'verify':
      return startRun(sim.c, 'verify')
    case 'change':
      return edit(editor.c, editor.spot, editor.k)
    case 'begin':
      return begin()
    case 'pause':
      return pause()
    case 'slow': {
      const taps = sim.taps,
        until = sim.tick
      review = { taps }
      hide()
      phase = 'review'
      elapsed = 0
      pending = 0
      ghostOn = false
      fx = { bits: [], age: 0, squash: 0 }
      sim = start(activeC)
      while (sim.tick < until - 112 && !sim.dead) step(sim, taps[sim.taps.length] === sim.tick)
      $('#strip').hidden = false
      $('#strip').innerHTML = tag('SLOW MO · 0.5×')
      $('#prompt').innerHTML = btn('retry', 'Retry now', 'gold', 'play')
      return
    }
    case 'retry':
      resetRun(true)
      $('#strip').innerHTML = ''
      return
    case 'replay':
      return startRun(latestWin.c, 'replay', latestWin, home)
    case 'return':
      return returnTo?.()
    case 'send':
    case 'copy':
      return share(a === 'send')
    case 'share':
      return shareBox()
  }
}
function press() {
  if (dialog) return
  audio()
  if (mode === 'home') {
    bounce = 1
    sound('jump')
    return
  }
  if (phase === 'ready') {
    begin()
    return
  }
  if (phase === 'run' && mode !== 'replay' && sim.jumps < 2)
    pending = Math.min(pending + 1, 2 - sim.jumps)
}
document.addEventListener('click', (e) => {
  const a = e.target.closest('[data-a]')
  if (a && !a.disabled) {
    if (e.detail) a.blur()
    action(a.dataset.a)
  }
  if (e.target === shade) dismiss?.()
})
let dragX = null
window.addEventListener('pointerdown', (e) => {
  if (e.target.closest('button,a,input,textarea') || dialog || e.button !== 0) return
  if (mode === 'edit') {
    dragX = e.clientX
    return
  }
  press()
})
window.addEventListener('pointerup', (e) => {
  if (mode === 'edit' && dragX !== null && Math.abs(e.clientX - dragX) > 35)
    action(e.clientX < dragX ? 'right' : 'left')
  dragX = null
})
window.addEventListener('keydown', (e) => {
  if (e.repeat) return
  if (e.code === 'Escape') {
    if (dialog) dismiss?.()
    else if (mode === 'edit') home()
    else pause()
    return
  }
  if (e.target.closest('textarea,input')) return
  if (dialog) {
    if (dialog === 'lost' && e.code === 'Space') {
      e.preventDefault()
      action('retry')
    }
    return
  }
  if (mode === 'edit' && ['ArrowLeft', 'ArrowRight'].includes(e.code)) {
    action(e.code === 'ArrowRight' ? 'right' : 'left')
    return
  }
  if (e.code === 'KeyP') pause()
  if (['Space', 'ArrowUp', 'KeyW'].includes(e.code) && !e.target.closest('button')) {
    e.preventDefault()
    press()
  }
})
document.addEventListener('visibilitychange', () => {
  if (document.hidden) pause()
  else if (dialog === 'board') board()
})
function followLink() {
  if (location.hash === '#shop') {
    home()
    shop()
    return
  }
  if (location.hash.startsWith('#s=')) {
    home()
    invite(location.hash)
  }
}
window.addEventListener('hashchange', followLink)
function burst(x, y, color, n = 6, sides = 4) {
  if (reduced()) return
  for (let i = 0; i < n; i++)
    fx.bits.push({
      x,
      y,
      vx: (Math.random() - 0.5) * 190,
      vy: -Math.random() * 158 - 32,
      color,
      r: 2 + Math.random() * 5,
      life: 0.32 + Math.random() * 0.28,
      sides,
    })
}
function tick() {
  const prev = sim.hits.size,
    old = sim.jumps
  const jump = review
    ? review.taps[sim.taps.length] === sim.tick
    : mode === 'replay'
      ? opponent.taps[sim.taps.length] === sim.tick
      : pending > 0
  if (pending) pending--
  step(sim, jump)
  if (ghostOn) step(ghost, opponent.taps[ghost.taps.length] === ghost.tick)
  const x = sim.tick * SPEED
  if (jump) {
    if (review || mode === 'replay') burst(x, -sim.y / 10, '#50fdfe', 12, 4)
    sound(old ? 'double' : 'jump')
    fx.squash = -0.12
    burst(x, -sim.y / 10, old ? '#ffdf2a' : '#fffce8', 8)
  }
  if (old && !sim.jumps && !sim.dead) {
    sound('land')
    fx.squash = 0.19
    burst(x, 0, '#efffbd', 6)
  }
  if (!sim.jumps && sim.tick % 5 === 0) burst(x - 12, 0, '#fffbd4', 1)
  if (sim.hits.size !== prev) {
    const star = activeC.gems[Array.from(sim.hits).at(-1)].star
    sound(star ? 'star' : 'coin')
    burst(x, -sim.y / 10 - 14, star ? '#fff373' : '#ffbf45', star ? 9 : 4, 5)
    $('#points').textContent = small(sim.points)
    if (sim.combo === 10) {
      sound('win')
      burst(x, -sim.y / 10 - 18, '#65ecff', 16, 4)
    }
    if (sim.combo >= 5 && !reduced())
      $('#combo').animate([{ transform: 'scale(1.35) rotate(-7deg)' }, { transform: 'scale(1)' }], {
        duration: 190,
      })
  }
  const combo = sim.combo >= 5 ? (sim.combo >= 10 ? 'COMET ' : '') + '×' + sim.combo : ''
  if ($('#combo').textContent !== combo) $('#combo').textContent = combo
  $('#fill').style.transform = 'scaleX(' + sim.tick / END + ')'
  if (sim.tick % 60 === 0 || review)
    $('#seconds').textContent = Math.ceil((END - sim.tick) / 60) + 's'
  if (!review && mode !== 'replay' && (attempt === 1 || state.wins < 2)) {
    const time = sim.tick,
      slot = Math.round((time + 48 - slotTick(0)) / 74),
      distance = slotTick(slot) - time,
      k = activeC.tiles[slot]
    let hint = ''
    if (distance > 8 && distance < 75) {
      if (k === 'd') hint = 'Stay low'
      if (k === 't' || k === 'b')
        hint = distance > 39 ? 'Double jump' : sim.jumps === 1 ? 'Tap again!' : 'Jump!'
      if (activeC.level === 0 && (k === 'c' || k === 'g' || k === 'p'))
        hint = distance > 30 ? 'Get ready…' : 'Jump!'
    }
    if ($('#prompt').textContent !== hint) $('#prompt').innerHTML = hint ? tag(hint) : ''
  }
  if (sim.dead || sim.won) {
    phase = 'out'
    fx.age = 0
    $('#prompt').innerHTML = ''
    if (sim.dead) {
      sound('crash')
      burst(x, -sim.y / 10 - 18, '#fff4ac', 23)
      if (!reduced()) {
        sceneFX('hit')
        navigator.vibrate?.(30)
      }
    } else {
      sound('win')
      $('#points').textContent = small(sim.points)
      for (const color of ['#ff5188', '#fff468', '#7bffad', '#b597ff']) burst(x, -62, color, 15, 5)
      if (!reduced()) sceneFX('win')
    }
  }
}
export function init(effects) {
  sceneFX = effects
  home()
  followLink()
}
export function frame(context, w, h, dt) {
  const paused = phase === 'paused' || document.hidden
  if (!paused) {
    trackTime += dt
    bounce = Math.max(0, bounce - 2 * dt)
  }
  const time = reduced() ? 1.1 : trackTime
  if (phase === 'run' || phase === 'review') {
    elapsed += dt * (review ? 30 : 60)
    while (elapsed >= 1 && (phase === 'run' || phase === 'review')) {
      tick()
      elapsed--
    }
  }
  if (phase === 'out') {
    fx.age += dt
    if (fx.age >= (reduced() ? 0.14 : sim.won ? 0.76 : 0.53)) {
      phase = 'done'
      finish()
    }
  }
  if (!paused) {
    fx.squash *= Math.exp(-dt * 13)
    fx.bits = fx.bits.filter((p) => {
      p.x += p.vx * dt
      p.y += p.vy * dt
      p.vy += 330 * dt
      p.life -= dt
      return p.life > 0
    })
  }
  A.use(context)
  const theme = mode === 'home' ? Math.floor(nextStage() / 4) : sim.c.theme
  if (
    !lastFrame ||
    lastFrame.w !== w ||
    lastFrame.h !== h ||
    lastFrame.theme !== theme ||
    lastFrame.dpr !== context.canvas.width
  ) {
    const b = document.createElement('canvas')
    b.width = context.canvas.width
    b.height = context.canvas.height
    const c = b.getContext('2d')
    c.scale(b.width / w, b.height / h)
    A.backdrop(c, w, h, theme)
    lastFrame = { w, h, theme, b, dpr: b.width }
    A.use(context)
  }
  context.drawImage(lastFrame.b, 0, 0, w, h)
  A.sky(w, h, time, mode === 'home' ? 0 : sim.tick * SPEED, theme)
  if (mode === 'home') {
    const short = h <= 610 && w > h
    if (short) {
      context.save()
      context.translate(w * -0.22, h * 0.175)
      A.lobby(w, h, time, state.skin, Math.sin(Math.PI * bounce), theme)
      context.restore()
    } else A.lobby(w, h, time, state.skin, Math.sin(Math.PI * bounce), theme)
  } else
    A.game(
      w,
      h,
      sim,
      time,
      mode === 'replay' ? 4 : state.skin,
      fx,
      ghostOn ? ghost : null,
      mode === 'edit',
      reduced(),
    )
}

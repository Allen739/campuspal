const icons = {
  play: '<path fill="#fffef2" d="M6 4Q6 1 9 3L21 10Q24 12 21 14L9 21Q6 23 6 20Z"/>',
  star: '<path fill="#ffd12e" d="m12 1 3.6 6.4 7 1-5.2 5.3 1.4 7.4L12 18l-6.8 3.1L6.6 14 1 8.4l7.2-1Z"/>',
  coin: '<circle cx="12" cy="12" r="10" fill="#ffbb1c"/><circle cx="12" cy="12" r="7.5" stroke="#fff083" stroke-width="2" fill="#ffcb25"/><path stroke="#df8520" d="M12 8v8"/>',
  trap: '<path fill="#ff6b48" d="M17 9q5 0 3-5M18 2l4 4m-1-5-4 5"/><circle cx="10" cy="14" r="8" fill="#4c3c72"/><path stroke="#fff" fill="none" d="m5 12 1-2m3 4 4 2m-3 1 2-4"/>',
  cup: '<path fill="#ffd74d" d="M6 5H1q0 7 7 7m10-7h5q0 7-7 7M11 13v5l-4 1v2h10v-2l-4-1v-5"/><path d="M5 2h14q0 13-7 13T5 2Z" fill="#ffbe21"/><path d="M9 5v3" stroke="white"/>',
  medal:
    '<path fill="#ff6082" d="M6 13 3 23l6-2 3-5 3 5 6 2-3-10"/><circle cx="12" cy="9" r="8" fill="#ffcd33"/><path d="m8 9 3 3 5-6" fill="none"/>',
  calendar:
    '<rect x="2" y="4" width="20" height="17" fill="#fff9e7" rx="3"/><path d="M2 10V7q0-3 3-3h14q3 0 3 3v3Z" fill="#ff5c67"/><path d="M7 2v4m10-4v4m-9 9 3 3 5-6" fill="none"/>',
  shirt:
    '<path fill="#8d6bff" d="m8 3-7 4 3 6 3-1v9h11v-9l2 1 3-6-7-4q-4 6-8 0Z"/><path d="M11 11h3v3h-3Z" stroke="#ffe87b" fill="#ffe87b"/>',
  gear: '<path d="M10 2h4l1 3 3-1 3 4-2 3v2l2 3-3 4-3-1-1 3h-4l-1-3-3 1-3-4 2-3v-2L3 8l3-4 3 1Z" fill="#b4c6ec"/><circle cx="12" cy="12" r="4"/>',
  pause:
    '<rect x="5" y="4" width="5" height="16" rx="2" fill="#563789"/><rect x="14" y="4" width="5" height="16" rx="2" fill="#563789"/>',
  close: '<path d="m6 6 12 12M6 18 18 6" stroke-width="4"/>',
  back: '<path d="m15 4-8 8 8 8" stroke-width="4" fill="none"/>',
  next: '<path d="m9 4 8 8-8 8" stroke-width="4" fill="none"/>',
  check: '<path d="m4 13 5 5L20 6" stroke-width="4" fill="none"/>',
  lock: '<rect x="5" y="10" width="14" height="11" rx="3" fill="#dabff9"/><path d="M8 10V7a4 4 0 0 1 8 0v3M12 15v2" fill="none"/>',
  share:
    '<path d="m18 5-12 7 12 7" fill="none" stroke-width="3"/><circle cx="18" cy="5" r="3" fill="#fff"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/>',
  map: '<path d="m2 5 6-2 8 3 6-2v15l-6 2-8-3-6 2Z" fill="#9ff39c"/><path d="M8 3v15m8 3V6M5 11l6 2 8-3" fill="none"/>',
}
export const icon = (k) =>
  k ? '<svg viewBox="0 0 24 24" aria-hidden="true">' + icons[k] + '</svg>' : ''
export const btn = (act, txt, kind = '', ic = '') =>
  '<button class="btn ' + kind + '" data-a="' + act + '">' + icon(ic) + txt + '</button>'
export const round = (act, ic, title, kind = '') =>
  '<button class="circle ' +
  kind +
  '" aria-label="' +
  title +
  '" data-a="' +
  act +
  '">' +
  icon(ic) +
  '</button>'
export const small = (n) => Number(n).toLocaleString('en-US')
export const tag = (t) => '<div class="tag">' + t + '</div>'
export const row = (...e) => '<div class="row">' + e.join('') + '</div>'
export const stat = (n, ic) => '<div class="stat">' + icon(ic) + n + '</div>'
export const list = (e) => '<div class="list">' + e.join('') + '</div>'
export const dock = (a, i, t, k = '') =>
  '<button data-a="' +
  a +
  '"><span class="circle ' +
  k +
  '">' +
  icon(i) +
  '</span>' +
  t +
  '</button>'
export const item = (a, i, title, desc, end = '', k = '') =>
  '<button class="item ' +
  k +
  '" data-a="' +
  a +
  '">' +
  i +
  '<span class="fill"><b>' +
  title +
  '</b><small>' +
  desc +
  '</small></span>' +
  end +
  '</button>'
export const $ = (s) => document.querySelector(s)
let ctx
export function audio() {
  try {
    ctx ??= new AudioContext()
    if (ctx.state === 'suspended') ctx.resume().catch(() => {})
  } catch {}
}
const fx = {
  button: [620, 430, 0.065, 0.06],
  jump: [330, 790, 0.14, 0.065],
  double: [470, 1250, 0.18, 0.06],
  coin: [1450, 1760, 0.067, 0.033],
  star: [1260, 2380, 0.13, 0.048],
  crash: [163, 33, 0.29, 0.14],
  land: [110, 54, 0.07, 0.045],
  win: [400, 1560, 0.36, 0.095],
  place: [265, 120, 0.12, 0.085],
}
export function play(name) {
  if (!ctx || ctx.state !== 'running') return
  const [a, b, d, v] = fx[name],
    t = ctx.currentTime,
    o = ctx.createOscillator(),
    gain = ctx.createGain()
  o.type = name === 'crash' || name === 'land' ? 'triangle' : 'sine'
  o.frequency.setValueAtTime(a, t)
  o.frequency.exponentialRampToValueAtTime(b, t + d)
  gain.gain.setValueAtTime(0.0001, t)
  gain.gain.linearRampToValueAtTime(v, t + 0.007)
  gain.gain.exponentialRampToValueAtTime(0.0001, t + d)
  o.connect(gain)
  gain.connect(ctx.destination)
  o.start(t)
  o.stop(t + d + 0.01)
}

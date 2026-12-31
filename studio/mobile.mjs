import { execFileSync } from 'node:child_process'
import {
  readFileSync,
  writeFileSync,
  existsSync,
  copyFileSync,
  mkdirSync,
  readdirSync,
} from 'node:fs'
import sharp from 'sharp'

const run = (...args) =>
  execFileSync(process.platform === 'win32' ? 'npx.cmd' : 'npx', ['cap', ...args], {
    stdio: 'inherit',
  })
mkdirSync('www', { recursive: true })
for (const f of [
  'index.html',
  'echo.html',
  'sky.js',
  'sky.css',
  'harbor.webp',
  'wordmark.svg',
  'watch.webp',
  'warden.webp',
  'gear.webp',
  'kit.webp',
  'mango.webp',
  'coast.webp',
  'rooftops.webp',
  'storm.webp',
  'lagoon.webp',
  'kito.webp',
  'faces.webp',
  'game.js',
  'echo.js',
  'echo.css',
  'sabotage.html',
  'THREE.txt',
  'pal.svg',
  'look.css',
  'title.woff2',
  'body.woff2',
  'FONTS.txt',
])
  copyFileSync('../play/' + f, 'www/' + f)
copyFileSync('node_modules/phaser/dist/phaser.min.js', 'www/phaser.min.js')
copyFileSync('node_modules/phaser/LICENSE.md', 'www/PHASER.txt')
if (!existsSync('android')) run('add', 'android')
run('sync', 'android')
const dir = 'android/app/src/main/res/'
const patch = (file, rx, repl) => writeFileSync(file, readFileSync(file, 'utf8').replace(rx, repl))
patch('android/app/build.gradle', /versionCode [0-9]+/, 'versionCode 7')
patch('android/app/build.gradle', /versionName "[^"]+"/, 'versionName "2.0.0-preview.7"')
patch(dir + 'values/ic_launcher_background.xml', /#[A-Fa-f0-9]{6}/, '#0C1D26')
const art = readFileSync('../play/kito.webp')
const src = await sharp(art).flatten({ background: '#0c1d26' }).png().toBuffer()
const icon = (buffer, n) => sharp(buffer).resize(n, n).png().toBuffer()
for (const [d, k] of Object.entries({ mdpi: 1, hdpi: 1.5, xhdpi: 2, xxhdpi: 3, xxxhdpi: 4 })) {
  const base = dir + 'mipmap-' + d + '/ic_launcher'
  const png = await icon(src, 48 * k)
  writeFileSync(base + '.png', png)
  writeFileSync(base + '_round.png', png)
  await sharp({ create: { width: 108 * k, height: 108 * k, channels: 4, background: '#0000' } })
    .composite([{ input: await icon(art, 66 * k) }])
    .png()
    .toFile(base + '_foreground.png')
}
for (const d of readdirSync(dir).filter((x) => x.startsWith('drawable'))) {
  const file = dir + d + '/splash.png'
  if (!existsSync(file)) continue
  const { width, height } = await sharp(file).metadata()
  await sharp({ create: { width, height, channels: 4, background: '#0c1d26' } })
    .composite([{ input: await icon(art, Math.round(Math.min(width, height) * 0.32)) }])
    .png()
    .toFile(file)
}

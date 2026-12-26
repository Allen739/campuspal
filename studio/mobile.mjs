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
patch('android/app/build.gradle', /versionCode [0-9]+/, 'versionCode 2')
patch('android/app/build.gradle', /versionName "[^"]+"/, 'versionName "2.0.0-preview.2"')
patch(dir + 'values/ic_launcher_background.xml', /#[A-Fa-f0-9]{6}/, '#76EFFE')
const src = readFileSync('../play/pal.svg', 'utf8')
const art = src.replace(/<rect [^>]+\/>/, '')
const icon = (svg, n) => sharp(Buffer.from(svg), { density: 500 }).resize(n, n).png().toBuffer()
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
  await sharp({ create: { width, height, channels: 4, background: '#76effe' } })
    .composite([{ input: await icon(art, Math.round(Math.min(width, height) * 0.32)) }])
    .png()
    .toFile(file)
}

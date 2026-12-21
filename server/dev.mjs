import { spawn } from 'node:child_process'
import { mkdirSync } from 'node:fs'
import { createApp } from './index.mjs'
mkdirSync('data', { recursive: true })
const web = process.argv.includes('--web')
const api = createApp(undefined, Date.now, { localWeb: true })
api.listen(8787, web ? '127.0.0.1' : '0.0.0.0', () => {
  console.log('CampusPal API at http://localhost:8787/health')
  const expo = spawn(
    'npx',
    ['expo', 'start', '--port', '8081', ...(web ? ['--web', '--localhost'] : [])],
    {
      stdio: 'inherit',
      shell: process.platform === 'win32',
    },
  )
  expo.on('exit', () => api.close())
})

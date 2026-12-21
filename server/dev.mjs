import { spawn } from 'node:child_process'
import { mkdirSync } from 'node:fs'
import { createApp } from './index.mjs'
mkdirSync('data', { recursive: true })
const api = createApp()
api.listen(8787, '0.0.0.0', () => {
  const expo = spawn('npx', ['expo', 'start'], {
    stdio: 'inherit',
    shell: process.platform === 'win32',
  })
  expo.on('exit', () => api.close())
})

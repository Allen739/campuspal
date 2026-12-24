import { renderOrigin } from './beta'
import Constants from 'expo-constants'
import { Platform } from 'react-native'
import * as SecureStore from 'expo-secure-store'
import type { Snapshot } from './model'
const host = Constants.expoConfig?.hostUri?.split(':')[0] || 'localhost'
let server =
  Platform.OS === 'web'
    ? __DEV__
      ? 'http://127.0.0.1:8787'
      : ''
    : process.env.EXPO_PUBLIC_API_URL?.replace(/\/+$/, '') ||
      (__DEV__ ? 'http://' + host + ':8787' : '')
const serverKey = 'campuspal.origin'
export async function loadOrigin() {
  if (Platform.OS === 'web' || server) return true
  const saved = await SecureStore.getItemAsync(serverKey)
  if (saved) server = renderOrigin(saved) ?? ''
  return !!server
}
export async function connect(value: string) {
  const url = renderOrigin(value)
  if (!url) throw Error('Enter the full HTTPS link ending in .onrender.com.')
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), 90000)
  try {
    const response = await fetch(url + '/health', { signal: controller.signal })
    const health = await response.json()
    if (!response.ok || !health.ok || health.service !== 'campuspal' || health.version !== 1)
      throw Error()
    await SecureStore.setItemAsync(serverKey, url)
    server = url
  } catch {
    throw Error('Could not reach CampusPal. Verify the link and try again.')
  } finally {
    clearTimeout(timer)
  }
}
// Sessions are isolated by server, including when an APK with a baked-in URL replaces a beta.
function sessionKey() {
  return Platform.OS === 'web' || __DEV__
    ? 'campuspal.session'
    : 'campuspal.session.' + server.replace(/[^a-zA-Z0-9.-]/g, '_')
}

export async function readToken() {
  return Platform.OS === 'web'
    ? localStorage.getItem(sessionKey())
    : SecureStore.getItemAsync(sessionKey())
}
export async function saveToken(token: string) {
  if (Platform.OS === 'web') {
    if (token) localStorage.setItem(sessionKey(), token)
    else localStorage.removeItem(sessionKey())
  } else if (token) await SecureStore.setItemAsync(sessionKey(), token)
  else await SecureStore.deleteItemAsync(sessionKey())
}
type ResponseData = { state: Snapshot; token: string; uri: string }
export async function post<R = ResponseData>(
  path: string,
  token: string,
  p: object = {},
): Promise<R> {
  const ctl = new AbortController(),
    // A free service can take a minute to wake. Never repeat a write on timeout.
    timer = setTimeout(
      () => ctl.abort(),
      ['signup', 'login', 'state', 'arcade'].includes(path) ? 90000 : 18000,
    )
  try {
    const response = await fetch(server + '/api/' + path, {
      method: 'POST',
      signal: ctl.signal,
      headers: {
        'content-type': 'application/json',
        'X-CampusPal-Format': '2',
        Authorization: 'Bearer ' + token,
      },
      body: JSON.stringify(p),
    })
    const data = await response.json()
    if (!response.ok) throw Object.assign(new Error(data.error), { status: response.status })
    return data
  } catch (e) {
    if (e instanceof Error && 'status' in e) throw e
    throw new Error('Cannot reach CampusPal. Check your connection and server.')
  } finally {
    clearTimeout(timer)
  }
}

import Constants from 'expo-constants'
import { Platform } from 'react-native'
import * as SecureStore from 'expo-secure-store'
import type { Snapshot } from './model'
const host = Constants.expoConfig?.hostUri?.split(':')[0] || 'localhost'
const server =
  Platform.OS === 'web'
    ? __DEV__
      ? 'http://127.0.0.1:8787'
      : ''
    : process.env.EXPO_PUBLIC_API_URL?.replace(/\/+$/, '') || 'http://' + host + ':8787'
const slot = 'campuspal.session'
export async function readToken() {
  return Platform.OS === 'web' ? localStorage.getItem(slot) : SecureStore.getItemAsync(slot)
}
export async function saveToken(token: string) {
  if (Platform.OS === 'web') {
    if (token) localStorage.setItem(slot, token)
    else localStorage.removeItem(slot)
  } else if (token) await SecureStore.setItemAsync(slot, token)
  else await SecureStore.deleteItemAsync(slot)
}
export async function post(
  path: string,
  token: string,
  p: object = {},
): Promise<{ state: Snapshot; token: string; uri: string }> {
  const ctl = new AbortController(),
    timer = setTimeout(() => ctl.abort(), 15000)
  try {
    const response = await fetch(server + '/api/' + path, {
      method: 'POST',
      signal: ctl.signal,
      headers: { 'content-type': 'application/json', Authorization: 'Bearer ' + token },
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

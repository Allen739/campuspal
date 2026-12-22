import Constants from 'expo-constants'
import { useEffect, useState, useRef } from 'react'
import { Platform, Switch, View, Linking } from 'react-native'
import { post } from './api'
import { card, muted, row, T, useApp, Tap } from './ui'
import type { NotificationResponse } from 'expo-notifications'
import type { Snapshot } from './model'

const native = Platform.OS !== 'web' && Constants.appOwnership !== 'expo'
type Choices = { chats: boolean; plans: boolean; enabled: boolean }
const projectId =
  Constants.easConfig?.projectId ??
  Constants.expoConfig?.extra?.eas?.projectId ??
  process.env.EXPO_PUBLIC_PROJECT_ID
export function useAlerts(data: Snapshot | undefined, open: (id: number) => void) {
  const current = useRefLatest({ data, open })
  useEffect(() => {
    if (!native || !data) return
    let closed = false,
      remove = () => {}
    void import('expo-notifications')
      .then((n) => {
        if (closed) return
        const receive = (response: NotificationResponse | null) => {
          if (!response) return
          const payload = response.notification.request.content.data ?? {}
          const { data: s, open } = current.current
          if (
            s &&
            payload.recipient === s.id &&
            typeof payload.friend === 'number' &&
            s.people.some((p) => p.id === payload.friend)
          )
            open(payload.friend)
          n.clearLastNotificationResponse()
        }
        const listener = n.addNotificationResponseReceivedListener(receive)
        remove = () => listener.remove()
        receive(n.getLastNotificationResponse())
      })
      .catch(() => {})
    return () => {
      closed = true
      remove()
    }
  }, [data?.id])
}
function useRefLatest<T>(value: T) {
  const ref = useRef(value)
  useEffect(() => {
    ref.current = value
  })
  return ref
}

export function Alerts({ token }: { token: string }) {
  const { notify } = useApp()
  const [prefs, set] = useState<Choices>()
  const [busy, wait] = useState(false)
  const [error, warn] = useState('')
  useEffect(() => {
    if (!native) return
    void post<Choices>('preferences', token)
      .then(set)
      .catch(() => warn('Notification settings unavailable.'))
  }, [token])
  if (Platform.OS === 'web') return null
  async function change(key: 'chats' | 'plans') {
    if (!prefs || busy) return
    const next = { ...prefs, [key]: !prefs[key] }
    wait(true)
    warn('')
    try {
      let device
      if (next.chats || next.plans) {
        const n = await import('expo-notifications')
        if (Platform.OS === 'android')
          await n.setNotificationChannelAsync('circle', {
            name: 'Circle activity',
            importance: n.AndroidImportance.HIGH,
          })
        const permission = await n.getPermissionsAsync()
        if (!permission.granted && !(await n.requestPermissionsAsync()).granted) {
          warn('Allow notifications in your phone settings.')
          return
        }
        device = (await n.getExpoPushTokenAsync({ projectId })).data
      }
      await post('device', token, { ...next, device })
      set(next)
      notify('Notification settings saved')
    } catch {
      warn('Could not update alerts. Check your connection and device settings.')
    } finally {
      wait(false)
    }
  }
  const hint =
    !native || !projectId
      ? 'Available in a configured CampusPal build.'
      : prefs && !prefs.enabled
        ? 'Alerts are off on this server.'
        : null
  return (
    <View style={card}>
      <T bold={2}>Notifications on this phone</T>
      {hint ? (
        <T size={14} color={muted}>
          {hint}
        </T>
      ) : (
        prefs &&
        (['plans', 'chats'] as const).map((k) => {
          const label = k === 'chats' ? 'Direct messages' : 'Meetups and gifts'
          return (
            <View key={k} style={{ ...row, justifyContent: 'space-between' }}>
              <T size={15}>{label}</T>
              <Switch
                accessibilityLabel={label}
                disabled={busy}
                value={prefs[k]}
                onValueChange={() => void change(k)}
              />
            </View>
          )
        })
      )}
      {!!error && (
        <Tap onPress={() => void Linking.openSettings()}>
          <T size={14}>{error} Open settings</T>
        </Tap>
      )}
    </View>
  )
}

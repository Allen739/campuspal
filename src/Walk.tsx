import { useEffect, useState } from 'react'
import { View, AppState, Platform } from 'react-native'
import * as Location from 'expo-location'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { distance, segment, type Point, type Snapshot } from './model'
import {
  Badge,
  Button,
  card,
  center,
  Face,
  green,
  muted,
  pale,
  row,
  Sheet,
  T,
  Tap,
  useApp,
} from './ui'

type RecordData = { start: number; meters: number; buddy: number }
export function useTracker(s: Snapshot) {
  const [trip, set] = useState<RecordData>({ start: 0, meters: 0, buddy: 0 })
  const [warning, warn] = useState(''),
    [retry, restart] = useState(0)
  const slot = 'walk.' + s.code + '.' + s.id
  useEffect(() => {
    let closed = false,
      watch: Location.LocationSubscription | undefined,
      prev: Point | undefined
    const app = AppState.addEventListener('change', () => {
      prev = undefined
    })
    async function load() {
      if (!s.walking) {
        set({ start: 0, meters: 0, buddy: 0 })
        warn('')
        return
      }
      const saved = JSON.parse((await AsyncStorage.getItem(slot)) || 'null')
      if (closed) return
      let current: RecordData =
        saved?.start === s.walking ? saved : { start: s.walking, meters: 0, buddy: 0 }
      set(current)
      warn('Waiting for GPS…')
      const record = (sample: {
        coords: Pick<Point, 'accuracy' | 'longitude' | 'latitude'>
        timestamp: number
      }) => {
        if (closed || AppState.currentState === 'background') return
        const p = {
          latitude: sample.coords.latitude,
          longitude: sample.coords.longitude,
          accuracy: sample.coords.accuracy,
          time: sample.timestamp,
        }
        if ((p.accuracy ?? 99) > 30) {
          warn('Weak GPS. Try an open area.')
          prev = undefined
          return
        }
        warn('')
        const delta = prev ? segment(prev, p) : -1
        if (delta !== 0) prev = p
        if (delta > 0) {
          current = { ...current, meters: current.meters + delta }
          set(current)
          void AsyncStorage.setItem(slot, JSON.stringify(current))
        }
      }
      const failed = () => warn('GPS unavailable. Check location permissions.')
      if (Platform.OS === 'web') {
        const id = navigator.geolocation.watchPosition(record, failed, { enableHighAccuracy: true })
        watch = { remove: () => navigator.geolocation.clearWatch(id) }
      } else
        watch = await Location.watchPositionAsync(
          { accuracy: Location.Accuracy.High, distanceInterval: 3, timeInterval: 2000 },
          record,
          failed,
        )
      if (closed) watch.remove()
    }
    load().catch(() => {
      if (!closed) warn('GPS unavailable. Check location permissions.')
    })
    return () => {
      closed = true
      watch?.remove()
      app.remove()
    }
  }, [s.walking, slot, retry])
  return {
    trip,
    warning,
    retry: () => restart((n) => n + 1),
    save: async (start: number, buddy: number) => {
      const record = { start, buddy, meters: 0 }
      await AsyncStorage.setItem(slot, JSON.stringify(record))
      set(record)
      restart((n) => n + 1)
    },
  }
}
export function Walk({
  notice,
  tracker,
  friend,
}: {
  notice: string
  tracker: ReturnType<typeof useTracker>
  friend?: number
}) {
  const { me, s, go, send, open, notify } = useApp()
  const { trip, warning } = tracker
  const [buddy, pick] = useState(friend || 0),
    [busy, wait] = useState(false),
    [cancel, confirm] = useState(false)
  const [time, tick] = useState(Date.now())
  useEffect(() => {
    const t = setInterval(() => tick(Date.now()), 1000)
    return () => clearInterval(t)
  }, [])
  const active = !!s.walking
  const friends = s.people.filter(
    (p) =>
      p.id !== me.id &&
      s.messages.some(
        (m) =>
          m.kind === 'invite' &&
          !m.closed &&
          m.accepted > time - 7200000 &&
          (m.src === p.id || m.dst === p.id),
      ),
  )
  const withPal = s.people.find((p) => p.id === (active ? trip.buddy : buddy))
  async function start() {
    wait(true)
    try {
      if (!(await Location.requestForegroundPermissionsAsync()).granted) {
        notify('Allow location in Settings to measure your walk.')
        return
      }
      const next = await send('start')
      if (next) await tracker.save(next.walking, buddy)
    } catch {
      notify('Location is unavailable on this device.')
    } finally {
      wait(false)
    }
  }
  async function finish() {
    wait(true)
    const next = await send('finish', {
      meters: Math.floor(trip.meters),
      start: s.walking,
      offset: new Date(s.walking).getTimezoneOffset(),
      to: trip.buddy,
    })
    wait(false)
    if (next) {
      const earned = next.earned.findIndex((v, i) => v && !s.earned[i])
      go(1)
      if (earned !== -1) open({ page: 'badges', id: earned })
      else notify(distance(trip.meters) + ' added to your balance')
    }
  }
  const seconds = Math.max(0, Math.floor((time - s.walking) / 1000))
  return (
    <Sheet
      title={active ? 'Walking' : 'Take a walk'}
      notice={notice}
      subtitle={withPal ? 'With ' + withPal.name : 'Solo'}
      icon={<Face p={me} size={72} />}
    >
      {active ? (
        <>
          <View style={{ ...card, ...center, backgroundColor: '#edf8ce' }}>
            <Badge id={withPal ? 3 : 0} size={90} />
            <T bold={3} size={50}>
              {distance(trip.meters)}
            </T>
            <T bold={1}>
              {Math.floor(seconds / 60)}m {seconds % 60}s
            </T>
            {warning && (
              <Tap onPress={tracker.retry}>
                <T size={14}>{warning} Tap to retry.</T>
              </Tap>
            )}
          </View>
          <T color={muted}>
            Keep CampusPal open and your screen awake. You can close this sheet while you walk.
            Finish after at least 10 m.
          </T>
          <Button disabled={busy || trip.meters < 10} onPress={finish}>
            Finish walk
          </Button>
          <Button
            light
            onPress={async () => {
              if (!cancel) confirm(true)
              else if (await send('cancel')) open(null)
            }}
          >
            {cancel ? 'Confirm discard' : 'Discard walk'}
          </Button>
        </>
      ) : (
        <>
          <T color={muted}>
            Only your distance and walk time are saved. Keep the app open while you walk. Every
            kilometre earns you 1 km in the shop.
          </T>
          <View style={{ ...row, flexWrap: 'wrap', gap: 10 }}>
            {[undefined, ...friends].map((p) => (
              <Tap
                key={p?.id ?? 0}
                onPress={() => pick(p?.id ?? 0)}
                style={{
                  ...center,
                  backgroundColor: buddy === (p?.id ?? 0) ? green : pale,
                  padding: 12,
                  borderRadius: 21,
                }}
              >
                <Face p={p ?? me} size={59} />
                <T size={14}>{p?.name ?? 'Solo'}</T>
              </Tap>
            ))}
          </View>
          <T color={muted} size={14}>
            Friends appear here after either of you accepts a walk invite. Each person records their
            own distance.
          </T>
          <Button disabled={busy} onPress={start}>
            Start walking
          </Button>
          <Button light onPress={() => go(2)}>
            Invite someone in Chats
          </Button>
        </>
      )}
    </Sheet>
  )
}

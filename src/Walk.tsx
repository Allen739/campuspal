import { useEffect, useState } from 'react'
import { View, AppState, Platform } from 'react-native'
import * as Location from 'expo-location'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake'
import Svg, { Path, Polyline, Circle } from 'react-native-svg'
import { feedback, Float } from './Motion'
import { voyage } from './journey'
import { awards, distance, duration, segment, type Point, type Snapshot } from './model'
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

type RecordData = { start: number; meters: number; buddy: number; pausedAt: number; rest: number }
const empty: RecordData = { start: 0, meters: 0, buddy: 0, pausedAt: 0, rest: 0 }

export function useTracker(s: Snapshot) {
  const [trip, set] = useState(empty)
  const [warning, warn] = useState(''),
    [retry, restart] = useState(0)
  const [trail, draw] = useState<Point[]>([])
  const slot = 'walk.' + s.code + '.' + s.id
  const mine = !!s.walking && s.walking === trip.start
  const recording = mine && !trip.pausedAt

  // A session on another device must never implicitly start this device's GPS.
  useEffect(() => {
    let closed = false
    if (!s.walking) {
      set(empty)
      draw([])
      warn('')
      void AsyncStorage.removeItem(slot).catch(() => {})
      return
    }
    void AsyncStorage.getItem(slot)
      .then((raw) => {
        if (closed || !raw) return
        const saved = JSON.parse(raw)
        if (saved?.start === s.walking)
          set((prev) => (prev.start === s.walking ? prev : { ...empty, ...saved }))
      })
      .catch(() => {
        if (!closed) warn('Could not recover this walk.')
      })
    return () => {
      closed = true
    }
  }, [slot, s.walking])
  useEffect(() => {
    if (mine)
      void AsyncStorage.setItem(slot, JSON.stringify(trip)).catch(() =>
        warn('Keep the app open. Could not save progress locally.'),
      )
  }, [slot, mine, trip])
  useEffect(() => {
    if (!recording) return
    let closed = false,
      watch: Location.LocationSubscription | undefined,
      prev: Point | undefined
    const app = AppState.addEventListener('change', () => {
      prev = undefined
    })
    const tag = 'CampusPal.Walk'
    if (Platform.OS !== 'web') void activateKeepAwakeAsync(tag).catch(() => {})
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
      // Start a new line on a break in coverage. Coordinates never leave memory.
      if (delta < 0) draw([p])
      if (delta > 0) {
        set((v) => ({ ...v, meters: v.meters + delta }))
        draw((path) => [...path.slice(-299), p])
      }
    }
    const failed = () => {
      if (!closed) warn('GPS unavailable. Check location permissions.')
    }
    async function start() {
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
    void start().catch(failed)
    return () => {
      closed = true
      watch?.remove()
      app.remove()
      if (Platform.OS !== 'web') void deactivateKeepAwake(tag).catch(() => {})
    }
  }, [recording, retry, slot, s.walking])
  return {
    trip,
    warning,
    mine,
    trail,
    retry: () => restart((n) => n + 1),
    save: (start: number, buddy: number) => set({ ...empty, start, buddy }),
    toggle: () => {
      const now = Date.now()
      set((v) =>
        v.pausedAt
          ? { ...v, pausedAt: 0, rest: v.rest + Math.max(0, now - v.pausedAt) }
          : { ...v, pausedAt: now },
      )
      feedback()
    },
  }
}

function Trail({ points }: { points: Point[] }) {
  const first = points[0]!
  const x = points.map(
    (p) => (p.longitude - first.longitude) * Math.cos((first.latitude * Math.PI) / 180),
  )
  const y = points.map((p) => first.latitude - p.latitude)
  const mid = (a: number[]) => (Math.min(...a) + Math.max(...a)) / 2
  const cx = mid(x),
    cy = mid(y)
  const scale = Math.min(
    238 / (Math.max(...x) - Math.min(...x)),
    78 / (Math.max(...y) - Math.min(...y)),
    1000000,
  )
  const line = points.map((_, i) => [150 + (x[i]! - cx) * scale, 56 + (y[i]! - cy) * scale])
  const end = line[line.length - 1]!
  return (
    <Svg width="100%" height={112} viewBox="0 0 300 112">
      {Array.from({ length: 15 }, (_, i) => (
        <Path
          key={i}
          d={'M' + (i * 21 + 3) + ' 0v112 M0 ' + (i * 21 + 3) + 'h300'}
          stroke="#d4e6ab"
          strokeWidth={1}
        />
      ))}
      <Polyline
        points={line.map((p) => p.join(',')).join(' ')}
        stroke="#252438"
        strokeWidth="5"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
      <Circle
        cx={line[0]![0]}
        cy={line[0]![1]}
        r={6}
        fill="white"
        stroke="#252438"
        strokeWidth={3}
      />
      <Circle cx={end[0]} cy={end[1]} r={14} fill="#a6ce40" opacity={0.42} />
      <Circle cx={end[0]} cy={end[1]} r={8} fill={green} stroke="#252438" strokeWidth={3} />
    </Svg>
  )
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
  const [summary, recap] = useState<{
    meters: number
    seconds: number
    badges: number[]
    sparks: number
  }>()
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
      if (next) tracker.save(next.walking, buddy)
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
      paused: Math.floor(restTime(Date.now()) / 1000),
      start: s.walking,
      offset: new Date(s.walking).getTimezoneOffset(),
      to: trip.buddy,
    })
    wait(false)
    if (next) {
      feedback(true)
      recap({
        meters: Math.floor(trip.meters),
        seconds: next.history[0]?.seconds ?? 0,
        badges: next.earned.flatMap((v, i) => (v && !s.earned[i] ? [i] : [])),
        sparks: Math.floor(next.journey.meters / 100) - Math.floor(s.journey.meters / 100),
      })
    }
  }
  if (summary) {
    const { next, left, here } = voyage(s.journey.total)
    const unlocked = here.at > s.journey.total - summary.sparks
    return (
      <Sheet
        notice={notice}
        title="Walk saved"
        subtitle={duration(summary.seconds)}
        icon={<Face p={me} size={76} />}
      >
        <View style={{ ...card, backgroundColor: '#edf9c9' }}>
          <T bold={3} size={33}>
            {distance(summary.meters)}
          </T>
          <T bold={2}>
            +{summary.sparks} {summary.sparks === 1 ? 'spark' : 'sparks'} for {s.circle}
          </T>
          <T size={15}>
            {unlocked ? here.name + ' unlocked! ' : ''}
            {left} more {left === 1 ? 'spark' : 'sparks'} to reach {next.name}.{' '}
            {100 - (s.journey.meters % 100)} m to your next spark.
          </T>
          <T size={14}>Shop balance · {distance(s.balance)}</T>
        </View>
        {summary.badges.map((i) => (
          <Tap
            key={i}
            label={'View ' + awards[i]![0]}
            style={{ ...card, ...row, gap: 12 }}
            onPress={() => open({ page: 'badges', id: i })}
          >
            <Badge id={i} size={65} />
            <View style={{ flex: 1 }}>
              <T size={13} color={muted}>
                New badge
              </T>
              <T bold={3} size={20}>
                {awards[i]![0]}
              </T>
            </View>
          </Tap>
        ))}
        <Button
          onPress={() => {
            go(0)
            open({ page: unlocked ? 'reward' : 'atlas', id: unlocked ? summary.sparks : undefined })
          }}
        >
          {unlocked ? 'See your new world' : 'View shared progress'}
        </Button>
      </Sheet>
    )
  }
  const restTime = (now: number) =>
    trip.rest + (trip.pausedAt ? Math.max(0, now - trip.pausedAt) : 0)
  const seconds = Math.max(0, Math.floor((time - s.walking - restTime(time)) / 1000))
  const progress = (s.journey.meters % 100) + Math.floor(trip.meters)
  const earned = Math.floor(progress / 100)
  const remaining = 100 - (progress % 100)
  const pace = Math.round((seconds * 1000) / trip.meters)
  return (
    <Sheet
      title={
        active
          ? !tracker.mine
            ? 'Active walk'
            : trip.pausedAt
              ? 'Paused'
              : 'Walking'
          : 'Record a real walk'
      }
      notice={notice}
      subtitle={
        active && !tracker.mine ? 'No GPS access here' : withPal ? 'With ' + withPal.name : 'Solo'
      }
      icon={<Face p={me} size={72} />}
    >
      {active ? (
        <>
          {tracker.mine ? (
            <>
              <View style={{ ...card, ...center, backgroundColor: '#edf8ce' }}>
                {tracker.trail.length > 1 ? (
                  <Trail points={tracker.trail} />
                ) : (
                  <Float>
                    <Badge id={withPal ? 3 : 0} size={84} />
                  </Float>
                )}
                <T bold={3} size={48}>
                  {distance(trip.meters)}
                </T>
                <T bold={1}>
                  {duration(seconds)}
                  {trip.meters >= 10
                    ? '   ·   ' +
                      Math.floor(pace / 60) +
                      ':' +
                      String(pace % 60).padStart(2, '0') +
                      ' / km'
                    : ''}
                </T>
                <T bold={2} size={14}>
                  {earned} sparks on finish · {remaining} m to the next
                </T>
                <View
                  style={{ width: '95%', height: 8, backgroundColor: 'white', borderRadius: 6 }}
                >
                  <View
                    style={{
                      height: 8,
                      borderRadius: 6,
                      width: (100 - remaining + '%') as `${number}%`,
                      backgroundColor: '#43855b',
                    }}
                  />
                </View>
                {!!warning && !trip.pausedAt && (
                  <Tap onPress={tracker.retry}>
                    <T size={14}>{warning} Tap to retry.</T>
                  </Tap>
                )}
              </View>
              <T color={muted} size={14}>
                {trip.pausedAt
                  ? 'Time and distance are paused. Your next GPS fix starts a new line.'
                  : 'Keep CampusPal open while you walk. This live trail stays on your screen only. Finish after 10 m.'}
              </T>
              <View style={{ ...row, gap: 8 }}>
                <Button style={{ flex: 1 }} light disabled={busy} onPress={tracker.toggle}>
                  {trip.pausedAt ? 'Resume' : 'Pause'}
                </Button>
                <Button style={{ flex: 1.5 }} disabled={busy || trip.meters < 10} onPress={finish}>
                  Finish walk
                </Button>
              </View>
            </>
          ) : (
            <T color={muted}>
              Continue on the device where you started this walk. Discarding here ends it on every
              device.
            </T>
          )}
          <Button
            light
            disabled={busy}
            onPress={async () => {
              if (!cancel) confirm(true)
              else if (await send('cancel', { start: s.walking })) open(null)
            }}
          >
            {cancel ? 'Confirm discard' : 'Discard walk'}
          </Button>
        </>
      ) : (
        <>
          <View style={{ ...card, backgroundColor: '#eefaaf' }}>
            <T bold={3} size={21}>
              {100 - (s.journey.meters % 100)} m to your next spark
            </T>
            <T size={15}>
              Going to class? Start outdoors and keep CampusPal open. Walk at least 10 m, then tap
              Finish walk.
            </T>
            <T size={15}>
              Every 100 m adds a spark to your circle. Leftover metres carry over. Spend your
              distance in the shop.
            </T>
          </View>
          <T size={14} color={muted}>
            GPS measures the distance. Your route stays on this phone. Moving your pal on the map
            earns stamps instead.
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
          {s.journey.started ? (
            <Button onPress={() => open({ page: 'focus' })}>Return to focus timer</Button>
          ) : (
            <Button disabled={busy} onPress={start}>
              Start walking
            </Button>
          )}
          <Button light onPress={() => open({ page: 'invite' })}>
            Invite a friend
          </Button>
        </>
      )}
    </Sheet>
  )
}

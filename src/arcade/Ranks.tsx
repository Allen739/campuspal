import { useEffect, useState, useRef } from 'react'
import { ActivityIndicator, AppState, Animated, ScrollView, View } from 'react-native'
import {
  ChevronRight,
  Crown,
  RefreshCw,
  Globe2,
  Footprints,
  Play,
  Users,
  Flag,
} from 'lucide-react-native'
import { useApp, useSize, green, Tap, Face } from '../ui'
import { useSpring, Enter, Float } from '../Motion'
import { Dusk } from '../Sky'
import { post } from '../api'
import { T, ink, cream, center, row } from './Art'
import { Heading, roundButton, surface } from './Harbor'
import { levels, shoot, daily, periods, type Board, type Entry, type Replay } from './game'
export type Race = { p: Entry; angle: number; route: number; day: number; challenge: boolean }
const fmt = (n: number) => n.toLocaleString()
function Column({ p, select }: { p: Entry; select: () => void }) {
  const { k } = useSize(),
    step = p.place - 1
  const v = useSpring(1, (2 - step) * 95, 0)
  const h = (104 - 23 * step) * k
  const color = ['#ffda66', '#bbe1ff', '#ffac8b'][step]!
  return (
    <Animated.View
      style={{
        flex: 1,
        maxWidth: 163,
        opacity: v,
        transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [h, 0] }) }],
      }}
    >
      <Tap label={'Podium ' + p.name} onPress={select} style={{ alignItems: 'center', gap: 3 }}>
        <Float seed={step} lift={4}>
          {step === 0 && (
            <View style={{ ...center, marginBottom: -1, transform: [{ rotate: '-12deg' }] }}>
              <Crown size={28 * k} color="#fff4b2" fill="#ffb71e" />
            </View>
          )}
          <Face p={p} size={(step === 0 ? 85 : 67) * k} />
        </Float>
        <View style={{ paddingHorizontal: 4, maxWidth: '100%' }}>
          <T size={15} lines={1} color="white">
            {p.name}
          </T>
        </View>
        <View
          style={{
            ...center,
            width: '100%',
            height: Math.max(h, 49),
            borderTopLeftRadius: 19,
            borderTopRightRadius: 19,
            backgroundColor: color,
            borderTopColor: '#ffffff85',
            borderTopWidth: 4,
          }}
        >
          <T size={step ? 20 : 29} color={ink}>
            #{p.place}
          </T>
          <T size={14} color={ink}>
            {fmt(p.total)}
          </T>
        </View>
      </Tap>
    </Animated.View>
  )
}
type Props = {
  token: string
  period: number
  world: boolean
  listed: boolean
  visibility: () => void
  setPeriod: (v: number) => void
  scope: (v: boolean) => void
  walk: () => void
  race: (r: Race) => void
  back: () => void
  cleared: number
}
export function Ranks({
  token,
  period,
  world,
  listed,
  visibility,
  setPeriod,
  scope,
  walk,
  race,
  back,
  cleared,
}: Props) {
  const { s, me, open } = useApp(),
    { bottom, top, k } = useSize()
  const [data, set] = useState<Board>(),
    [error, warn] = useState(''),
    [retry, again] = useState(0)
  const [who, pick] = useState<Entry>(),
    [runs, load] = useState<Replay>(),
    [busy, wait] = useState(false)
  const latest = useRef(0)
  useEffect(() => {
    set(undefined)
  }, [world, period])
  useEffect(() => {
    let live = true
    async function reload() {
      if (!live || AppState.currentState === 'background' || who) return
      const n = ++latest.current
      wait(true)
      try {
        const result = await post<Board>('arcade', token, { op: 'board', period, world })
        if (live && n === latest.current) {
          set(result)
          warn('')
        }
      } catch (e) {
        if (live) warn((e as Error).message)
      } finally {
        if (live && n === latest.current) wait(false)
      }
    }
    void reload()
    const timer = setInterval(reload, world ? 20000 : 60000)
    const sub = AppState.addEventListener('change', (s) => {
      if (s === 'active') void reload()
    })
    return () => {
      live = false
      sub.remove()
      clearInterval(timer)
    }
  }, [period, token, world, s.revision, retry, who, listed])
  useEffect(() => {
    if (!who) return
    let active = true
    warn('')
    load(undefined)
    post<Replay>('arcade', token, { op: 'replay', id: who.id })
      .then((r) => {
        if (active) load(r)
      })
      .catch((e) => {
        if (active) warn(e.message)
      })
    return () => {
      active = false
    }
  }, [who, token])
  if (who)
    return (
      <View style={{ flex: 1, paddingTop: top, paddingBottom: bottom + 76, paddingHorizontal: 16 }}>
        <Heading title="Best shots" back={() => pick(undefined)} />
        <ScrollView contentContainerStyle={{ gap: 12, paddingBottom: 16 }}>
          <View style={{ ...center, gap: 5 }}>
            <Float>
              <Face p={who} size={88} />
            </Float>
            <T size={24} lines={1} color="white">
              {who.name}
            </T>
            <T size={14} color="#ece2ff" soft>
              Watch a replay or race a story shot.
            </T>
          </View>
          {error ? (
            <T color={cream}>{error}</T>
          ) : !runs ? (
            <ActivityIndicator color="white" />
          ) : (
            [
              ...runs.daily.map((a, i) => ({ a, i, d: runs.day })),
              ...runs.story.map((a, i) => ({ a, i, d: 0 })),
            ].map(({ a, i, d }) => {
              const go = (challenge: boolean) =>
                race({ p: who, angle: a, route: i, day: d, challenge })
              return (
                <View key={d + '-' + i} style={{ ...surface, ...row, padding: 10 }}>
                  <View style={{ flex: 1, paddingLeft: 6 }}>
                    <T align="left" size={15}>
                      {d ? 'Cup round ' : 'Route '}
                      {i + 1}
                    </T>
                    <T align="left" size={13} color="#64578c">
                      {shoot(d ? daily(d, i) : levels[i]!, a).score} pts
                    </T>
                  </View>
                  <Tap
                    label={'Replay ' + d + ' ' + i}
                    style={{ ...roundButton, backgroundColor: '#eae6fd' }}
                    onPress={() => go(false)}
                  >
                    <Play size={17} fill={ink} color={ink} />
                  </Tap>
                  {!d && i <= cleared && (
                    <Tap
                      label={'Race route ' + (i + 1)}
                      style={{
                        ...row,
                        gap: 6,
                        backgroundColor: green,
                        borderRadius: 22,
                        paddingHorizontal: 15,
                        height: 45,
                      }}
                      onPress={() => go(true)}
                    >
                      <Flag size={16} color={ink} />
                      <T size={14}>Race</T>
                    </Tap>
                  )}
                </View>
              )
            })
          )}
          {runs && !runs.story.length && !runs.daily.length && (
            <T color="white">No story or current cup replay yet.</T>
          )}
        </ScrollView>
      </View>
    )
  const podium = data?.rows.slice(0, 3) ?? []
  if (podium.length > 1) podium.splice(0, 2, podium[1]!, podium[0]!)
  return (
    <View
      style={{ flex: 1, paddingTop: top + 5, paddingHorizontal: 16, paddingBottom: bottom + 73 }}
    >
      <View
        pointerEvents="none"
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: top + 100,
          height: 465 * k,
          opacity: 0.58,
        }}
      >
        <Dusk />
      </View>
      <View style={{ ...row, gap: 7, paddingBottom: 10 }}>
        <View style={{ flex: 1 }}>
          <T align="left" size={30 * k + 3} space={-1.2} color="white">
            Leaderboard
          </T>
        </View>
        <Tap label="Walking ranks" onPress={walk} style={roundButton}>
          <Footprints size={21} color="white" />
        </Tap>
        <Tap label="Refresh scores" onPress={() => again((n) => n + 1)} style={roundButton}>
          {busy ? <ActivityIndicator color="white" /> : <RefreshCw size={19} color="white" />}
        </Tap>
      </View>
      <View style={{ ...row, backgroundColor: '#11123388', borderRadius: 25, padding: 4 }}>
        {['Circle', 'World'].map((v, i) => (
          <Tap
            key={v}
            label={v}
            onPress={() => scope(i === 1)}
            style={{
              ...center,
              ...row,
              gap: 6,
              borderRadius: 22,
              flex: 1,
              height: 39,
              backgroundColor: world === !!i ? green : 'transparent',
            }}
          >
            {i ? (
              <Globe2 color={world ? ink : 'white'} size={17} />
            ) : (
              <Users size={17} color={!world ? ink : 'white'} />
            )}
            <T size={15} color={world === !!i ? ink : 'white'}>
              {v}
            </T>
          </Tap>
        ))}
      </View>
      <View style={{ ...row, paddingVertical: 6 }}>
        {periods.map((v, i) => (
          <Tap
            key={v}
            label={v}
            onPress={() => setPeriod(i)}
            style={{
              ...center,
              height: 39,
              flex: 1,
              borderRadius: 18,
              backgroundColor: period === i ? 'white' : 'transparent',
            }}
          >
            <T size={13} color={period === i ? ink : '#eeeafd'}>
              {v}
            </T>
          </Tap>
        ))}
      </View>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingVertical: 6 }}
      >
        {error && (
          <T color={cream} size={14}>
            {error}
          </T>
        )}
        {world && (
          <Tap
            label={listed ? 'Leave world board' : 'Join world board'}
            onPress={visibility}
            style={{
              ...row,
              gap: 9,
              backgroundColor: '#181437bc',
              borderRadius: 19,
              padding: 13,
              marginBottom: 10,
            }}
          >
            <View style={{ flex: 1 }}>
              <T align="left" size={13} color="white" soft>
                {listed
                  ? 'Your name, avatar and best shots are visible to all players.'
                  : 'Show your name, avatar, scores and replays to all players?'}
              </T>
            </View>
            <T color={green} size={14}>
              {listed ? 'Leave' : 'Join'}
            </T>
          </Tap>
        )}
        {data && !!podium.length && (
          <View
            style={{
              ...row,
              justifyContent: 'center',
              alignItems: 'flex-end',
              marginHorizontal: 12,
              gap: 6,
              overflow: 'hidden',
            }}
          >
            {podium.map((p) => (
              <Column key={p.id + '-' + period + '-' + world} p={p} select={() => pick(p)} />
            ))}
          </View>
        )}
        {data && (
          <View style={{ ...surface, backgroundColor: cream, gap: 7, padding: 12 }}>
            {podium.length === 0 ? (
              <View style={{ ...center, gap: 12, paddingVertical: 22 }}>
                <Float>
                  <Face p={me} size={92} />
                </Float>
                <T size={21}>{period ? 'The cup is open' : 'First place is open'}</T>
                <T soft size={14}>
                  {period
                    ? 'Complete a Daily Cup route to post a score.'
                    : 'Deliver three letters in one shot to post a score.'}
                </T>
                <Tap
                  label="Play now"
                  onPress={back}
                  style={{
                    ...center,
                    paddingHorizontal: 23,
                    borderRadius: 24,
                    height: 46,
                    backgroundColor: green,
                  }}
                >
                  <T>Play now</T>
                </Tap>
              </View>
            ) : (
              <>
                <T size={14} color="#524275">
                  {data.gap
                    ? fmt(data.gap) + ' pts to pass ' + data.above
                    : data.me
                      ? 'You’re in first place!'
                      : period
                        ? 'Best cup per day'
                        : 'Best score on every route'}
                </T>
                {data.rows.map((p, i) => (
                  <Enter key={p.id} delay={Math.min(i, 5) * 32}>
                    <Tap
                      label={'Shots by ' + p.name}
                      onPress={() => pick(p)}
                      style={{
                        ...row,
                        backgroundColor: p.id === me.id ? '#def99a' : 'white',
                        gap: 8,
                        borderRadius: 19,
                        padding: 9,
                      }}
                    >
                      <T color="#594995" size={14}>
                        #{p.place}
                      </T>
                      <Face p={p} size={43} />
                      <View style={{ flex: 1 }}>
                        <T lines={1} size={15} align="left">
                          {p.name}
                        </T>
                        {p.id === me.id && (
                          <T size={10} space={1} align="left" color="#437124">
                            YOU
                          </T>
                        )}
                      </View>
                      <T size={16}>{fmt(p.total)}</T>
                      <ChevronRight color={ink} size={15} />
                    </Tap>
                  </Enter>
                ))}
                <T size={12} color="#65588d" soft>
                  {world ? 'Top 50 and your rank · ' : ''}Tap a player to watch or race.
                </T>
              </>
            )}
          </View>
        )}
        {!world && (
          <Tap
            label="Invite friends to circle"
            onPress={() => open({ page: 'profile' })}
            style={{ ...row, ...center, padding: 14, gap: 8 }}
          >
            <Users size={18} color="white" />
            <T color="white" size={14}>
              Invite friends to your circle
            </T>
          </Tap>
        )}
      </ScrollView>
    </View>
  )
}

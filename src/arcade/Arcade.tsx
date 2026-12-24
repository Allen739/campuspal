import { useState, useEffect, useRef, useLayoutEffect } from 'react'
import { ActivityIndicator, View, ScrollView, BackHandler, AppState } from 'react-native'
import { StatusBar } from 'expo-status-bar'
import { LinearGradient } from 'expo-linear-gradient'
import { ArrowRight, RotateCcw, Gamepad2, Heart } from 'lucide-react-native'
import { useApp, useSize, green, Badge, Tap as Press } from '../ui'
import { post } from '../api'
import { Burst, Enter, Float, feedback } from '../Motion'
import { Leaderboard } from '../Leaderboard'
import { Playfield } from './Play'
import { Ranks, type Race } from './Ranks'
import { Album, Case, Heading, Port, surface } from './Harbor'
import { T, Tap, Courier, Star, cream, fill, row, center, ink, butter } from './Art'
import { levels, cup, daily, shoot, letters, chapters, trophies, type Progress } from './game'

type Page = 'port' | 'ranks' | 'walk' | 'case' | 'book' | 'play' | 'receipt' | 'end'
type Props = { token: string; ranking: boolean; hide: (v: boolean) => void }
export function Arcade({ token, ranking, hide }: Props) {
  const { me, go } = useApp(),
    { top, bottom } = useSize()
  const initial = ranking ? 'ranks' : 'port'
  const [page, show] = useState<Page>(initial),
    [p, set] = useState<Progress>()
  const [period, select] = useState(0),
    [world, scope] = useState(false)
  const [shots, save] = useState<number[]>([]),
    [day, date] = useState(0),
    [route, pick] = useState(0)
  const [race, against] = useState<Race>(),
    [angle, launch] = useState(0),
    [stamp, earned] = useState(-1)
  const [busy, wait] = useState(false),
    [error, warn] = useState(''),
    retry = useRef<() => void>(() => {})
  const [record, high] = useState(false),
    [journal, read] = useState(false)
  const lock = useRef(false)
  const full = !['port', 'ranks', 'walk'].includes(page)
  useLayoutEffect(() => {
    hide(full)
    return () => hide(false)
  }, [full, hide])
  function back() {
    if (page === 'walk' || (race && page === 'play')) {
      against(undefined)
      show('ranks')
    } else if (page === 'receipt' && journal) show('book')
    else if (page === 'ranks') {
      if (ranking) go(4)
      else show('port')
    } else {
      against(undefined)
      show(initial)
    }
  }
  useEffect(() => {
    if (page === initial && !error) return
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (!lock.current) {
        if (error && p) {
          warn('')
          show(initial)
        } else back()
      }
      return true
    })
    return () => sub.remove()
  })
  async function sync(body: object, after?: (v: Progress) => void) {
    if (lock.current) return
    lock.current = true
    retry.current = () => void sync(body, after)
    wait(true)
    warn('')
    try {
      const value = await post<Progress>('arcade', token, body)
      if (typeof value?.day !== 'number') throw Error('Game update unavailable.')
      set(value)
      after?.(value)
    } catch (e) {
      warn((e as Error).message)
    } finally {
      lock.current = false
      wait(false)
    }
  }
  useEffect(() => {
    void sync({ op: 'progress' })
  }, [token])
  const run = cup(day, shots)
  function play(i: number, d = 0, r?: Race) {
    flash(false)
    save([])
    date(d)
    pick(i)
    against(r)
    earned(-1)
    read(false)
    show('play')
  }
  const [restored, flash] = useState(false)
  useEffect(() => {
    if (!restored) return
    const timer = setTimeout(() => flash(false), 1150)
    return () => clearTimeout(timer)
  }, [restored])
  useEffect(() => {
    if (page !== 'port') return
    const listener = AppState.addEventListener('change', (state) => {
      if (state === 'active') void sync({ op: 'progress' })
    })
    return () => listener.remove()
  }, [page])
  const backdrop = (
    <LinearGradient style={fill} colors={['#1d1b3b', '#594c97', '#3b3467', '#191934']} />
  )
  if (!p && !error)
    return (
      <View style={{ ...center, flex: 1, backgroundColor: '#292451' }}>
        <ActivityIndicator color={green} />
      </View>
    )
  const replay = race && !race.challenge
  const round = replay ? race.route : Math.min(6, run.wins.length)
  const level = day ? daily(day, round) : levels[route]!
  const result = shoot(level, angle)
  const prize = p ? trophies(p)[stamp] : undefined
  function win(a: number) {
    if (!p) return
    const next = [...shots, a]
    void sync(day ? { op: 'cup', day, shots: next } : { op: 'story', route, angle: a }, (v) => {
      const before = trophies(p)
      const idx = trophies(v).findIndex(([, , n, g], i) => n >= g && before[i]![2] < g)
      if (idx >= 0) earned(idx)
      if (day) {
        const nextRun = cup(day, next)
        flash(nextRun.restored > run.restored)
        save(next)
        if (nextRun.done) {
          show('end')
          high(v.today > p.today)
        }
      } else {
        high(p.story[route] !== v.story[route])
        launch(a)
        show('receipt')
      }
    })
  }
  function miss(a: number) {
    if (!day) return
    const next = [...shots, a]
    save(next)
    if (cup(day, next).done) {
      show('end')
      high(false)
    }
  }
  function scores(i: number) {
    select(i)
    scope(false)
    against(undefined)
    show('ranks')
  }
  const heading = page === 'case' ? 'Achievements' : 'Postcards'
  const rivalScore = race ? shoot(levels[race.route]!, race.angle).score : 0
  return (
    <View style={{ flex: 1 }}>
      {backdrop}
      <StatusBar style="light" />
      {p &&
        (page === 'port' ? (
          <Port
            progress={p}
            story={() => (p.story.length === 12 ? show('book') : play(p.story.length))}
            daily={() => void sync({ op: 'progress' }, (v) => play(0, v.day))}
            album={() => show('book')}
            caseOpen={() => show('case')}
          />
        ) : page === 'walk' ? (
          <>
            <Leaderboard />
            <Press
              label="Game ranks"
              onPress={() => show('ranks')}
              style={{
                position: 'absolute',
                top: top + 10,
                right: 78,
                borderRadius: 30,
                padding: 12,
                backgroundColor: green,
              }}
            >
              <Gamepad2 size={22} color={ink} />
            </Press>
          </>
        ) : page === 'ranks' ? (
          <Ranks
            token={token}
            world={world}
            period={period}
            setPeriod={select}
            scope={scope}
            listed={p.listed}
            visibility={() => void sync({ op: 'visibility', listed: !p.listed }, () => feedback())}
            walk={() => show('walk')}
            back={() => {
              if (ranking) go(4)
              else show('port')
            }}
            race={(r) => play(r.route, r.day, r)}
            cleared={p.story.length}
          />
        ) : page === 'play' ? (
          <View
            style={{ flex: 1, paddingTop: top, paddingBottom: bottom, backgroundColor: '#143656' }}
          >
            <Playfield
              key={day + '-' + round + '-' + route}
              l={level}
              day={day}
              round={round}
              lives={run.lives}
              points={run.points}
              chain={run.chain}
              profile={{ ...(replay ? race.p : me), story: p.story }}
              ghost={replay ? race.angle : undefined}
              rival={race?.challenge ? race : undefined}
              back={back}
              win={win}
              miss={miss}
              audio
            />
            {restored && (
              <View pointerEvents="none" style={{ ...fill, ...center }}>
                <Enter>
                  <View style={{ ...row, ...surface }}>
                    <Heart color="#ff667d" fill="#ff667d" />
                    <T>Heart restored!</T>
                  </View>
                </Enter>
              </View>
            )}
          </View>
        ) : page === 'case' || page === 'book' ? (
          <View style={{ flex: 1, paddingTop: top, paddingBottom: bottom, paddingHorizontal: 16 }}>
            <Heading title={heading} back={back} />
            {page === 'case' ? (
              <Case progress={p} />
            ) : (
              <Album
                progress={p}
                play={(i) => play(i)}
                letter={(i) => {
                  date(0)
                  pick(i)
                  against(undefined)
                  read(true)
                  earned(-1)
                  high(false)
                  launch(p.story[i]!)
                  show('receipt')
                }}
              />
            )}
          </View>
        ) : (
          <ScrollView
            contentContainerStyle={{
              flexGrow: 1,
              paddingTop: top + 14,
              paddingBottom: bottom + 14,
              paddingHorizontal: 20,
              justifyContent: 'center',
            }}
          >
            <Enter travel={38}>
              <View
                style={{
                  ...surface,
                  backgroundColor: cream,
                  borderRadius: 32,
                  padding: 21,
                  gap: 12,
                }}
              >
                <T color="#6052a1" size={12} space={2}>
                  {day ? 'DAILY CUP' : chapters[route]![0].toUpperCase()}
                </T>
                <T size={29} space={-1}>
                  {day
                    ? run.wins.length === 7
                      ? 'Cup complete!'
                      : 'Run complete'
                    : journal
                      ? 'From the islands'
                      : race
                        ? result.score > rivalScore
                          ? 'You beat ' + race.p.name + '!'
                          : result.score === rivalScore
                            ? 'Dead heat!'
                            : 'Delivered!'
                        : route === 11
                          ? 'Welcome home!'
                          : 'Delivered!'}
                </T>
                <View style={center}>
                  <Float>
                    <Courier face={me.face} gear={me.gear} wear={me.wear} s={115} />
                  </Float>
                  {!journal && (!day || run.wins.length > 0) && <Burst size={168} />}
                </View>
                {!day && (
                  <T soft size={16}>
                    “{letters[route]}”
                  </T>
                )}
                <View
                  style={{
                    ...center,
                    gap: 3,
                    backgroundColor: '#ffe9aa',
                    padding: 12,
                    borderRadius: 18,
                  }}
                >
                  <View style={{ ...row, gap: 6 }}>
                    {!day && <Star s={30} dim={!result.stamp} />}
                    <T size={29}>{(day ? run.points : result.score).toLocaleString()} pts</T>
                  </View>
                  <T size={14} color="#72512d">
                    {day
                      ? run.wins.length + ' / 7 deliveries · Best ' + p.today.toLocaleString()
                      : race
                        ? race.p.name + ' · ' + rivalScore + ' pts'
                        : result.banks +
                          ' banks · ' +
                          (record ? 'New personal best' : 'Saved to your circle')}
                  </T>
                </View>
                {prize && (
                  <Press
                    label="View reward"
                    style={{ ...row, ...center, gap: 10 }}
                    onPress={() => {
                      against(undefined)
                      show('case')
                    }}
                  >
                    <Badge size={45} id={prize[4]} />
                    <T size={15}>Unlocked · {prize[0]}</T>
                  </Press>
                )}
                {day ? (
                  <>
                    <Tap label="Daily ranks" on={() => scores(1)} bg={butter}>
                      <T>Daily ranks</T>
                    </Tap>
                    <Tap
                      label="Play again"
                      on={() => void sync({ op: 'progress' }, (v) => play(0, v.day))}
                      bg={green}
                    >
                      <RotateCcw size={18} color={ink} />
                      <T>Play again</T>
                    </Tap>
                  </>
                ) : (
                  <>
                    <Tap
                      label="Continue"
                      bg={green}
                      on={() => {
                        if (race) {
                          scores(0)
                        } else if (route === 11 || journal) show('book')
                        else play(route + 1)
                      }}
                    >
                      <T>
                        {race
                          ? 'Back to ranks'
                          : route === 11 || journal
                            ? 'Postcards'
                            : 'Next delivery'}
                      </T>
                      <ArrowRight color={ink} size={20} />
                    </Tap>
                    <Tap label="Retry route" on={() => play(route, 0, race)}>
                      <RotateCcw size={17} color={ink} />
                      <T>{race ? 'Race again' : 'Retry route'}</T>
                    </Tap>
                  </>
                )}
                <Press
                  label="Return home"
                  style={{ ...center, height: 40 }}
                  onPress={() => {
                    against(undefined)
                    if (ranking) go(4)
                    else show('port')
                  }}
                >
                  <T size={15}>Home</T>
                </Press>
              </View>
            </Enter>
          </ScrollView>
        ))}
      {busy && p && (
        <View style={{ ...fill, ...center }}>
          <View style={{ ...row, ...surface }}>
            <ActivityIndicator color={ink} />
            <T size={14}>Syncing…</T>
          </View>
        </View>
      )}
      {!!error && (
        <View style={{ ...fill, ...center, padding: 25, backgroundColor: '#100f39df' }}>
          <View style={{ ...surface, padding: 20 }}>
            <T size={20}>Couldn’t sync</T>
            <T soft>{error}</T>
            <Tap label="Retry sync" on={() => retry.current()} bg={green}>
              <T>Try again</T>
            </Tap>
            <Tap
              label="Leave game"
              on={() => {
                warn('')
                if (p) show(initial)
                else go(0)
              }}
            >
              <T>{p ? 'Back' : 'Open map'}</T>
            </Tap>
          </View>
        </View>
      )}
    </View>
  )
}

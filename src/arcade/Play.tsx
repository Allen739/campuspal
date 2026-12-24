import { useContext, useEffect, useMemo, useRef, useState } from 'react'
import { Animated, Easing, PanResponder, View } from 'react-native'
import Svg, { Path, Circle, G } from 'react-native-svg'
import { Face } from '../Pal'
import { Heart, ArrowLeft, Lightbulb, BookOpen, Play } from 'lucide-react-native'
import { at, trace, shoot, names, chapters, W, H, type Course, type Player } from './game'
import { MarkerMotion, Float, Reduced, native, feedback } from '../Motion'
import {
  Courier,
  Mail,
  Star,
  Tap,
  T,
  Pond,
  Shoal,
  Pin,
  ink,
  butter,
  cream,
  row,
  center,
  fill,
  mint,
} from './Art'

type Props = {
  points: number
  round: number
  lives: number
  miss: (a: number) => void
  l: Course
  day: number
  profile: Player & { story: number[] }
  chain: number
  rival?: { p: Player; angle: number }
  back: () => void
  win: (angle: number) => void
  audio: boolean
  ghost?: number
}
const deg = (x: number, y: number) => Math.round((Math.atan2(x, -y) * 1800) / Math.PI)
function Spray({
  clock,
  d,
  k,
  gold,
}: {
  clock: Animated.Value
  d: number
  k: number
  gold: boolean
}) {
  return (
    <>
      {Array.from({ length: 6 }, (_, j) => {
        const rad = (j * Math.PI) / 3,
          dis = (j % 2 ? 37 : 48) * k
        const interp = (values: number[]) =>
          clock.interpolate({
            inputRange: [d - 30, d - 15, d + 26, d + 90],
            outputRange: values,
            extrapolate: 'clamp',
          })
        return (
          <Animated.View
            key={j}
            style={{
              position: 'absolute',
              width: 6 * k,
              height: 10 * k,
              borderRadius: 5,
              backgroundColor: gold ? '#ffeb55' : j % 2 ? '#fff' : '#adfff4',
              opacity: interp([0, 1, 0.93, 0]),
              transform: [
                { translateX: interp([0, 0.37, 0.8, 1].map((m) => m * dis * Math.cos(rad))) },
                {
                  translateY: interp(
                    [0, 0.37, 0.8, 1].map((m, i) => m * dis * Math.sin(rad) - [0, 4, 6, 0][i]!),
                  ),
                },
                { rotate: j * 60 + 'deg' },
                { scale: interp([0.3, 1, 0.72, 0.1]) },
              ],
            }}
          />
        )
      })}
    </>
  )
}
function Aim({ l, k, angle, tint }: { l: Course; k: number; angle: number; tint: string }) {
  const line = trace(l, angle)
  const end = Math.min(line.at(-1)!.d, l.index < 3 ? 540 : 420)
  const far = at(line, end)
  return (
    <Svg width={W * k} height={H * k} style={fill} viewBox="0 0 340 480">
      {Array.from({ length: Math.floor(end / 13) }, (_, i) => {
        const p = at(line, (i + 1) * 13)
        return (
          <Circle
            key={i}
            cx={p.x}
            cy={p.y}
            r={3.4 - i * 0.032}
            fill={tint}
            opacity={0.97 - i * 0.011}
          />
        )
      })}
      {line
        .filter((p) => p.bank && p.d < end)
        .map((p) => (
          <Circle key={p.d} cx={p.x} cy={p.y} r={8} strokeWidth="3" stroke={tint} fill="none" />
        ))}
      <G x={far.x} y={far.y}>
        <Circle r="6" stroke={tint} strokeWidth="2" fill="none" />
      </G>
    </Svg>
  )
}
export function Playfield({
  points,
  round,
  lives,
  miss,
  l,
  day,
  profile,
  back,
  win,
  audio,
  ghost,
  chain,
  rival,
}: Props) {
  const [slack, margin] = useState(0)
  const [rules, explain] = useState(false)
  const [k, setK] = useState(0),
    [aim, setAim] = useState<number | null>(null),
    [hint, setHint] = useState(false)
  const [last, setLast] = useState<number | null>(null),
    [tries, count] = useState(0),
    [flying, setFlying] = useState<number | null>(null)
  const [picked, setPicked] = useState(0),
    [stamped, setStamped] = useState(false),
    [watching] = useState(ghost !== undefined)
  const reduced = useContext(Reduced)
  const clock = useRef(new Animated.Value(0)).current
  const state = useRef({ busy: false, aim: null as number | null })
  const shot = useMemo(() => shoot(l, flying ?? 0), [l, flying])
  const doLaunch = (a: number) => {
    if (state.current.busy) return
    state.current.busy = true
    setAim(null)
    setLast(null)
    setPicked(0)
    setStamped(false)
    clock.setValue(0)
    setFlying(a)
    if (audio) feedback()
  }
  useEffect(() => {
    if (flying === null) return
    let n = 0,
      shiny = false
    const id = clock.addListener(({ value }) => {
      const num = shot.mail.filter((p) => p.d <= value + 0.1).length
      if (num > n) {
        setPicked(num)
        n = num
        if (audio) feedback()
      }
      if (shot.gold.d <= value + 0.1 && !shiny) {
        setStamped(true)
        shiny = true
      }
    })
    const loop = Animated.timing(clock, {
      toValue: shot.end,
      duration: Math.max(650, shot.end * (watching ? 2.75 : 1.85)),
      easing: Easing.linear,
      useNativeDriver: native,
      isInteraction: false,
    })
    let timer: ReturnType<typeof setTimeout>
    loop.start(({ finished }) => {
      if (!finished) return
      setPicked(shot.mail.filter((p) => isFinite(p.d)).length)
      timer = setTimeout(() => {
        if (shot.won && !watching) {
          if (audio) feedback(true)
          win(flying)
          return
        }
        setFlying(null)
        state.current.busy = false
        setLast(flying)
        setStamped(false)
        if (watching) {
          setPicked(0)
        } else {
          count((v) => v + 1)
          miss(flying)
        }
      }, 370)
    })
    return () => {
      clearTimeout(timer)
      clock.removeListener(id)
      loop.stop()
    }
  }, [flying])
  const drag = (x: number, y: number) => {
    if (state.current.busy || watching) return
    let a = Math.hypot(x, y) < 10 ? null : deg(x, y)
    if (!day && a !== null && Math.abs(a - l.angle) < (hint ? 24 : 6)) a = l.angle
    // Tight multi-bank routes can be narrower than a single pixel on a phone.
    // Keep every successful raw shot. For a near miss, find the closest viable line.
    if (day && a !== null && Math.abs(a - l.angle) <= 10) {
      const delta = Math.sign(l.angle - a)
      while (a !== l.angle && !shoot(l, a).won) a += delta
    }
    state.current.aim = a
    setAim(a)
  }
  const pan = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => !state.current.busy && !watching,
        onPanResponderGrant: () => {
          state.current.aim = null
          setPicked(0)
          setLast(null)
        },
        onPanResponderMove: (_, g) => drag(g.dx, g.dy),
        onPanResponderRelease: (_, g) => {
          if (state.current.busy) return
          if (Math.hypot(g.dx, g.dy) > 10) drag(g.dx, g.dy)
          if (state.current.aim !== null) doLaunch(state.current.aim)
        },
        onPanResponderTerminate: () => {
          state.current.aim = null
          setAim(null)
        },
        onPanResponderTerminationRequest: () => false,
      }),
    [hint, watching, l],
  )
  const idle = flying === null,
    active = !idle || aim !== null
  const input = shot.line.map((p) => p.d)
  const drift = (axis: 'x' | 'y', delay = 0) =>
    clock.interpolate({
      inputRange: input.map((d) => d + delay),
      outputRange: shot.line.map((p) => (p[axis] - l.start[axis]) * k),
      extrapolate: 'clamp',
    })
  const angle = aim === null ? 0 : Math.sin((aim * Math.PI) / 1800) * 14
  const preview = aim === null ? null : shoot(l, aim)
  const onTarget = !day && preview?.won
  const rivalShot = rival ? shoot(l, rival.angle) : null
  const travel = shot.line.slice(0, -1)
  const tilt = travel.map((p, i) =>
    Math.max(-24, Math.min(24, ((shot.line[i + 1]!.x - p.x) / (shot.line[i + 1]!.d - p.d)) * 24)),
  )
  const turns = travel.flatMap((p, i) =>
    i ? [p.d - Math.min(14, (p.d - travel[i - 1]!.d) / 2), p.d] : [0],
  )
  const roll = travel.flatMap((_, i) =>
    i ? [tilt[i - 1]! + 'deg', tilt[i]! + 'deg'] : [tilt[0]! + 'deg'],
  )
  const move = [{ translateX: drift('x') }, { translateY: drift('y') }]
  const status = watching
    ? 'Replay · ' + profile.name
    : !idle
      ? picked + ' / 3 letters'
      : aim !== null
        ? onTarget
          ? 'Release for delivery!'
          : 'Release to launch'
        : tries && last !== null
          ? picked + ' / 3   ·   Swipe to retry'
          : l.index === 0
            ? 'Swipe up for all 3'
            : l.index <= 3
              ? 'Bank off the edges'
              : 'Bounce off the lilies'
  const gear = profile.gear
  return (
    <View style={{ flex: 1, paddingHorizontal: 14, paddingTop: 7, paddingBottom: 8, gap: 9 }}>
      <View style={{ ...row, justifyContent: 'space-between' }}>
        <Tap label="Back" on={back} style={{ paddingHorizontal: 11 }}>
          <ArrowLeft color={ink} strokeWidth={3} />
        </Tap>
        <View style={{ flex: 1 }}>
          <T color={butter} size={12} space={1.8}>
            {day
              ? 'DAILY CUP  ·  ' + (round + 1) + ' / 7'
              : names[l.island]!.toUpperCase() + '   /   ' + String(l.index + 1).padStart(2, '0')}
          </T>
          <T size={21} color={cream}>
            {chapters[l.index]![0]}
          </T>
        </View>
        <View style={{ ...center, width: 48 }}>
          <Star s={28} dim={active && !stamped} />
          <T color={cream} size={11}>
            +300
          </T>
        </View>
      </View>
      <View
        style={{ flex: 1, ...center }}
        onLayout={(e) => {
          let { width, height } = e.nativeEvent.layout
          margin(height - 6 - ((width - 6) * H) / W)
          setK(Math.max(0, Math.min((width - 6) / W, (height - 6) / H)))
        }}
      >
        {slack > 118 && (
          <View
            style={{
              position: 'absolute',
              top: slack / 4 - 30,
              height: 60,
              width: '100%',
              ...center,
            }}
            pointerEvents="none"
          >
            <View
              style={{
                position: 'absolute',
                top: 0,
                ...row,
                gap: 10,
                paddingHorizontal: 12,
                backgroundColor: '#0a2d4a75',
                paddingVertical: 6,
                borderRadius: 19,
              }}
            >
              <Face p={{ face: [1, 2, 7, 1][l.island]! }} size={43} />
              <View style={{ flex: 1 }}>
                <T soft align="left" size={13} color={cream}>
                  {day
                    ? 'Collect three stars in a row to recover a heart. Clear seven routes to win.'
                    : chapters[l.index]![1]}
                </T>
              </View>
            </View>
          </View>
        )}
        {slack > 74 && (
          <View
            pointerEvents="none"
            style={{
              position: 'absolute',
              bottom: slack > 118 ? slack / 4 - 18 : slack / 4 - 11,
              ...row,
              justifyContent: 'space-between',
              width: '100%',
              paddingHorizontal: 10,
            }}
          >
            <View style={{ ...row, gap: 3 }}>
              {[0, 1, 2].map((i) => (
                <View
                  key={i}
                  style={{
                    ...center,
                    width: 34,
                    height: 34,
                    borderRadius: 22,
                    backgroundColor: i < picked ? mint : '#10284f',
                    borderWidth: 1.5,
                    borderColor: i < picked ? mint : '#90c0de',
                  }}
                >
                  <View style={{ opacity: i < picked ? 1 : 0.45 }}>
                    <Mail s={25} />
                  </View>
                </View>
              ))}
            </View>
            <T size={14} color={cream}>
              {day
                ? 'Cup   ' + points.toLocaleString() + ' pts'
                : 'Best   ' +
                  (profile.story[l.index] === undefined
                    ? '—'
                    : shoot(l, profile.story[l.index]!).score.toLocaleString() + ' pts')}
            </T>
          </View>
        )}
        {k > 0 && (
          <View
            style={{
              marginTop: slack > 74 && slack <= 118 ? -42 : 0,
              borderRadius: 28 * k,
              borderWidth: 3,
              borderColor: '#fff2bd',
              backgroundColor: ink,
              overflow: 'hidden',
            }}
          >
            <View
              style={{
                height: H * k,
                width: W * k,
                ...(native ? {} : { touchAction: 'none' as const }),
              }}
              {...pan.panHandlers}
            >
              <View pointerEvents="none" style={fill}>
                <Pond l={l} k={k} />
                <Shoal k={k} night={l.island === 3} />
                {idle && hint && <Aim l={l} k={k} angle={l.angle} tint="#ffe865" />}
                {idle && aim === null && last !== null && !hint && !day && (
                  <View style={{ opacity: 0.32 }}>
                    <Aim l={l} k={k} angle={last} tint="white" />
                  </View>
                )}
                {idle && aim !== null && (
                  <Aim l={l} k={k} angle={aim} tint={onTarget ? mint : 'white'} />
                )}
                <MarkerMotion>
                  {[...l.mail, l.gold].map((p, i) => {
                    const d = (i === 3 ? shot.gold : shot.mail[i]!).d
                    const pickedUp = !idle && isFinite(d) && d <= shot.end
                    const scale = pickedUp
                      ? clock.interpolate({
                          inputRange: [d - 30, d - 12, d],
                          outputRange: [1, 1.36, 0],
                          extrapolate: 'clamp',
                        })
                      : 1
                    const glow =
                      !day && preview && isFinite(i === 3 ? preview.gold.d : preview.mail[i]!.d)
                    return (
                      <Pin key={i} p={p} s={54} k={k}>
                        <Animated.View style={{ ...center, transform: [{ scale }] }}>
                          <View
                            style={{
                              position: 'absolute',
                              width: 49 * k,
                              height: 49 * k,
                              borderRadius: 50,
                              borderWidth: glow ? 2 : 1.4,
                              borderColor: glow ? mint : '#ffffff70',
                              backgroundColor: glow ? '#b4ff7c77' : '#ffffff18',
                            }}
                          />
                          <Float seed={i} lift={3 * k}>
                            {i === 3 ? <Star s={37 * k} /> : <Mail s={46 * k} />}
                          </Float>
                        </Animated.View>
                        {pickedUp && !reduced && <Spray clock={clock} d={d} k={k} gold={i === 3} />}
                        {pickedUp && !reduced && (
                          <Animated.View
                            style={{
                              position: 'absolute',
                              width: 40 * k,
                              height: 40 * k,
                              borderRadius: 99,
                              borderWidth: 3,
                              borderColor: butter,
                              opacity: clock.interpolate({
                                inputRange: [d - 22, d - 11, d + 90],
                                outputRange: [0, 1, 0],
                                extrapolate: 'clamp',
                              }),
                              transform: [
                                {
                                  scale: clock.interpolate({
                                    inputRange: [d - 22, d + 90],
                                    outputRange: [0.4, 2.6],
                                    extrapolate: 'clamp',
                                  }),
                                },
                              ],
                            }}
                          />
                        )}
                      </Pin>
                    )
                  })}
                </MarkerMotion>
                {!idle &&
                  !reduced &&
                  Array.from({ length: 7 }, (_, i) => (
                    <Pin key={i} p={l.start} k={k} s={16}>
                      <Animated.View
                        style={{
                          width: (17 - i * 2) * k,
                          height: (17 - i * 2) * k,
                          borderRadius: 20,
                          backgroundColor: '#fffce3',
                          opacity: 0.8 - i * 0.09,
                          transform: [
                            { translateX: drift('x', (i + 2) * 9) },
                            { translateY: drift('y', (i + 2) * 9) },
                          ],
                        }}
                      />
                    </Pin>
                  ))}
                {!idle &&
                  !reduced &&
                  shot.line
                    .filter((b) => b.bank && b.d < shot.end)
                    .map((b) => (
                      <Pin key={b.d} p={b} k={k} s={40}>
                        <Animated.View
                          style={{
                            width: 36 * k,
                            height: 36 * k,
                            borderRadius: 40,
                            borderWidth: 4,
                            borderColor: '#fffadc',
                            opacity: clock.interpolate({
                              inputRange: [b.d - 5, b.d, b.d + 84],
                              outputRange: [0, 0.9, 0],
                              extrapolate: 'clamp',
                            }),
                            transform: [
                              {
                                scale: clock.interpolate({
                                  inputRange: [b.d - 5, b.d + 84],
                                  outputRange: [0.25, 2.2],
                                  extrapolate: 'clamp',
                                }),
                              },
                            ],
                          }}
                        />
                      </Pin>
                    ))}
                {rival && rivalShot && !idle && (
                  <Pin p={l.start} k={k} s={52}>
                    <Animated.View
                      style={{
                        opacity: 0.52,
                        transform: (['x', 'y'] as const).map((axis) => {
                          const value = clock.interpolate({
                            inputRange: rivalShot.line.map((p) => p.d),
                            outputRange: rivalShot.line.map((p) => (p[axis] - l.start[axis]) * k),
                            extrapolate: 'clamp',
                          })
                          return axis === 'x' ? { translateX: value } : { translateY: value }
                        }),
                      }}
                    >
                      <Courier face={rival.p.face} gear={rival.p.gear} s={50 * k} />
                    </Animated.View>
                  </Pin>
                )}
                <Pin p={l.start} k={k} s={61}>
                  <Animated.View
                    style={{
                      transform: [
                        ...(!idle ? move : []),
                        {
                          rotate:
                            !reduced && !idle && turns.length > 1
                              ? clock.interpolate({
                                  inputRange: turns,
                                  outputRange: roll,
                                  extrapolate: 'clamp',
                                })
                              : angle + 'deg',
                        },
                        { scale: aim !== null ? 0.91 : 1 },
                      ],
                    }}
                  >
                    <Courier face={profile.face} s={60 * k} gear={gear} wear={profile.wear} />
                  </Animated.View>
                </Pin>
                {idle && !tries && aim === null && l.index === 0 && !watching && (
                  <Svg width={W * k} height={H * k} viewBox="0 0 340 480" style={fill}>
                    <Path
                      d="M157 374L170 363L183 374M157 384L170 373L183 384"
                      stroke={cream}
                      fill="none"
                      strokeWidth={5}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </Svg>
                )}
              </View>
            </View>
          </View>
        )}
      </View>
      <View style={{ ...row, gap: 9, justifyContent: 'center' }}>
        {watching ? (
          <Tap label="Play replay" on={() => doLaunch(ghost!)} bg={butter} disabled={!idle}>
            <Play color={ink} fill={ink} />
            <T>Watch shot</T>
          </Tap>
        ) : (
          <>
            {day ? (
              <View style={{ ...center, width: 57 }}>
                <View style={row}>
                  {[0, 1, 2].map((i) => (
                    <Heart
                      key={i}
                      size={18}
                      fill={i < lives ? '#ff7568' : '#536584'}
                      color={i < lives ? '#fff0c6' : '#536584'}
                      strokeWidth={1.5}
                    />
                  ))}
                </View>
                <T size={11} color={cream}>
                  {lives} left
                </T>
              </View>
            ) : (
              <Tap
                label="Aim hint"
                on={() => setHint(!hint)}
                bg={hint ? butter : cream}
                style={{ paddingHorizontal: 11 }}
                disabled={!idle}
              >
                <Lightbulb size={23} color={ink} />
              </Tap>
            )}
            <View style={{ flex: 1 }}>
              <T color={onTarget ? mint : cream} size={15} lines={1}>
                {rival && idle && aim === null
                  ? 'Beat ' + rival.p.name + ' · ' + rivalShot?.score
                  : status}
              </T>
              <T color="#c3dfec" size={12} soft>
                {day
                  ? chain === 2 && lives < 3
                    ? 'Next star restores a heart'
                    : 'Star streak  ' + chain + ' / 3'
                  : hint
                    ? 'Trace the gold line'
                    : tries > 0
                      ? 'Try ' + (tries + 1) + '  ·  Drag anywhere to aim'
                      : 'Drag anywhere to aim'}
              </T>
            </View>
            <Tap
              label="How to play"
              on={() => explain(true)}
              disabled={!idle}
              style={{ paddingHorizontal: 11 }}
            >
              <BookOpen color={ink} size={23} />
            </Tap>
          </>
        )}
      </View>
      {rules && (
        <View style={{ ...fill, ...center, padding: 20, backgroundColor: '#112849c9' }}>
          <View
            style={{
              padding: 22,
              borderRadius: 30,
              backgroundColor: cream,
              gap: 13,
              alignItems: 'center',
            }}
          >
            <Mail s={60} />
            <T size={24}>One perfect skip</T>
            <T soft>
              Drag anywhere in the direction you want to go. Line up all three envelopes, then lift
              your finger. Slide back to your starting point to cancel.
            </T>
            <T soft>
              Bank off walls and lilies. Get 600 points for delivery, up to 300 for accuracy and 300
              for the star.{' '}
              {day ? 'Three stars in a row restore a heart.' : 'Only your best shot counts.'}
            </T>
            <Tap label="Got it" on={() => explain(false)} bg={butter}>
              <T>Got it</T>
            </Tap>
          </View>
        </View>
      )}
    </View>
  )
}

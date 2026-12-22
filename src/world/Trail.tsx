import { Mail } from './Mail'
import { useContext, useEffect, useRef, useState } from 'react'
import { Animated, Easing, PanResponder, View, Modal, ScrollView, Pressable } from 'react-native'
import Svg, { Circle, Path, Ellipse } from 'react-native-svg'
import {
  ChevronDown,
  Map as Fold,
  LocateFixed,
  Check,
  Compass,
  ArrowUp,
  ArrowRight,
  ArrowLeft,
  ArrowDown,
} from 'lucide-react-native'
import { useApp, useSize, row, center, T, Tap, Face, ink, green, muted } from '../ui'
import { feedback, native, Reduced } from '../Motion'
import { neighbours, stampCount, trailhead, stopCount } from '../journey'
import { Block, Current, Weather, useWeather } from './Scenery'
import { guide, point, width, height, route } from './guide'
import { Emblem, worldIcons } from '../Emblem'
const pill = {
  ...center,
  backgroundColor: '#fff',
  borderRadius: 26,
  minWidth: 45,
  minHeight: 45,
  boxShadow: '0 4px 12px #142b401a',
}
const ranks = ['Trail scout', 'Sunbird keeper', 'World guide']
const goals = [3, 7, 15]
function Hiker({ moving, count }: { moving: boolean; count: number }) {
  const { me } = useApp()
  const step = useRef(new Animated.Value(0)).current
  const reduced = useContext(Reduced)
  useEffect(() => {
    if (reduced || !moving) return
    const loop = Animated.loop(
      Animated.timing(step, {
        toValue: 1,
        duration: 370,
        easing: Easing.linear,
        useNativeDriver: native,
      }),
    )
    loop.start()
    return () => {
      loop.stop()
      step.setValue(0)
    }
  }, [step, reduced, moving])
  const lift = step.interpolate({
    inputRange: [0, 0.25, 0.5, 0.75, 1],
    outputRange: [0, -6, 0, -6, 0],
  })
  return (
    <View
      pointerEvents="none"
      style={{ position: 'absolute', left: -34, top: -81, width: 68, height: 85, ...center }}
    >
      <View
        style={{
          position: 'absolute',
          bottom: 0,
          width: 55,
          height: 13,
          backgroundColor: '#17222f42',
          borderRadius: 30,
        }}
      />
      {[1, -1].map((n) => (
        <Animated.View
          key={n}
          style={{
            position: 'absolute',
            bottom: 5,
            left: 26 + 9 * n,
            width: 15,
            height: 12,
            borderRadius: 7,
            backgroundColor: '#2f2b43',
            transform: [
              {
                translateY: step.interpolate({
                  inputRange: [0, 0.25, 0.5, 0.75, 1],
                  outputRange: n === 1 ? [0, -11, 0, 0, 0] : [0, 0, 0, -11, 0],
                }),
              },
            ],
          }}
        />
      ))}
      <Animated.View
        style={{ position: 'absolute', bottom: 11, transform: [{ translateY: lift }], ...center }}
      >
        <View
          style={{
            position: 'absolute',
            bottom: 0,
            backgroundColor: '#fe9946',
            width: 39,
            height: 31,
            borderWidth: 3,
            borderColor: ink,
            borderRadius: 13,
          }}
        />
        {count >= 3 && (
          <View
            style={{
              position: 'absolute',
              bottom: 11,
              width: 47,
              height: 12,
              borderRadius: 9,
              backgroundColor: '#e6373b',
              transform: [{ rotate: '-9deg' }],
            }}
          />
        )}
        <View style={{ marginBottom: 13 }}>
          <Face p={me} size={72} />
        </View>
        {count >= 7 && (
          <View style={{ position: 'absolute', left: 64, bottom: 21 }}>
            <Svg width={42} height={35}>
              <Path d="M12 8L1 2L9 19Z" fill="#eb8b4b" />
              <Ellipse
                cx={21}
                cy={17}
                rx={13}
                ry={12}
                fill="#ffde51"
                stroke={ink}
                strokeWidth={2}
              />
              <Circle cx={26} cy={13} r={2} />
              <Path d="M31 14L41 18L31 21Z" fill="#ed6844" />
            </Svg>
          </View>
        )}
        {count === 15 && (
          <View style={{ position: 'absolute', top: -14 }}>
            <Svg width={37} height={27}>
              <Path
                d="M2 4L12 10L19 1L26 10L35 4L32 23H5Z"
                stroke={ink}
                strokeWidth={2}
                fill="#ffca42"
              />
            </Svg>
          </View>
        )}
      </Animated.View>
    </View>
  )
}

export function Trail({ notice }: { notice: string }) {
  const { s, send, open, go } = useApp(),
    { top, bottom, w, height: screen } = useSize()
  const j = s.journey,
    island = j.island,
    t = guide(island),
    initial = trailhead(j.trail)
  const [mail, letters] = useState(false)
  const [night, theme] = useState(() => new Date().getHours() >= 19 || new Date().getHours() < 6)
  const [spot, arrive] = useState(initial.spot),
    [moving, travel] = useState(false),
    [journal, show] = useState(false)
  const [wide, zoom] = useState(false)
  const [reward, celebrate] = useState('')
  const [panned, panFlag] = useState(false)
  const reduced = useContext(Reduced)
  const pos = point(spot)
  const hero = useRef(new Animated.ValueXY(point(initial.spot))).current
  const pan = useRef(new Animated.ValueXY()).current
  const offset = useRef({ x: 0, y: 0 })
  const lock = useRef(false),
    live = useRef(true)
  const clock = useWeather()
  const stamps = initial.stamps,
    count = stampCount(stamps)
  const scale = wide ? 0.66 : 1
  const mid = Math.round(screen * 0.48)
  const action = t.stops[spot]![2]
  const title = t.stops[spot]![0]
  const currentReward = goals.filter((n) => count >= n).length
  useEffect(() => {
    live.current = true
    return () => {
      live.current = false
      hero.stopAnimation()
    }
  }, [hero])
  useEffect(() => {
    if (!moving && initial.spot !== spot) {
      arrive(initial.spot)
      hero.setValue(point(initial.spot))
      reset()
    }
  }, [initial.spot, moving, spot])
  function reset() {
    offset.current = { x: 0, y: 0 }
    panFlag(false)
    if (reduced) pan.setValue(offset.current)
    else
      Animated.timing(pan, {
        toValue: offset.current,
        duration: 220,
        useNativeDriver: native,
      }).start()
  }
  function shift(dx: number, dy: number) {
    const clamp = (n: number, max: number) => Math.max(-max, Math.min(max, n))
    return {
      x: pos.x + clamp(offset.current.x + dx / scale - pos.x, width),
      y: pos.y + clamp(offset.current.y + dy / scale - pos.y, height * 2),
    }
  }
  const drag = PanResponder.create({
    onMoveShouldSetPanResponder: (_, g) => !moving && Math.abs(g.dx) + Math.abs(g.dy) > 7,
    onPanResponderMove: (_, g) => pan.setValue(shift(g.dx, g.dy)),
    onPanResponderRelease: (_, g) => {
      offset.current = shift(g.dx, g.dy)
      pan.setValue(offset.current)
      panFlag(true)
    },
    onPanResponderTerminate: reset,
  })
  async function move(to: number) {
    if (lock.current) return
    show(false)
    reset()
    if (to === spot && !mail) {
      useStop()
      return
    }
    lock.current = true
    travel(true)
    celebrate('')
    const path = route(spot, to)
    if (!path.length) path.push(to)
    try {
      const animation = new Promise<void>((resolve) => {
        if (reduced) {
          hero.setValue(point(to))
          resolve()
          return
        }
        Animated.sequence(
          path.map((next) =>
            Animated.timing(hero, {
              toValue: point(next),
              duration: path.length > 2 ? 570 : 840,
              easing: Easing.inOut(Easing.quad),
              useNativeDriver: native,
            }),
          ),
        ).start(() => resolve())
      })
      const [result] = await Promise.all([
        send('discover', { island, spot: to, from: spot, path }),
        animation,
      ])
      if (!live.current) return
      if (!result?.journey.trail) {
        hero.setValue(point(spot))
        celebrate('Couldn’t save the trip. Refreshing your trail…')
        void send('state')
        return
      }
      arrive(to)
      const earned = stampCount(result.journey.trail.stamps)
      const award = goals.reduce((best, goal, i) => (earned >= goal && count < goal ? i : best), -1)
      if (result.journey.delivery?.pieces === 7 && j.delivery?.pieces !== 7)
        celebrate('All three letters found! Your postcard is ready to send.')
      else if (award >= 0)
        celebrate(
          ranks[award] +
            ' · ' +
            ['Red scarf earned', 'Your sunbird joins you', 'Guide crown earned'][award],
        )
      feedback(award >= 0)
    } finally {
      lock.current = false
      if (live.current) travel(false)
    }
  }
  const location = Animated.subtract
  function close() {
    open(null)
  }
  function useStop() {
    if (action === 'light') theme(!night)
    else if (action === 'chats' || action === 'shop') go(action === 'chats' ? 2 : 3)
    else open({ page: action })
  }
  const markers = t.stops.map(([name], i) => {
    const here = i === spot,
      visited = !!(stamps & (1 << i)),
      { x, y } = point(i)
    return (
      <View key={i} style={{ position: 'absolute', left: x + 380, top: y + 850, width, height }}>
        <View pointerEvents="none">
          <Block id={i} island={island} night={night} />
        </View>
        <Pressable
          accessible={false}
          disabled={moving}
          onPress={() => (i === spot ? reset() : move(i))}
          style={{ position: 'absolute', inset: 0 }}
        />
        <Tap
          label={'Visit stop ' + name}
          disabled={moving}
          onPress={() => move(i)}
          style={{
            position: 'absolute',
            left: 40,
            top: 194,
            ...row,
            gap: 4,
            borderRadius: 22,
            minHeight: 38,
            paddingHorizontal: 12,
            backgroundColor: here ? ink : visited ? green : '#fff',
            boxShadow: '0 3px 6px #1323411f',
          }}
        >
          {visited && <Check color={here ? 'white' : ink} size={14} />}
          <T size={14} bold={3} color={here ? 'white' : ink}>
            {name}
          </T>
        </Tap>
      </View>
    )
  })
  return (
    <Modal
      visible
      transparent={false}
      onRequestClose={() => (mail ? letters(false) : journal ? show(false) : close())}
      statusBarTranslucent
    >
      <View style={{ flex: 1, backgroundColor: night ? '#253555' : t.lawn, alignItems: 'center' }}>
        <View style={{ width: w, flex: 1, overflow: 'hidden' }}>
          <View
            {...drag.panHandlers}
            style={{ position: 'absolute', inset: 0, overflow: 'hidden' }}
          >
            <View
              style={{
                position: 'absolute',
                left: w / 2 - 600,
                top: mid - 1100,
                width: 1200,
                height: 2200,
                transform: [{ scale }],
              }}
            >
              <Animated.View
                style={{
                  position: 'absolute',
                  width: 1200,
                  height: 2200,
                  transform: [
                    { translateX: location(pan.x, hero.x) },
                    { translateY: location(pan.y, hero.y) },
                  ],
                }}
              >
                {markers}
                <View pointerEvents="none" style={{ position: 'absolute', left: 600, top: 1100 }}>
                  <Current island={island} clock={clock} />
                </View>
              </Animated.View>
              <Animated.View
                pointerEvents="none"
                style={{
                  position: 'absolute',
                  left: 600,
                  top: 1100,
                  transform: pan.getTranslateTransform(),
                }}
              >
                <Hiker moving={moving} count={count} />
              </Animated.View>
            </View>
          </View>
          <Weather island={island} clock={clock} night={night} />
          {j.delivery && (
            <Tap
              label="Lost letters"
              disabled={moving}
              onPress={() => letters(true)}
              style={{
                ...pill,
                ...row,
                gap: 8,
                paddingHorizontal: 14,
                position: 'absolute',
                top: top + 62,
                left: 14,
                backgroundColor: '#fff6d2',
              }}
            >
              <Emblem name="send" size={23} />
              <T size={14} bold={3}>
                {j.delivery.pieces === 7
                  ? 'Send postcard'
                  : 'Letters · ' + stampCount(j.delivery.pieces) + '/3'}
              </T>
            </Tap>
          )}
          <View style={{ position: 'absolute', top: top + 6, left: 14, right: 14, ...row, gap: 8 }}>
            <Tap label="Back to social map" style={pill} onPress={close}>
              <ChevronDown size={25} color={ink} />
            </Tap>
            <Tap
              label="Trail passport"
              style={{ ...pill, ...row, gap: 8, flex: 1, paddingHorizontal: 10 }}
              disabled={moving}
              onPress={() => show(true)}
            >
              <Emblem name={worldIcons[t.biome]!} size={27} />
              <View style={{ flexShrink: 1 }}>
                <T bold={3} size={15} lines={1}>
                  {t.name}
                </T>
                <T bold={1} size={12}>
                  Passport · {count}/{stopCount}
                </T>
              </View>
            </Tap>
            <Tap label="Trail lighting" style={pill} onPress={() => theme(!night)}>
              <Emblem name={night ? 'sun' : 'moon'} />
            </Tap>
          </View>
          <View style={{ position: 'absolute', right: 14, top: top + 62, gap: 8 }}>
            <Tap label="Show more paths" style={pill} onPress={() => zoom(!wide)}>
              <Fold size={21} color={ink} />
            </Tap>
            {panned && (
              <Tap label="Find my pal" style={pill} onPress={reset}>
                <LocateFixed size={23} color={ink} />
              </Tap>
            )}
          </View>
          <View
            style={{
              position: 'absolute',
              left: 12,
              right: 12,
              bottom: bottom + 4,
              borderRadius: 30,
              padding: 15,
              backgroundColor: 'white',
              gap: 8,
              boxShadow: '0 8px 28px #0d213338',
            }}
          >
            <View style={{ ...row, gap: 9 }}>
              <Compass size={23} color={ink} />
              <T bold={3} size={21} style={{ flex: 1 }} lines={1}>
                {moving ? 'On the way…' : title}
              </T>
              <Tap
                label="Open route map"
                disabled={moving}
                onPress={() => show(true)}
                style={{ padding: 7 }}
              >
                <T size={14} bold={2}>
                  All stops
                </T>
              </Tap>
            </View>
            <T size={14} color={muted} lines={3}>
              {notice ||
                reward ||
                (!count
                  ? 'Tap a direction to move your pal. Visit 3 stops to earn a scarf. No GPS needed.'
                  : t.stops[spot]![1])}
            </T>
            <View style={{ ...row, gap: 6 }}>
              {[-1, -3, 3, 1].map((delta, k) => {
                const Icon = [ArrowLeft, ArrowUp, ArrowDown, ArrowRight][k]!
                const other = spot + delta
                const ok = neighbours(spot).includes(other)
                return (
                  <Tap
                    key={delta}
                    disabled={!ok || moving}
                    label={ok ? 'Go to ' + t.stops[other]![0] : 'End of path ' + k}
                    onPress={() => move(other)}
                    style={{
                      ...center,
                      width: w < 360 ? 37 : 44,
                      height: 45,
                      borderRadius: 16,
                      backgroundColor: ok && !(stamps & (1 << other)) ? green : '#eef0ef',
                    }}
                  >
                    <Icon size={20} color={ink} />
                  </Tap>
                )
              })}
              <Tap
                disabled={moving}
                style={{ ...center, flex: 1, backgroundColor: ink, height: 45, borderRadius: 20 }}
                onPress={useStop}
              >
                <T color="white" bold={2} size={13} lines={1}>
                  {
                    {
                      chats: 'Chats',
                      atlas: 'Worlds',
                      walk: 'GPS walk',
                      focus: 'Focus',
                      shop: 'Shop',
                      light: night ? 'Day' : 'Night',
                      profile: 'Invite',
                      stats: 'History',
                      status: 'I’m free',
                    }[action]
                  }
                </T>
              </Tap>
            </View>
          </View>
          {mail && <Mail close={() => letters(false)} move={move} />}
          {journal && (
            <View
              style={{
                position: 'absolute',
                inset: 0,
                backgroundColor: '#16203299',
                justifyContent: 'flex-end',
              }}
            >
              <Pressable
                accessibilityLabel="Dismiss passport"
                onPress={() => show(false)}
                style={{ position: 'absolute', inset: 0 }}
              />
              <View
                style={{
                  maxHeight: screen - top - 20,
                  backgroundColor: '#fff',
                  padding: 18,
                  paddingBottom: bottom + 12,
                  borderTopLeftRadius: 32,
                  borderTopRightRadius: 32,
                  gap: 9,
                }}
              >
                <View style={{ ...row, justifyContent: 'space-between' }}>
                  <T size={25} bold={3}>
                    Trail passport
                  </T>
                  <Tap label="Close passport" style={pill} onPress={() => show(false)}>
                    <ChevronDown color={ink} />
                  </Tap>
                </View>
                <T size={15}>
                  {count} of 15 stamps · {currentReward ? ranks[currentReward - 1] : 'First trip'}
                </T>
                <T size={14} color={muted}>
                  Choose a stop to travel there. Earn a scarf at 3, a sunbird at 7 and a crown at 15
                  in this world.
                </T>
                <ScrollView
                  contentContainerStyle={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}
                >
                  {t.stops.map(([name], i) => (
                    <Tap
                      key={i}
                      disabled={moving}
                      label={'Travel to ' + name}
                      style={{
                        width: '31.5%',
                        height: 84,
                        ...center,
                        gap: 6,
                        borderRadius: 20,
                        backgroundColor: i === spot ? ink : stamps & (1 << i) ? green : '#f0f2f0',
                      }}
                      onPress={() => move(i)}
                    >
                      <Emblem
                        name={
                          (
                            [
                              'send',
                              'study',
                              'walk',
                              'moon',
                              'coffee',
                              'shop',
                              'gift',
                              worldIcons[t.biome]!,
                              'koi',
                              'lunch',
                              'bay',
                              'chats',
                              'map',
                              'walk',
                              'sun',
                            ] as const
                          )[i]!
                        }
                        size={25}
                      />
                      <T
                        size={12}
                        bold={2}
                        style={{ textAlign: 'center' }}
                        color={spot === i ? 'white' : ink}
                      >
                        {name}
                      </T>
                    </Tap>
                  ))}
                </ScrollView>
              </View>
            </View>
          )}
        </View>
      </View>
    </Modal>
  )
}

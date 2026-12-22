import { Green } from './world/Green'
import { Emblem } from './Emblem'
import { useEffect, useState, useRef, useContext } from 'react'
import { View, Animated, PanResponder, Platform } from 'react-native'
import {
  LocateFixed,
  Compass,
  Paintbrush,
  ZoomIn,
  ZoomOut,
  ArrowUpRight,
} from 'lucide-react-native'
import {
  center,
  green,
  ink,
  muted,
  row,
  T,
  Tap,
  Face,
  Pop,
  Sheet,
  card,
  useSize,
  useApp,
} from './ui'
import { StatusBar } from 'expo-status-bar'
import { LinearGradient } from 'expo-linear-gradient'
import { MarkerMotion, Float, Reduced, feedback, Beacon, useSpring } from './Motion'
import { icons } from './Plans'
import { Island } from './Island'
import { AtlasButton, Countdown } from './Atlas'
import { voyage } from './journey'
import { places, distance } from './model'
const tool = {
  ...center,
  width: 46,
  height: 46,
  borderRadius: 25,
  backgroundColor: 'white',
  boxShadow: '0 3px 10px #1f254512',
}
const pins = [
  [0.53, 0.265],
  [0.23, 0.565],
  [0.74, 0.43],
  [0.135, 0.695],
  [0.75, 0.7],
  [0.27, 0.375],
  [0.46, 0.79],
  [0.45, 0.566],
] as const
export function Campus({ meters = 0 }: { meters?: number }) {
  const { me, s, open, notify } = useApp(),
    { w, height, top, bottom, k } = useSize()
  const j = s.journey
  const arrival = useRef(new Animated.Value(1)).current
  const prior = useRef(j.island)
  useEffect(() => {
    if (prior.current === j.island) return
    prior.current = j.island
    reset(1)
    if (reduce) return
    arrival.setValue(1.24)
    const animation = Animated.spring(arrival, {
      toValue: 1,
      damping: 18,
      stiffness: 125,
      useNativeDriver: Platform.OS !== 'web',
    })
    animation.start()
    return () => animation.stop()
  }, [j.island])
  const v = voyage(j.total)
  const stage = j.island < v.level ? 3 : Math.floor(v.fraction * 3)
  const hour = new Date().getHours()
  const [manual, theme] = useState<boolean>(),
    [zoom, scale] = useState(1)
  const night = manual ?? (hour >= 19 || hour < 6)
  const reduce = useContext(Reduced)
  const [offset, setOffset] = useState({ x: 0, y: 0 }),
    pan = useRef(new Animated.ValueXY()).current
  const tint = useSpring(night ? 1 : 0)
  const camera = useSpring(zoom)
  const maxX = w * (0.79 * zoom - 0.5),
    maxY = height * (0.604 * zoom - 0.5)
  function reset(z: number) {
    scale(z)
    setOffset({ x: 0, y: 0 })
    if (reduce) pan.setValue({ x: 0, y: 0 })
    else
      Animated.spring(pan, {
        toValue: { x: 0, y: 0 },
        useNativeDriver: Platform.OS !== 'web',
      }).start()
  }
  const move = (dx: number, dy: number) => ({
    x: Math.max(-maxX, Math.min(maxX, offset.x + dx)),
    y: Math.max(-maxY, Math.min(maxY, offset.y + dy)),
  })
  const drag = PanResponder.create({
    onMoveShouldSetPanResponder: (_, g) => Math.abs(g.dx) + Math.abs(g.dy) > 8,
    onPanResponderMove: (_, g) => pan.setValue(move(g.dx, g.dy)),
    onPanResponderRelease: (_, g) => {
      const at = move(g.dx, g.dy)
      pan.setValue(at)
      setOffset(at)
    },
    onPanResponderTerminate: () => pan.setValue(offset),
  })
  const free = me.until > Date.now()
  const shown = s.people.filter((p) => p.id === me.id || p.until > Date.now())
  const count = shown.length - 1
  const clusters = Array.from(new Set(shown.map((p) => (p.place < 0 ? 7 : p.place)))).map((spot) =>
    shown
      .filter((p) => (p.place < 0 ? 7 : p.place) === spot)
      .sort((a, b) => Number(b.id === me.id) - Number(a.id === me.id)),
  )
  const plan = s.messages
    .filter(
      (m) =>
        m.kind === 'invite' &&
        !m.closed &&
        m.expires > Date.now() &&
        (m.accepted || m.dst === me.id),
    )
    .at(-1)
  const buddy = plan
    ? s.people.find((p) => p.id === (plan.dst === me.id ? plan.src : plan.dst))
    : undefined
  const unread = new Map<number, string>()
  for (const m of s.messages)
    if (!m.seen && m.kind === 'text' && m.dst === me.id) unread.set(m.src, m.body)
  const freePals = shown.filter((p) => p.id !== me.id)
  return (
    <View style={{ flex: 1, overflow: 'hidden' }}>
      <StatusBar style={night ? 'light' : 'dark'} />
      <Animated.View
        {...drag.panHandlers}
        style={{ position: 'absolute', width: w, height, transform: pan.getTranslateTransform() }}
      >
        <Animated.View
          key={j.island}
          style={{
            position: 'absolute',
            transform: [{ scale: Animated.multiply(arrival, Animated.divide(camera, zoom)) }],
            top: height * (0.5 - 0.614416 * zoom),
            left: w * (0.5 - 0.8208955 * zoom),
            width: (w * 660 * zoom) / 402,
            height: (height * 1074 * zoom) / 874,
          }}
        >
          {j.island ? (
            <Island island={j.island} night={night} roof={j.roof} stage={stage} />
          ) : (
            <Green night={night} />
          )}
        </Animated.View>
        {!j.island && (
          <Tap
            label="Explore the boat route"
            onPress={() => open({ page: 'atlas' })}
            style={{
              position: 'absolute',
              width: 52,
              height: 58,
              left: w * (0.5 + 0.37 * zoom) - 26,
              top: height * (0.5 - 0.146 * zoom) - 29,
            }}
          >
            {null}
          </Tap>
        )}
        {!!j.island && (
          <>
            <Tap
              label="Visit cottage"
              onPress={() => open({ page: 'cottage' })}
              style={{
                position: 'absolute',
                left: w * (0.5 - 0.24 * zoom) - 34,
                top: height * (0.5 - 0.075 * zoom) - 34,
                width: 68,
                height: 68,
              }}
            >
              <View
                style={{ ...tool, width: 30, height: 30, marginTop: -7, alignSelf: 'flex-end' }}
              >
                <Paintbrush color={ink} size={16} />
              </View>
            </Tap>
            <Tap
              label="Focus at landmark"
              onPress={() => open({ page: 'focus' })}
              style={{
                position: 'absolute',
                left: w * (0.5 + 0.16 * zoom) - 34,
                top: height * (0.5 - 0.2 * zoom) - 41,
                width: 68,
                height: 82,
              }}
            >
              <View
                style={{ ...tool, width: 30, height: 30, alignSelf: 'flex-end', marginRight: -12 }}
              >
                <Emblem name="focus" size={21} />
              </View>
            </Tap>
          </>
        )}
        <MarkerMotion>
          {clusters.map((group, i) => {
            const p = group[0]!
            const self = p.id === me.id,
              place = p.place < 0 ? 7 : p.place,
              [x, y] = pins[place]!
            const msg = unread.get(p.id)
            const left = w * (0.5 + (x - 0.5) * zoom)
            const icon = icons[p.activity]!
            const active = p.until > Date.now()
            const point =
              (Math.max(top + 90, Math.min(height - bottom - 249, height * y - 39 * k)) -
                height * 0.5) *
                zoom +
              height * 0.5
            return (
              <Pop
                key={p.id}
                delay={i * 55}
                style={{
                  position: 'absolute',
                  left: left - 48,
                  top: point,
                  width: 96,
                  ...center,
                }}
              >
                <Tap
                  label={self ? 'My profile' : 'Chat with ' + p.name}
                  onPress={() => open(self ? { page: 'profile' } : { page: 'chat', id: p.id })}
                  style={center}
                >
                  {msg && (
                    <View
                      style={{
                        position: 'absolute',
                        bottom: '104%',
                        width: Math.min(206, w - 20),
                        left: Math.max(58 - left, Math.min(-55, w - left - 168)),
                        ...center,
                        backgroundColor: 'white',
                        borderRadius: 22,
                        padding: 8,
                      }}
                    >
                      <T lines={1} size={13}>
                        {msg}
                      </T>
                    </View>
                  )}
                  {self && (
                    <View
                      style={{
                        position: 'absolute',
                        top: 0,
                        width: 72 * k,
                        height: 72 * k,
                        ...center,
                      }}
                    >
                      <Beacon size={76 * k} />
                    </View>
                  )}
                  <Float seed={p.face}>
                    <Face p={p} size={72 * k} />
                  </Float>
                  <View
                    style={{
                      ...row,
                      gap: 5,
                      boxShadow: '0 3px 8px #1f254519',
                      borderRadius: 16,
                      paddingHorizontal: 11,
                      paddingVertical: 5,
                      marginTop: -2,
                      backgroundColor: self ? ink : '#fff',
                      maxWidth: 100,
                    }}
                  >
                    {active && !self && <Emblem name={icon} size={16} />}
                    <T
                      style={{ flexShrink: 1 }}
                      lines={1}
                      bold={1}
                      size={14}
                      color={self ? 'white' : ink}
                    >
                      {self ? 'You' : p.name}
                    </T>
                  </View>
                </Tap>
                {group.length > 1 && (
                  <Tap
                    label={'Friends at ' + places[place]}
                    onPress={() => open({ page: 'place', id: place })}
                    style={{
                      ...row,
                      position: 'absolute',
                      right: -14,
                      top: -10,
                      backgroundColor: 'white',
                      borderRadius: 24,
                      padding: 4,
                    }}
                  >
                    <Face p={group[1]!} size={32} />
                    <T size={12} bold={2}>
                      +{group.length - 1}
                    </T>
                  </Tap>
                )}
              </Pop>
            )
          })}
        </MarkerMotion>
      </Animated.View>
      <LinearGradient
        pointerEvents="none"
        colors={night ? ['#10163188', '#10163100'] : ['#ffffffaa', '#ffffff00']}
        style={{ position: 'absolute', width: '100%', height: top + 120 }}
      />
      <View
        style={{
          ...row,
          position: 'absolute',
          top: top + 7,
          left: 16,
          right: 16,
          justifyContent: 'space-between',
        }}
      >
        <Tap
          label="Change availability"
          onPress={() => open({ page: 'status' })}
          style={{
            ...row,
            boxShadow: '0 5px 15px #1c22381b',
            backgroundColor: free ? green : '#fff',
            borderBottomWidth: 4,
            borderColor: free ? '#99bc1f' : '#dddde1',
            borderRadius: 35,
            paddingLeft: 19,
            paddingRight: 3,
            minWidth: 170,
            height: 53,
            justifyContent: 'space-between',
          }}
        >
          <View
            style={{
              position: 'absolute',
              top: 4,
              left: 6,
              height: 16,
              width: 30,
              borderTopLeftRadius: 20,
              borderTopWidth: 3,
              borderLeftWidth: 2,
              borderColor: '#ffffffcc',
            }}
          />
          <T bold={1} size={17}>
            {free ? 'I’m free' : 'I’m busy'}
          </T>
          <Face p={me} size={45} />
        </Tap>
        <View style={{ ...row, gap: 8 }}>
          <Tap
            label={night ? 'Day map' : 'Night map'}
            style={tool}
            onPress={() => {
              feedback()
              theme(!night)
            }}
          >
            <Animated.View
              style={{
                transform: [
                  {
                    rotate: tint.interpolate({
                      inputRange: [0, 1],
                      outputRange: ['0deg', '180deg'],
                    }),
                  },
                ],
              }}
            >
              <Emblem name={night ? 'sun' : 'moon'} size={26} />
            </Animated.View>
          </Tap>
          <Tap label="Make a plan" style={tool} onPress={() => open({ page: 'invite' })}>
            <Emblem name="locate" size={25} />
          </Tap>
        </View>
      </View>
      <Tap
        label={zoom === 1 ? 'Zoom in' : 'Zoom out'}
        style={{ ...tool, position: 'absolute', right: 16, top: top + 71 }}
        onPress={() => reset(zoom === 1 ? 1.6 : 1)}
      >
        {zoom === 1 ? <ZoomIn color={ink} size={20} /> : <ZoomOut color={ink} size={20} />}
      </Tap>
      <AtlasButton />
      <Tap
        label="Recenter map"
        style={{ ...tool, position: 'absolute', right: 16, top: top + 125 }}
        onPress={() => {
          reset(1)
          notify('Map centered')
        }}
      >
        <LocateFixed size={21} color={ink} />
      </Tap>
      <Tap
        label="Explore on foot"
        onPress={() => open({ page: 'trail' })}
        style={{
          ...row,
          gap: 7,
          position: 'absolute',
          top: top + 131,
          left: 16,
          paddingHorizontal: 13,
          height: 43,
          borderRadius: 22,
          backgroundColor: ink,
          boxShadow: '0 3px 9px #152e4226',
        }}
      >
        <Compass size={20} color={green} />
        <T size={14} bold={2} color="white">
          {j.trail?.stamps ? 'Continue exploring' : 'Explore on foot'}
        </T>
      </Tap>
      <View
        style={{
          ...row,
          position: 'absolute',
          left: 19,
          right: 19,
          bottom: bottom + 79,
          gap: 9,
          justifyContent: 'flex-end',
        }}
      >
        {!plan && (
          <Tap
            label="Focus"
            onPress={() => open({ page: 'focus' })}
            style={{
              ...row,
              ...center,
              paddingHorizontal: w < 380 ? 11 : 15,
              height: 52,
              gap: 6,
              backgroundColor: green,
              borderRadius: 30,
              boxShadow: '0 3px 10px #20312126',
            }}
          >
            <Emblem name="focus" size={24} />
            {j.started ? (
              <Countdown j={j} small />
            ) : (
              (!count || w > 385) && (
                <T bold={2} size={14}>
                  {j.focus || count ? 'Focus' : 'Focus · 15 sec'}
                </T>
              )
            )}
          </Tap>
        )}
        {plan && buddy ? (
          <Tap
            label="View meetup"
            style={{
              ...row,
              flex: 1,
              backgroundColor: 'white',
              borderRadius: 27,
              padding: 8,
              gap: 8,
              boxShadow: '0 4px 18px #10182d1f',
            }}
            onPress={() => open({ page: 'chat', id: buddy.id })}
          >
            <Face p={buddy} size={41} />
            <View style={{ flex: 1 }}>
              <T bold={2} size={14} lines={1}>
                {plan.accepted ? 'Meet ' + buddy.name : buddy.name + ' invited you'}
              </T>
              <T lines={1} color={muted} size={12}>
                {plan.body} · {plan.accepted ? 'Confirmed' : 'Reply'}
              </T>
            </View>
            <ArrowUpRight size={18} color={ink} />
          </Tap>
        ) : count > 0 ? (
          <Tap
            label="Free now"
            style={{
              ...row,
              paddingHorizontal: 10,
              backgroundColor: 'white',
              borderRadius: 32,
              height: 52,
              gap: 8,
              boxShadow: '0 4px 18px #10182d1f',
            }}
            onPress={() => open({ page: 'free' })}
          >
            <View style={{ ...row, marginLeft: 9 }}>
              {freePals.slice(0, w < 420 ? 1 : 2).map((p) => (
                <View key={p.id} style={{ marginLeft: -9 }}>
                  <Face p={p} size={30} />
                </View>
              ))}
            </View>
            <T size={14} bold={2}>
              {count} free
            </T>
          </Tap>
        ) : null}
        <Tap
          label="Walk"
          style={{
            ...row,
            backgroundColor: ink,
            borderRadius: 32,
            gap: 8,
            paddingHorizontal: 12,
            minHeight: 52,
            boxShadow: '0 4px 14px #10182d26',
          }}
          onPress={() => open({ page: 'walk' })}
        >
          <Emblem name="walk" size={24} />
          <T color="white" bold={2} size={14}>
            {s.walking ? distance(meters) : 'GPS walk'}
          </T>
        </Tap>
      </View>
    </View>
  )
}
export function PlaceGroup({ id, notice }: { id: number; notice: string }) {
  const { s, me, open } = useApp()
  return (
    <Sheet title={places[id]!} notice={notice} subtitle="Tap a friend to chat" plain>
      {s.people
        .filter((p) => p.id !== me.id && p.place === id && p.until > Date.now())
        .map((p) => (
          <Tap
            key={p.id}
            onPress={() => open({ page: 'chat', id: p.id })}
            style={{ ...card, ...row }}
          >
            <Face p={p} />
            <T bold={2}>{p.name}</T>
          </Tap>
        ))}
    </Sheet>
  )
}
export function FreeNow({ notice }: { notice: string }) {
  const { s, me, open } = useApp()
  const time = Date.now()
  const sorted = s.people
    .filter((p) => p.id !== me.id && p.until > time)
    .sort(
      (a, b) =>
        Number(b.activity === me.activity) - Number(a.activity === me.activity) ||
        b.until - a.until,
    )
  const available = me.until > time
  return (
    <Sheet plain title="Free now" subtitle={s.circle} notice={notice}>
      <Tap
        style={{ ...card, ...row, backgroundColor: '#e0f7a3' }}
        onPress={() => open({ page: 'status' })}
      >
        <Face p={me} size={51} />
        <View style={{ flex: 1 }}>
          <T bold={2}>{available ? 'Your break' : 'Share your break'}</T>
          <T size={14}>
            {available
              ? places[me.place] + ' · ' + Math.ceil((me.until - time) / 60000) + ' min left'
              : 'Find time to meet your circle'}
          </T>
        </View>
        <ArrowUpRight color={ink} size={19} />
      </Tap>
      {sorted.length === 0 && (
        <T color={muted}>Everyone’s busy right now. Try sending an invitation from Chats.</T>
      )}
      {sorted.map((p) => {
        const icon = icons[p.activity]!,
          overlap = Math.ceil(((available ? Math.min(me.until, p.until) : p.until) - time) / 60000)
        return (
          <Tap
            key={p.id}
            label={'Meet ' + p.name}
            style={{ ...row, ...card }}
            onPress={() => open({ page: 'chat', id: p.id })}
          >
            <Face p={p} size={49} />
            <View style={{ flex: 1 }}>
              <T bold={3} size={19} lines={1}>
                {p.name}
              </T>
              <T size={13} color={muted}>
                {places[p.place]} · {overlap} min {available ? 'together' : 'left'}
              </T>
            </View>
            <Emblem name={icon} size={24} />
          </Tap>
        )
      })}
    </Sheet>
  )
}

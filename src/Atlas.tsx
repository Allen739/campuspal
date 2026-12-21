import { LinearGradient } from 'expo-linear-gradient'
import { Spark } from './Sky'
import { Enter, Burst } from './Motion'
import { Island } from './Island'
import { useState, useEffect, useRef, useContext } from 'react'
import { View, Animated, Easing } from 'react-native'
import { LockKeyhole, Check, ChevronLeft, ChevronRight, House } from 'lucide-react-native'
import { Emblem, worldIcons } from './Emblem'
import { destination, voyage, roofs, sessions, type Journey } from './journey'
import {
  useApp,
  useSize,
  T,
  Tap,
  Sheet,
  Face,
  Button,
  ink,
  green,
  pale,
  muted,
  center,
  card,
  row,
  Pop,
  Badge,
} from './ui'
import { Float, Reduced, native, feedback } from './Motion'

export function spark(n: number) {
  return n + ' spark' + (n === 1 ? '' : 's')
}
// Anchor to server time at receipt. Changes to the phone's clock never validate a reward.
function remaining(j: Journey) {
  return j.started + j.length * 1000 - j.now - (Date.now() - (j.receivedAt ?? Date.now()))
}
export function Countdown({ j, small = false }: { j: Journey; small?: boolean }) {
  const [, tick] = useState(0)
  const left = Math.max(0, Math.ceil(remaining(j) / 1000))
  const running = left > 0
  useEffect(() => {
    if (!running) return
    const interval = setInterval(() => tick((v) => v + 1), 1000)
    return () => clearInterval(interval)
  }, [running])
  return (
    <T bold={3} size={small ? 14 : 42} color={small ? ink : 'white'}>
      {left
        ? Math.floor(left / 60) + ':' + String(left % 60).padStart(2, '0')
        : small
          ? 'Collect'
          : 'Well done!'}
    </T>
  )
}
function Breathing({ active }: { active: boolean }) {
  const { me } = useApp()
  const reduce = useContext(Reduced)
  const v = useRef(new Animated.Value(0)).current
  useEffect(() => {
    if (reduce || !active) {
      v.setValue(0)
      return
    }
    const motion = Animated.loop(
      Animated.timing(v, {
        toValue: 1,
        duration: 7500,
        easing: Easing.linear,
        useNativeDriver: native,
        isInteraction: false,
      }),
    )
    motion.start()
    return () => motion.stop()
  }, [v, active, reduce])
  const phase = v.interpolate({
    inputRange: [0, 0.18, 0.37, 0.55, 0.82, 1],
    outputRange: [0, 0.55, 1, 0.83, 0.16, 0],
  })
  return (
    <View style={{ height: 162, width: 174, ...center }}>
      <Animated.View
        style={{
          position: 'absolute',
          opacity: phase.interpolate({ inputRange: [0, 1], outputRange: [0.42, 0.14] }),
          width: 158,
          height: 158,
          borderRadius: 90,
          borderWidth: 1,
          borderColor: '#dffcaf',
          transform: [
            { scale: phase.interpolate({ inputRange: [0, 1], outputRange: [0.91, 1.26] }) },
          ],
        }}
      />
      <Animated.View
        style={{
          position: 'absolute',
          width: 154,
          height: 154,
          borderRadius: 90,
          borderWidth: 2,
          borderStyle: 'dashed',
          borderColor: '#fff8',
          transform: [
            { rotate: v.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] }) },
          ],
        }}
      >
        <View style={{ position: 'absolute', left: 67, top: -9 }}>
          <Spark size={18} color="#ffdd81" />
        </View>
        <View style={{ position: 'absolute', left: 67, bottom: -8 }}>
          <Spark size={16} color="#e5ffba" />
        </View>
      </Animated.View>
      {[144, 116].map((width, i) => (
        <Animated.View
          key={i}
          style={{
            position: 'absolute',
            width,
            height: width,
            borderRadius: 90,
            backgroundColor: i ? green : '#c9ff6f55',
            transform: [{ scale: Animated.add(0.84, Animated.multiply(phase, 0.25)) }],
          }}
        />
      ))}
      <Animated.View
        style={{
          transform: [
            { translateY: Animated.multiply(phase, -10) },
            { rotate: phase.interpolate({ inputRange: [0, 1], outputRange: ['-5deg', '6deg'] }) },
          ],
        }}
      >
        <Face p={me} size={104} />
      </Animated.View>
    </View>
  )
}
export function Focus({ notice }: { notice: string }) {
  const { s, send, open } = useApp(),
    j = s.journey
  const [busy, set] = useState(false),
    [confirm, ask] = useState(false)
  const { next, left } = voyage(j.total)
  const [time, choose] = useState(j.focus ? 300 : 15)
  const chosen = j.focus && time === 15 ? 300 : time
  const choice = sessions.find((o) => o.seconds === (j.length || chosen))!
  const [ready, done] = useState(false)
  useEffect(() => {
    const ms = remaining(j)
    done(ms <= 0)
    if (!j.started || ms <= 0) return
    const t = setTimeout(() => done(true), ms)
    return () => clearTimeout(t)
  }, [j.started, j.length, j.now, j.receivedAt])
  async function act(path: string) {
    set(true)
    const result = await send(path, { seconds: chosen, start: j.started })
    set(false)
    if (!result) return
    feedback(path === 'collect')
    if (path === 'collect') open({ page: 'reward', id: choice.reward })
    if (path === 'stopFocus') open(null)
  }
  return (
    <Sheet
      notice={notice}
      title={j.started ? 'Quiet time' : 'Take a moment'}
      subtitle={spark(left) + ' to ' + next.name}
    >
      <LinearGradient
        colors={['#191831', '#3b3266', '#54447e']}
        style={{ ...card, ...center, padding: 18, borderRadius: 30, overflow: 'hidden' }}
      >
        {Array.from({ length: 24 }, (_, i) => (
          <View
            key={i}
            pointerEvents="none"
            style={{
              position: 'absolute',
              width: i % 3 === 0 ? 4 : 2,
              height: i % 3 === 0 ? 4 : 2,
              borderRadius: 4,
              top: 14 + ((i * 73) % 163),
              left: (((7 + i * 17) % 96) + '%') as `${number}%`,
              backgroundColor: '#fff6',
            }}
          />
        ))}
        {[
          [9, 65],
          [83, 117],
          [79, 33],
          [16, 139],
        ].map(([x, y], i) => (
          <View
            key={'star' + i}
            style={{ position: 'absolute', top: y, left: (x + '%') as `${number}%` }}
          >
            <Float seed={i} lift={6}>
              <Spark color={i % 2 ? '#e2fca9' : '#ffc698'} size={i % 2 ? 12 : 20} />
            </Float>
          </View>
        ))}
        <Breathing active={!!j.started && !ready} />
        {j.started ? (
          <Countdown j={j} />
        ) : (
          <T color="white" bold={3} size={24}>
            {j.focus || j.meters >= 100 ? 'Time for yourself' : 'Your first spark'}
          </T>
        )}
        <T color="#efedf9" size={14} style={{ textAlign: 'center', lineHeight: 21 }}>
          {j.started
            ? ready
              ? 'Collect your sparks to move your circle forward.'
              : 'Take a breath. Your timer keeps going if you leave the app.'
            : 'Each focus session earns sparks for everyone in ' + s.circle + '. No GPS needed.'}
        </T>
      </LinearGradient>
      {s.walking ? (
        <Button onPress={() => open({ page: 'walk' })}>Return to your walk</Button>
      ) : !j.started ? (
        <>
          <View style={{ ...row, gap: 6 }}>
            {sessions.slice(j.focus ? 1 : 0).map((o) => (
              <Tap
                key={o.seconds}
                label={'Focus for ' + o.seconds + ' seconds'}
                onPress={() => {
                  feedback()
                  choose(o.seconds)
                }}
                style={{
                  ...center,
                  flex: 1,
                  paddingVertical: 15,
                  borderRadius: 21,
                  backgroundColor: chosen === o.seconds ? green : pale,
                  gap: 4,
                }}
              >
                <T bold={2} size={15}>
                  {o.seconds === 15 ? '15 sec' : o.seconds / 60 + ' min'}
                </T>
                <View style={{ ...row, gap: 1 }}>
                  <T size={12} bold={2}>
                    +{o.reward}
                  </T>
                  <Emblem size={16} name="bolt" />
                </View>
              </Tap>
            ))}
          </View>
          <Button disabled={busy} onPress={() => act('focus')}>
            {chosen === 15 ? 'Start 15-second breather' : 'Start ' + chosen / 60 + ' min focus'}
          </Button>
        </>
      ) : ready ? (
        <Button disabled={busy} onPress={() => act('collect')}>
          {'Collect ' + spark(choice.reward)}
        </Button>
      ) : (
        <>
          <Button onPress={() => open(null)}>Keep timer running</Button>
          <Button light disabled={busy} onPress={() => (confirm ? act('stopFocus') : ask(true))}>
            {confirm ? 'End without sparks' : 'End early'}
          </Button>
        </>
      )}
    </Sheet>
  )
}
function Postcard({ index }: { index: number }) {
  const { w } = useSize()
  const { s } = useApp()
  const biome = destination(index).biome
  const width = w - 72
  // Centre on the landmark and the cottage, using the same camera and art as the full map.
  return (
    <View style={{ width: '100%', height: width * 0.66, borderRadius: 24, overflow: 'hidden' }}>
      <View
        style={{
          position: 'absolute',
          width: width * 1.64,
          height: width * 2.67,
          left: -width * 0.32,
          top: -width * 0.643,
        }}
      >
        <Island island={index} night={biome === 9 || biome === 7} roof={s.journey.roof} stage={2} />
      </View>
    </View>
  )
}
export function Preview({ index, notice }: { index: number; notice: string }) {
  const { s, open } = useApp()
  const world = destination(index)
  const left = world.at - s.journey.total
  return (
    <Sheet
      title={world.name}
      notice={notice}
      subtitle={left > 0 ? spark(left) + ' to unlock' : 'Now unlocked'}
    >
      <Postcard index={index} />
      <T style={{ lineHeight: 23 }}>{world.story}</T>
      {left > 0 && <Button onPress={() => open({ page: 'focus' })}>Earn sparks with focus</Button>}
      <Button light onPress={() => open({ page: 'atlas', id: index })}>
        Back to atlas
      </Button>
    </Sheet>
  )
}
// A paper plane delivers the postcard. One timeline carries the plane and its paper trail.
function PostcardFlight() {
  const reduce = useContext(Reduced),
    clock = useRef(new Animated.Value(0)).current
  const { w } = useSize()
  useEffect(() => {
    if (reduce) return
    clock.setValue(0)
    const flight = Animated.timing(clock, {
      toValue: 1,
      duration: 1520,
      delay: 160,
      easing: Easing.inOut(Easing.sin),
      useNativeDriver: native,
      isInteraction: false,
    })
    flight.start()
    return () => flight.stop()
  }, [reduce, clock])
  if (reduce) return null
  const range = [0, 0.24, 0.56, 0.8, 1]
  return (
    <View pointerEvents="none" style={{ position: 'absolute', left: '50%', top: '33%' }}>
      {Array.from({ length: 8 }, (_, i) => {
        const t = clock.interpolate({
          inputRange: [i * 0.027, 0.8 + i * 0.027],
          outputRange: [0, 1],
          extrapolate: 'clamp',
        })
        return (
          <Animated.View
            key={i}
            style={{
              position: 'absolute',
              opacity: t.interpolate({ inputRange: [0, 0.13, 0.82, 1], outputRange: [0, 1, 1, 0] }),
              transform: [
                {
                  translateX: t.interpolate({
                    inputRange: range,
                    outputRange: [-0.46 * w, -0.29 * w, -24, 0.18 * w, 0.43 * w],
                  }),
                },
                {
                  translateY: t.interpolate({
                    inputRange: range,
                    outputRange: [38, -22, 12, -16, -98],
                  }),
                },
                {
                  rotate: t.interpolate({
                    inputRange: range,
                    outputRange: ['-16deg', '42deg', '22deg', '-8deg', '-35deg'],
                  }),
                },
              ],
            }}
          >
            {i ? (
              <View
                style={{
                  marginTop: 21,
                  width: 10 - i * 0.6,
                  height: 5,
                  borderRadius: 4,
                  backgroundColor: i % 2 ? '#f56539' : 'white',
                }}
              />
            ) : (
              <Emblem name="send" size={48} />
            )}
          </Animated.View>
        )
      })}
    </View>
  )
}
export function Reward({ notice, earned }: { notice: string; earned: number }) {
  const { s, open, send } = useApp()
  const { level, here, next, left } = voyage(s.journey.total)
  const unlocked = here.at > s.journey.total - earned
  return (
    <Sheet
      notice={notice}
      title={unlocked ? 'New world unlocked!' : 'Sparks collected'}
      subtitle={s.circle}
    >
      <View style={{ ...center, ...card, backgroundColor: '#eefad2' }}>
        {unlocked ? (
          <View style={{ width: '100%' }}>
            <Enter travel={24}>
              <Postcard index={level} />
            </Enter>
          </View>
        ) : (
          <Pop>
            <Float lift={8}>
              <Badge id={[2, 6, 1, 5, 7, 8, 0, 3, 2, 8][here.biome]!} size={129} />
            </Float>
          </Pop>
        )}
        <PostcardFlight />
        {unlocked && <Burst size={235} />}
        <T size={27} bold={3}>
          {unlocked ? here.name : '+' + spark(earned)}
        </T>
        <T size={15} style={{ textAlign: 'center', lineHeight: 22 }}>
          {unlocked ? here.story : spark(left) + ' until your circle reaches ' + next.name + '.'}
        </T>
      </View>
      {unlocked && (
        <Button
          onPress={async () => {
            if (await send('travel', { island: level })) {
              feedback(true)
              open(null)
            }
          }}
        >
          {'Visit ' + here.name}
        </Button>
      )}
      <Button light={unlocked} onPress={() => open({ page: 'atlas' })}>
        Explore worlds
      </Button>
    </Sheet>
  )
}
export function Atlas({ notice, start }: { notice: string; start?: number }) {
  const { s, open, send, me } = useApp(),
    j = s.journey
  const { level, here, next, left, fraction } = voyage(j.total)
  const [page, turn] = useState(Math.floor((start ?? level) / 5))
  const [busy, set] = useState(false)
  const lastPage = Math.max(1, Math.floor((level + 1) / 5))

  const choices = Array.from({ length: 5 }, (_, i) => page * 5 + i)
  async function travel(island: number) {
    if (island !== j.island) {
      set(true)
      const result = await send('travel', { island })
      set(false)
      if (!result) return
      feedback(true)
    }
    open(null)
  }
  return (
    <Sheet notice={notice} title="Worlds" subtitle={s.circle + ' · ' + spark(j.total)} plain>
      <View style={{ ...card, backgroundColor: '#e0f7aa' }}>
        <View style={row}>
          <View style={{ flex: 1 }}>
            <T size={13} bold={2}>
              {spark(left)} until
            </T>
            <T size={24} bold={3}>
              {next.name}
            </T>
          </View>
          <Float>
            <Face p={me} size={65} />
          </Float>
        </View>
        <View style={{ height: 9, borderRadius: 10, backgroundColor: '#ffffffa8' }}>
          <View
            style={{
              height: 9,
              width: `${100 * fraction}%`,
              borderRadius: 10,
              backgroundColor: ink,
            }}
          />
        </View>
        <T size={14} style={{ lineHeight: 20 }}>
          {here.story}
        </T>
        <View style={{ ...row, gap: 8 }}>
          <Button style={{ flex: 1 }} onPress={() => open({ page: 'focus' })}>
            <Emblem name="focus" size={22} />
            <T color="white" bold={2}>
              Focus
            </T>
          </Button>
          <Button
            light
            style={{ flex: 1, backgroundColor: 'white' }}
            onPress={() => open({ page: 'walk' })}
          >
            <Emblem name="walk" size={23} />
            <T bold={2}>Walk</T>
          </Button>
        </View>
      </View>
      <View style={{ ...row, justifyContent: 'space-between' }}>
        <T bold={3} size={19}>
          Your atlas
        </T>
        <View style={{ ...row, gap: 7 }}>
          <Tap
            disabled={!page}
            label="Previous worlds"
            style={{ ...card, padding: 9 }}
            onPress={() => turn(page - 1)}
          >
            <ChevronLeft size={18} color={ink} />
          </Tap>
          <T size={13} bold={2}>
            {page + 1} / {lastPage + 1}
          </T>
          <Tap
            disabled={page >= lastPage}
            label="More worlds"
            style={{ ...card, padding: 9 }}
            onPress={() => turn(page + 1)}
          >
            <ChevronRight size={18} color={ink} />
          </Tap>
        </View>
      </View>
      {choices.map((i, position) => {
        const world = destination(i),
          locked = i > level
        const Icon = locked ? LockKeyhole : i === j.island ? Check : ChevronRight
        return (
          <Enter key={i} delay={45 * position} travel={18}>
            <Tap
              label={(locked ? 'Preview ' : 'Visit ') + world.name}
              disabled={busy}
              onPress={() => (locked ? open({ page: 'preview', id: i }) : travel(i))}
              style={{
                ...card,
                ...row,
                padding: 10,
                paddingRight: 16,
                backgroundColor: j.island === i ? '#def8a4' : 'white',
              }}
            >
              <View
                style={{
                  ...center,
                  width: 48,
                  height: 48,
                  borderRadius: 18,
                  backgroundColor: [
                    '#bfdf8b',
                    '#a2ede6',
                    '#ffcee5',
                    '#9fe5aa',
                    '#aba3ff',
                    '#9feefa',
                    '#ffd190',
                    '#c6e5fd',
                    '#eac8ff',
                    '#b5a6f1',
                  ][world.biome],
                }}
              >
                <Emblem name={worldIcons[world.biome]!} size={34} />
              </View>
              <View style={{ flex: 1 }}>
                <T bold={2} size={16}>
                  {world.name}
                </T>
                <T size={13} color="#56565a">
                  {locked
                    ? spark(world.at - j.total) + ' · Preview'
                    : i === j.island
                      ? 'Visiting now'
                      : 'Travel here'}
                </T>
              </View>
              <Icon size={18} color={ink} />
            </Tap>
          </Enter>
        )
      })}
      {page > 0 && (
        <Button light onPress={() => turn(0)}>
          Back to the first worlds
        </Button>
      )}
      {page !== Math.floor(level / 5) && (
        <Button light onPress={() => turn(Math.floor(level / 5))}>
          Latest discovery
        </Button>
      )}
      {!!j.island && (
        <Button light onPress={() => open({ page: 'cottage' })}>
          Paint my cottage
        </Button>
      )}
      <View style={card}>
        <View style={row}>
          <Face p={me} size={42} />
          <T bold={3} size={18}>
            {' '}
            Your contribution
          </T>
        </View>
        <T size={14} style={{ lineHeight: 21 }}>
          {spark(Math.floor(j.meters / 100))} from walks · {spark(j.focus)} from focus. Walk another{' '}
          {100 - (j.meters % 100)} m for your next spark. Every 100 m adds up across walks.
        </T>
        <T size={14} color={muted} style={{ lineHeight: 21 }}>
          Your circle keeps every discovery. Beyond Moonflower Isle, another island appears every 60
          sparks.
        </T>
        <Button light onPress={() => open({ page: 'profile' })}>
          Invite friends
        </Button>
      </View>
    </Sheet>
  )
}
export function CottageSheet({ notice }: { notice: string }) {
  const { s, open, send } = useApp()
  const { w } = useSize()
  const j = s.journey,
    selected = destination(j.island)
  return (
    <Sheet notice={notice} title="At home" subtitle={selected.name}>
      {!!j.island && <Postcard index={j.island} />}
      {!!j.island && (
        <View style={card}>
          <View style={{ ...row, gap: 8 }}>
            <House color={ink} size={21} />
            <T bold={3} size={18}>
              My cottage
            </T>
          </View>
          <T size={14}>{selected.name} · Choose a colour for your home.</T>
          <View style={{ ...row, justifyContent: 'space-between' }}>
            {roofs.map((color, i) => (
              <Tap
                key={i}
                label={'Roof ' + (i + 1)}
                style={{
                  ...center,
                  width: Math.min(50, w / 8),
                  height: 46,
                  borderRadius: 20,
                  backgroundColor: color,
                }}
                onPress={() => send('paint', { roof: i })}
              >
                {i === j.roof && <Check color={ink} size={22} />}
              </Tap>
            ))}
          </View>
        </View>
      )}

      <Button onPress={() => open(null)}>Back to the map</Button>
      <Button light onPress={() => open({ page: 'atlas' })}>
        Explore worlds
      </Button>
    </Sheet>
  )
}
export function AtlasButton() {
  const { s, open } = useApp(),
    j = s.journey
  const v = voyage(j.total),
    world = destination(j.island)
  const { top, w } = useSize()
  return (
    <Tap
      label="Explore worlds"
      onPress={() => open({ page: 'atlas' })}
      style={{
        position: 'absolute',
        left: 16,
        top: top + 70,
        ...row,
        gap: 9,
        backgroundColor: 'white',
        borderRadius: 26,
        padding: 7,
        paddingRight: 15,
        maxWidth: w - 91,
        boxShadow: '0 4px 14px #10182d1c',
      }}
    >
      <View style={{ ...center, backgroundColor: green, width: 38, height: 38, borderRadius: 23 }}>
        <Emblem name={v.level > j.island ? 'newIsland' : 'atlas'} size={29} />
      </View>
      <View style={{ flexShrink: 1 }}>
        <T bold={3} size={15} lines={1}>
          {world.name}
        </T>
        <T size={12} color="#54565b" lines={1}>
          {v.level > j.island ? v.here.name + ' unlocked!' : spark(v.left) + ' to ' + v.next.name}
        </T>
      </View>
      <ChevronRight color={ink} size={16} />
    </Tap>
  )
}

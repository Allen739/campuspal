import { Dusk } from './Sky'
import { StatusBar } from 'expo-status-bar'
import { Burst, Enter } from './Motion'
import { Float, feedback } from './Motion'
import { useRef, useState } from 'react'
import { View, ScrollView, Animated, Platform, PanResponder } from 'react-native'
import {
  ChartNoAxesColumnIncreasing,
  Grid3X3,
  Orbit,
  HatGlasses,
  UserRoundPlus,
} from 'lucide-react-native'
import { LinearGradient } from 'expo-linear-gradient'
import {
  Badge,
  Button,
  center,
  Dot,
  Face,
  green,
  ink,
  muted,
  pale,
  Pop,
  row,
  Sheet,
  T,
  Tap,
  useApp,
  useSize,
} from './ui'
import { awards, km, distance, ordinal, periods } from './model'
export function Title({
  title,
  caption,
  onPress,
  icon,
  label,
  dark = false,
}: {
  title: string
  caption: string
  onPress: () => void
  icon: React.ReactNode
  label: string
  dark?: boolean
}) {
  const { top } = useSize()
  return (
    <View
      style={{
        ...row,
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        paddingTop: top + 10,
        paddingHorizontal: 21,
      }}
    >
      <View style={{ flex: 1 }}>
        <T size={35} bold={3} color={dark ? 'white' : ink}>
          {title}
        </T>
        <T size={15} color={dark ? '#d6d4ec' : muted} lines={1}>
          {caption}
        </T>
      </View>
      <View style={dark ? { backgroundColor: '#ffffff26', borderRadius: 44 } : undefined}>
        <Dot onPress={onPress} label={label}>
          {icon}
        </Dot>
      </View>
    </View>
  )
}
export function Leaderboard() {
  const { s, me, open } = useApp(),
    { k, w, bottom } = useSize()
  const [period, setPeriod] = useState(0)
  const score = (p: typeof me) => p.distances[period]!
  const people = [...s.people].sort((a, b) => score(a) - score(b) || b.id - a.id)
  const rankOf = (p: typeof me) => 1 + people.filter((other) => score(other) > score(p)).length
  const index = people.findIndex((p) => p.id === me.id),
    rank = rankOf(me),
    ahead = people.find((p) => score(p) > score(me))
  const unit = 120 * k,
    offset = useRef(new Animated.Value(index * unit)).current
  const scroll = useRef<React.ComponentRef<typeof ScrollView>>(null)
  const earned = s.earned.filter(Boolean).length
  const show = (id = 2) => open({ page: 'badges', id })
  const swipe = PanResponder.create({
    onMoveShouldSetPanResponder: (_, g) => g.dy < -5 && Math.abs(g.dx) < -g.dy,
    onPanResponderRelease: () => show(),
  })
  return (
    <LinearGradient
      colors={['#1d1b3b', '#53498e', '#9684da', '#292443', '#201f38']}
      style={{ flex: 1, paddingBottom: bottom + 76 }}
    >
      <StatusBar style="light" />
      <Title
        dark
        title="Leaderboard"
        label="Walk history"
        caption={
          people.length === 1
            ? 'Invite a friend to join the board'
            : 'You’re ' +
              ordinal(rank) +
              (ahead
                ? ' · ' + distance(score(ahead) - score(me)) + ' behind ' + ahead.name
                : ' · ' + km(score(me)) + ' walked')
        }
        onPress={() => open({ page: 'stats' })}
        icon={<ChartNoAxesColumnIncreasing size={24} color="white" strokeWidth={4} />}
      />
      <View
        style={{
          ...row,
          marginLeft: 19,
          backgroundColor: '#ffffff20',
          borderRadius: 24,
          padding: 3,
          alignSelf: 'flex-start',
          marginTop: 14,
        }}
      >
        {periods.map((p, i) => (
          <Tap
            key={p}
            onPress={() => {
              const next = people
                .slice()
                .sort((a, b) => a.distances[i]! - b.distances[i]! || b.id - a.id)
              offset.setValue(next.findIndex((v) => v.id === me.id) * unit)
              setPeriod(i)
            }}
            style={{
              ...center,
              width: 77,
              height: 32,
              backgroundColor: period === i ? 'white' : 'transparent',
              borderRadius: 22,
            }}
          >
            <T size={14} color={period === i ? ink : '#f6f5ff'} bold={period === i ? 1 : 0}>
              {p}
            </T>
          </Tap>
        ))}
      </View>
      <View style={{ flex: 1, overflow: 'hidden', justifyContent: 'flex-end' }}>
        <Dusk />
        <Animated.ScrollView
          key={period + '-' + w + '-' + people.map((p) => p.id).join('-')}
          horizontal
          snapToInterval={unit}
          showsHorizontalScrollIndicator={false}
          decelerationRate="fast"
          contentOffset={{ x: index * unit, y: 0 }}
          ref={scroll}
          onContentSizeChange={() => scroll.current?.scrollTo({ x: index * unit, animated: false })}
          scrollEventThrottle={16}
          onScroll={Animated.event([{ nativeEvent: { contentOffset: { x: offset } } }], {
            useNativeDriver: Platform.OS !== 'web',
          })}
          contentContainerStyle={{ alignItems: 'flex-end', paddingHorizontal: (w - unit) / 2 }}
        >
          {people.map((p, i) => {
            const self = p.id === me.id,
              position = rankOf(p)
            const bg = self
              ? green
              : [
                  '#fb8b40',
                  '#fd6096',
                  '#5bcaef',
                  '#9062f9',
                  '#ffab27',
                  '#83ceb0',
                  '#f49593',
                  '#9690fc',
                ][(p.face + 7) % 8]!
            const interp = (values: number[]) =>
              offset.interpolate({
                inputRange: [(i - 1) * unit, i * unit, (i + 1) * unit],
                outputRange: values,
                extrapolate: 'clamp',
              })
            return (
              <Animated.View
                key={p.id}
                style={{
                  width: unit,
                  alignItems: 'center',
                  transform: [
                    { translateY: interp([7 * k, 0, 7 * k]) },
                    { scale: interp([0.84, 1, 0.84]) },
                  ],
                }}
              >
                <Tap
                  label={self ? 'My walking stats' : p.name + ' on leaderboard'}
                  onPress={() => open(self ? { page: 'stats' } : { page: 'chat', id: p.id })}
                  style={{ alignItems: 'center' }}
                >
                  <Enter delay={Math.min(4, Math.abs(i - index)) * 65} travel={65}>
                    <Float seed={p.face}>
                      <Face p={p} size={104 * k} />
                    </Float>
                  </Enter>
                  <LinearGradient
                    colors={[self ? '#e0ff75' : bg, self ? bg : bg + 'e8', '#25234200']}
                    locations={[0, 0.36, 1]}
                    style={{
                      height: Math.max(145, Math.min(300, 249 + (rank - position) * 44)) * k,
                      width: unit - 3,
                      borderRadius: 31 * k,
                      alignItems: 'center',
                    }}
                  >
                    <View
                      style={{
                        backgroundColor: self ? ink : 'white',
                        borderRadius: 22,
                        paddingHorizontal: 13,
                        paddingVertical: 5,
                        maxWidth: unit - 5,
                      }}
                    >
                      <T lines={1} color={self ? 'white' : ink} bold={1} size={14 * k}>
                        {self ? 'You' : p.name}
                      </T>
                    </View>
                    <T size={48 * k} bold={3} color="#16123299">
                      {position}
                    </T>
                    <T bold={2} size={18 * k}>
                      {km(score(p))}
                    </T>
                  </LinearGradient>
                </Tap>
              </Animated.View>
            )
          })}
        </Animated.ScrollView>
        <LinearGradient
          pointerEvents="none"
          colors={['#25234200', '#252342']}
          style={{ position: 'absolute', bottom: 0, width: '100%', height: 100 * k }}
        />
      </View>
      <View
        {...swipe.panHandlers}
        style={{
          backgroundColor: '#fdfdfd',
          borderRadius: 37 * k,
          marginHorizontal: 10,
          paddingBottom: 12 * k,
        }}
      >
        <Tap
          onPress={() => show()}
          label="Open badges"
          style={{ paddingHorizontal: 21, paddingTop: 8, paddingBottom: 10 * k }}
        >
          <View
            style={{
              backgroundColor: '#d2d2d6',
              width: 38,
              height: 5,
              borderRadius: 5,
              alignSelf: 'center',
              marginBottom: 4,
            }}
          />
          <View style={{ ...row, justifyContent: 'space-between' }}>
            <T bold={3} size={20}>
              Badges
            </T>
            <T color={muted}>
              {earned} of {awards.length}
            </T>
          </View>
        </Tap>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ gap: 11 * k, paddingHorizontal: 10 }}
        >
          {awards.map(([a], i) => (
            <Tap
              label={a}
              key={a}
              onPress={() => show(i)}
              style={{ opacity: s.earned[i] ? 1 : 0.63 }}
            >
              <Badge id={i} size={65 * k} />
            </Tap>
          ))}
        </ScrollView>
      </View>
    </LinearGradient>
  )
}
export function Badges({ start, notice }: { start: number; notice: string }) {
  const { s, me, send, open, go, notify } = useApp(),
    { w, k } = useSize()
  const [id, set] = useState(start),
    [grid, toggle] = useState(false),
    [share, select] = useState(false),
    [height, measure] = useState(390)
  const [name, desc] = awards[id]!,
    date = s.earned[id],
    worn = me.wear === id
  const friends = s.people.filter((p) => p.id !== me.id)
  const target =
    id < 9
      ? 'walk'
      : id < 11
        ? 'focus'
        : id <= 13 || id === 17
          ? 'trail'
          : id === 14
            ? 'invite'
            : id === 15
              ? 'shop'
              : 'cottage'
  const choose = (i: number) => {
    feedback()
    set((i + awards.length) % awards.length)
    select(false)
    toggle(false)
  }
  const pan = PanResponder.create({
    onMoveShouldSetPanResponder: (_, g) => Math.abs(g.dx) > 8,
    onPanResponderRelease: (_, g) => {
      if (Math.abs(g.dx) > 20) choose(id + (g.dx < 0 ? 1 : -1))
    },
  })
  const size = Math.min(212 * k, height * 0.66)
  return (
    <Sheet
      full
      notice={notice}
      title="Badges"
      subtitle={s.earned.filter(Boolean).length + ' of ' + awards.length}
      icon={<Face p={me} size={78 * k} />}
      action={
        <Dot label="Switch badge layout" onPress={() => toggle(!grid)}>
          {grid ? <Grid3X3 color={ink} /> : <Orbit color={ink} />}
        </Dot>
      }
    >
      {grid ? (
        <ScrollView
          contentContainerStyle={{ flexDirection: 'row', flexWrap: 'wrap', paddingBottom: 16 }}
        >
          {awards.map(([title], i) => (
            <Tap
              key={title}
              label={title}
              onPress={() => choose(i)}
              style={{ ...center, width: '33.33%', padding: 6, gap: 5 }}
            >
              <View style={{ opacity: s.earned[i] ? 1 : 0.56 }}>
                <Badge id={i} size={w * 0.225} />
              </View>
              <T bold={2} size={13} lines={1}>
                {title}
              </T>
              <T size={12} color={muted}>
                {s.earned[i] ? 'Collected' : Math.floor((s.progress[i] ?? 0) * 100) + '%'}
              </T>
            </Tap>
          ))}
        </ScrollView>
      ) : (
        <>
          <View
            {...pan.panHandlers}
            style={{ flex: 1, overflow: 'hidden', ...center }}
            onLayout={(e) => measure(e.nativeEvent.layout.height)}
          >
            <View
              pointerEvents="none"
              style={{
                position: 'absolute',
                top: height * 0.425 - size * 0.63,
                width: size * 1.26,
                height: size * 1.26,
                borderRadius: 200,
                backgroundColor: date ? '#eaf9b8' : '#eeecfb',
                ...center,
              }}
            >
              <View
                style={{
                  width: size * 1.12,
                  height: size * 1.12,
                  borderRadius: 200,
                  borderWidth: 2,
                  borderColor: 'white',
                  borderStyle: 'dashed',
                }}
              />
              {!!date && <Burst key={id} size={size} />}
            </View>
            {[-2, 2, -1, 1, 0].map((n) => {
              const i = (id + n + awards.length) % awards.length,
                d = size * (n === 0 ? 1 : Math.abs(n) === 1 ? 0.52 : 0.33)
              return (
                <Pop
                  key={id + '-' + n}
                  style={{
                    position: 'absolute',
                    left: w / 2 + Math.sign(n) * w * (Math.abs(n) === 2 ? 0.47 : 0.35) - d / 2,
                    top: height * 0.425 + Math.abs(n) * height * 0.235 - d / 2,
                  }}
                >
                  <Tap
                    label={awards[i]![0]}
                    onPress={() => choose(i)}
                    style={{
                      opacity: Math.abs(n) === 2 ? 0.23 : 1,
                      transform: [{ rotate: n * 7 + 'deg' }],
                    }}
                  >
                    <Float seed={i} lift={3}>
                      <Badge id={i} size={d} />
                    </Float>
                  </Tap>
                </Pop>
              )
            })}
          </View>
          <View style={{ alignItems: 'center', gap: 8, minHeight: 150 * k, paddingHorizontal: 18 }}>
            <T bold={3} size={34 * k}>
              {name}
            </T>
            <T color={muted} size={17 * k}>
              {desc}
            </T>
            {date ? (
              <T bold={1} size={14}>
                {new Date(date).toLocaleDateString(undefined, {
                  weekday: 'short',
                  day: 'numeric',
                  month: 'short',
                })}
              </T>
            ) : (
              <>
                <View
                  style={{ width: w * 0.48, height: 7, backgroundColor: pale, borderRadius: 10 }}
                >
                  <View
                    style={{
                      height: 7,
                      width: (Math.max(3, 100 * (s.progress[id] ?? 0)) + '%') as `${number}%`,
                      backgroundColor: '#504abb',
                      borderRadius: 12,
                    }}
                  />
                </View>
                <T size={14}>Not yet · {Math.floor((s.progress[id] ?? 0) * 100)}%</T>
              </>
            )}
          </View>
          <View style={{ gap: 10, paddingHorizontal: 26, paddingBottom: 6 }}>
            <Button
              onPress={async () => {
                if (!date) {
                  if (target === 'shop') go(3)
                  else open({ page: target === 'cottage' && !s.journey.island ? 'atlas' : target })
                  return
                }
                if (await send('wear', { item: worn ? -1 : id })) {
                  open(null)
                  notify(worn ? 'Badge removed' : name + ' equipped')
                }
              }}
            >
              <HatGlasses color="white" size={22} />
              <T color="white" bold={1}>
                {date
                  ? worn
                    ? 'Take it off'
                    : 'Wear it'
                  : {
                      walk: 'Start a walk',
                      focus: 'Start focus',
                      trail: 'Explore on foot',
                      invite: 'Make a plan',
                      shop: 'Choose a gift',
                      cottage: s.journey.island ? 'Paint my cottage' : 'Visit an island',
                    }[target]}
              </T>
            </Button>
            {share ? (
              <ScrollView
                style={{ backgroundColor: pale, borderRadius: 29 }}
                horizontal
                contentContainerStyle={{ gap: 9, padding: 5 }}
              >
                {friends.map((p) => (
                  <Tap
                    key={p.id}
                    label={'Show ' + p.name}
                    onPress={async () => {
                      if (await send('message', { to: p.id, kind: 'badge', body: id }))
                        open({ page: 'chat', id: p.id })
                    }}
                  >
                    <Face p={p} size={48} />
                  </Tap>
                ))}
              </ScrollView>
            ) : (
              <Button
                light
                onPress={() => {
                  if (!date) {
                    go(2)
                    return
                  }
                  if (!friends.length) open({ page: 'profile' })
                  else select(true)
                }}
              >
                <UserRoundPlus size={19} color={ink} />
                <T bold={1}>{date ? 'Show a friend' : 'Find someone'}</T>
              </Button>
            )}
          </View>
        </>
      )}
    </Sheet>
  )
}

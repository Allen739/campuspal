import { memo, useState } from 'react'
import { View, ScrollView, Animated, Text } from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'
import {
  ChevronLeft,
  ChevronRight,
  LockKeyhole,
  Play,
  Check,
  Award,
  BookOpen,
} from 'lucide-react-native'
import { useApp, green, Tap as Press, useSize, Face, Badge, ink as black } from '../ui'
import { Float, Enter, Burst, feedback, useSpring } from '../Motion'
import { Island } from '../Island'
import { Emblem } from '../Emblem'
import { T, Mail, Star, Courier, center, fill, row, ink, cream, butter } from './Art'
import { tally, levels, shoot, trophies, worlds, names, chapters, type Progress } from './game'
export const surface = { backgroundColor: '#ffffff', borderRadius: 24, padding: 15, gap: 9 }
export const roundButton = {
  ...center,
  width: 45,
  height: 45,
  borderRadius: 32,
  backgroundColor: '#ffffff29',
}
export function Heading({ title, back }: { title: string; back: () => void }) {
  return (
    <View style={{ ...row, gap: 12, paddingVertical: 10 }}>
      <Press label="Back" onPress={back} style={roundButton}>
        <ChevronLeft size={26} color="white" />
      </Press>
      <T color="white" size={28} space={-1}>
        {title}
      </T>
    </View>
  )
}
// Offset glyphs keep the rounded keyline crisp on high-density screens.
const Wordmark = memo(function Wordmark({ k }: { k: number }) {
  return (
    <View style={{ ...row, transform: [{ rotate: '-1deg' }] }}>
      {['Campus', 'Pal'].map((word, i) => (
        <View key={word}>
          {Array.from({ length: 15 }, (_, j) => {
            const a = (j * Math.PI) / 6,
              offset = j < 12 ? 3.3 * k : 0
            return (
              <Text
                accessible={j === 14}
                key={j}
                allowFontScaling={false}
                style={{
                  fontFamily: 'heavy',
                  fontSize: 59 * k,
                  letterSpacing: -3.5 * k,
                  lineHeight: 76 * k,
                  position: j === 14 ? 'relative' : 'absolute',
                  color:
                    j === 14
                      ? i
                        ? green
                        : 'white'
                      : j === 13
                        ? i
                          ? '#94c830'
                          : '#ade5ff'
                        : '#16284a',
                  transform: [
                    { translateX: offset * Math.cos(a) },
                    {
                      translateY:
                        j < 12
                          ? offset * Math.sin(a) + 2 * k
                          : j === 12
                            ? 7 * k
                            : j === 13
                              ? 3 * k
                              : 0,
                    },
                  ],
                }}
              >
                {word}
              </Text>
            )
          })}
        </View>
      ))}
    </View>
  )
})
export function Port({
  progress: p,
  story,
  daily,
  album,
  caseOpen,
}: {
  progress: Progress
  story: () => void
  daily: () => void
  album: () => void
  caseOpen: () => void
}) {
  const { me, open, s } = useApp(),
    { top, bottom, height, k } = useSize()
  const next = Math.min(p.story.length, 11),
    world = Math.floor(next / 3),
    night = world === 3
  const [jump, hop] = useState(0)
  const unlocked = trophies(p).filter(([, , n, goal]) => n >= goal).length
  const small = height < 700
  const size = Math.min(176 * k, (height - top - bottom - 225) * 0.4)
  const chip = {
    ...row,
    gap: 7,
    padding: 5,
    paddingRight: 13,
    backgroundColor: '#fffffffa',
    borderRadius: 36,
    boxShadow: '0 4px 12px #07123520',
  }
  return (
    <View style={{ flex: 1, backgroundColor: '#85ecee' }}>
      <View style={{ ...fill, bottom: 60 }}>
        <Island island={worlds[world]!} night={night} stage={4} roof={s.journey.roof} />
      </View>
      <LinearGradient
        pointerEvents="none"
        colors={['#10315c70', '#15345500', '#15265400', '#0b1a49ee', '#121533']}
        locations={[0, 0.22, 0.49, 0.88, 1]}
        style={fill}
      />
      <View
        style={{
          flex: 1,
          paddingHorizontal: 17,
          paddingTop: top + 4,
          paddingBottom: bottom + 79,
          gap: small ? 7 : 12,
        }}
      >
        <View style={{ ...row, justifyContent: 'space-between' }}>
          <Press label="My game profile" style={chip} onPress={() => open({ page: 'profile' })}>
            <Face p={me} size={39} />
            <View style={{ maxWidth: Math.min(118, 123 * k) }}>
              <T size={14} lines={1} align="left">
                {me.name}
              </T>
              <T size={12} align="left" color="#5943ab">
                {tally(p.story).toLocaleString()} pts
              </T>
            </View>
          </Press>
          <Press label="Achievements" style={{ ...chip, paddingLeft: 9 }} onPress={caseOpen}>
            <Badge size={38} id={unlocked ? 2 : 0} />
            <View>
              <T align="left" size={14}>
                Awards
              </T>
              <T align="left" size={12} color="#655397">
                {unlocked} / 9
              </T>
            </View>
          </Press>
        </View>
        <View style={{ flex: 1, ...center }}>
          <View
            style={{
              position: 'absolute',
              top: 0,
              alignItems: 'center',
              transform: [{ rotate: '-5deg' }],
            }}
          >
            <Wordmark k={k} />
          </View>
          <View
            style={{
              position: 'absolute',
              left: '6%',
              top: '49%',
              transform: [{ rotate: '-16deg' }],
            }}
          >
            <Float lift={8}>
              <Mail s={54 * k} />
            </Float>
          </View>
          <View
            style={{
              position: 'absolute',
              right: '7%',
              top: '34%',
              transform: [{ rotate: '16deg' }],
            }}
          >
            <Float seed={3} lift={9}>
              <Star s={48 * k} />
            </Float>
          </View>
          <View style={{ position: 'absolute', bottom: 0 }}>
            <Press
              label="Wave to Pal"
              onPress={() => {
                feedback()
                hop((n) => n + 1)
              }}
            >
              <Enter key={jump} travel={jump ? -37 : 18}>
                <Float lift={7}>
                  <Courier s={size} face={me.face} gear={me.gear} wear={me.wear} />
                </Float>
                {jump > 0 && <Burst size={size} />}
              </Enter>
            </Press>
          </View>
        </View>
        <View style={{ gap: small ? 8 : 12 }}>
          <View
            style={{
              ...row,
              justifyContent: 'center',
              gap: 7,
              backgroundColor: '#132442c7',
              alignSelf: 'center',
              borderRadius: 24,
              paddingHorizontal: 13,
              paddingVertical: 3,
            }}
          >
            <Emblem name={(['bay', 'koi', 'peak', 'train'] as const)[world]!} size={26} />
            <T size={15} color="white">
              {names[world]} ·{' '}
              {p.story.length === 12 ? 'All delivered' : 'Route ' + (next + 1) + ' / 12'}
            </T>
          </View>
          <Press
            label="Play story"
            onPress={story}
            style={{
              ...row,
              ...center,
              borderRadius: 26,
              height: small ? 53 : 65,
              backgroundColor: green,
              gap: 10,
              boxShadow: '0 5px 0 #79a332, 0 9px 20px #0e173a66',
            }}
          >
            <Play size={24} fill={black} color={black} />
            <T size={23} color={black} space={-0.8}>
              {p.story.length === 12
                ? 'Replay a route'
                : p.story.length
                  ? 'Continue story'
                  : 'Play story'}
            </T>
          </Press>
          <View style={{ ...row, gap: 9, paddingTop: 4 }}>
            <Press
              label="Postcards"
              style={{
                ...row,
                ...center,
                gap: 8,
                flex: 1,
                borderRadius: 22,
                height: small ? 50 : 61,
                backgroundColor: '#ffffffed',
              }}
              onPress={album}
            >
              <Emblem name="atlas" size={30} />
              <View>
                <T size={15} align="left">
                  Postcards
                </T>
                <T size={11} soft align="left" color="#675985">
                  {p.story.length} of 12 letters
                </T>
              </View>
            </Press>
            <Press
              label="Daily Cup"
              style={{
                ...row,
                ...center,
                gap: 8,
                flex: 1,
                borderRadius: 22,
                height: small ? 50 : 61,
                backgroundColor: butter,
              }}
              onPress={daily}
            >
              <Emblem name="cup" size={31} />
              <View>
                <T size={15} align="left">
                  Daily Cup
                </T>
                <T align="left" size={11} soft>
                  {p.today ? 'Best ' + p.today.toLocaleString() : '7 routes · 3 lives'}
                </T>
              </View>
            </Press>
          </View>
        </View>
      </View>
    </View>
  )
}
export function Album({
  progress: p,
  play,
  letter,
}: {
  progress: Progress
  play: (i: number) => void
  letter: (i: number) => void
}) {
  return (
    <ScrollView
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{ gap: 15, paddingBottom: 24 }}
    >
      {names.map((name, i) => (
        <Enter delay={i * 65} key={name}>
          <View style={{ ...surface, padding: 0, overflow: 'hidden' }}>
            <View style={{ height: 116, overflow: 'hidden', backgroundColor: ink }}>
              <View style={{ ...fill, top: -196, bottom: -211 }}>
                <Island island={worlds[i]!} stage={4} roof={i} night={i === 3} />
              </View>
              <LinearGradient
                style={{ ...fill, justifyContent: 'flex-end', padding: 14 }}
                colors={['transparent', '#111433cb']}
              >
                <T align="left" size={11} space={2} color={cream}>
                  ISLAND 0{i + 1}
                </T>
                <T align="left" color="white" size={25}>
                  {name}
                </T>
              </LinearGradient>
            </View>
            <View style={{ paddingHorizontal: 10, paddingBottom: 9 }}>
              {[0, 1, 2].map((j) => {
                const n = 3 * i + j,
                  a = p.story[n],
                  done = a !== undefined,
                  locked = n > p.story.length,
                  shot = done ? shoot(levels[n]!, a) : null
                return (
                  <View key={n} style={{ ...row, opacity: locked ? 0.47 : 1 }}>
                    <Press
                      disabled={locked}
                      label={'Play route ' + (n + 1)}
                      onPress={() => play(n)}
                      style={{
                        ...row,
                        flex: 1,
                        padding: 10,
                        gap: 10,
                        minHeight: 54,
                        borderRadius: 18,
                        backgroundColor: !locked && !done ? green : 'white',
                      }}
                    >
                      <T size={14} color="#7760ac">
                        {String(n + 1).padStart(2, '0')}
                      </T>
                      <View style={{ flex: 1 }}>
                        <T size={15} align="left">
                          {chapters[n]![0]}
                        </T>
                      </View>
                      {shot ? (
                        <>
                          <Star s={24} dim={!shot.stamp} />
                          <T size={14}>{shot.score}</T>
                        </>
                      ) : locked ? (
                        <LockKeyhole size={18} color={ink} />
                      ) : (
                        <Play fill={ink} size={18} color={ink} />
                      )}
                    </Press>
                    {done && (
                      <Press
                        label={'Read letter ' + (n + 1)}
                        onPress={() => letter(n)}
                        style={{ ...center, width: 45, height: 48 }}
                      >
                        <BookOpen size={21} color={ink} />
                      </Press>
                    )}
                  </View>
                )
              })}
            </View>
          </View>
        </Enter>
      ))}
    </ScrollView>
  )
}
function Trophy({ item }: { item: ReturnType<typeof trophies>[number] }) {
  const [title, detail, value, goal, id] = item,
    won = value >= goal,
    frac = Math.min(1, value / goal)
  const spin = useSpring(1, 0, 0)
  return (
    <View style={{ alignItems: 'center', gap: 8 }}>
      <Animated.View
        style={{
          transform: [
            { scale: spin.interpolate({ inputRange: [0, 1], outputRange: [0.72, 1] }) },
            { rotate: spin.interpolate({ inputRange: [0, 1], outputRange: ['-22deg', '0deg'] }) },
          ],
        }}
      >
        <Float>
          <Badge id={id} size={140} />
        </Float>
        {won && <Burst size={140} />}
      </Animated.View>
      <T size={27} space={-1} color={ink}>
        {title}
      </T>
      <T size={14} soft color="#666182">
        {detail}
      </T>
      <View style={{ ...row, gap: 12, alignSelf: 'stretch', paddingHorizontal: 7 }}>
        <View style={{ flex: 1, height: 10, borderRadius: 9, backgroundColor: '#eae7f4' }}>
          <View
            style={{
              width: (frac * 100 + '%') as `${number}%`,
              borderRadius: 10,
              height: 10,
              backgroundColor: won ? '#84ca4d' : '#8661e6',
            }}
          />
        </View>
        <T size={14}>{won ? 'Earned' : value.toLocaleString() + ' / ' + goal.toLocaleString()}</T>
      </View>
    </View>
  )
}
export function Case({ progress }: { progress: Progress }) {
  const items = trophies(progress),
    earned = items.filter(([, , v, g]) => v >= g).length,
    { open } = useApp()
  const [i, pick] = useState(
    Math.max(
      0,
      items.findIndex(([, , v, g]) => v < g),
    ),
  )
  return (
    <ScrollView
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{ gap: 14, paddingBottom: 20 }}
    >
      <View style={{ ...surface, backgroundColor: cream, paddingVertical: 19 }}>
        <Trophy key={i} item={items[i]!} />
      </View>
      <View style={{ ...row, justifyContent: 'space-between' }}>
        <T color="white" size={18}>
          Game collection
        </T>
        <T color={green} size={17}>
          {earned} / 9
        </T>
      </View>
      <View style={{ ...row, flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 9 }}>
        {items.map(([title, , v, g, id], idx) => (
          <Press
            key={title}
            label={title}
            onPress={() => {
              feedback()
              pick(idx)
            }}
            style={{
              width: '31.6%',
              ...center,
              paddingVertical: 8,
              gap: 3,
              borderRadius: 22,
              borderWidth: 2,
              borderColor: i === idx ? green : '#ffffff18',
              backgroundColor: i === idx ? '#ffffff37' : '#ffffff18',
            }}
          >
            <View style={{ opacity: v >= g ? 1 : 0.5 }}>
              <Badge id={id} size={60} />
            </View>
            <T size={12} color="white" lines={1}>
              {title}
            </T>
            <View style={{ position: 'absolute', right: 6, top: 6 }}>
              {v >= g ? (
                <Check size={15} strokeWidth={3} color={green} />
              ) : (
                <LockKeyhole size={13} color="white" />
              )}
            </View>
          </Press>
        ))}
      </View>
      <Press
        label="Open badges"
        onPress={() => open({ page: 'badges' })}
        style={{ ...surface, ...row, padding: 13 }}
      >
        <Award color={ink} />
        <View style={{ flex: 1 }}>
          <T align="left">Walking & island badges</T>
        </View>
        <ChevronRight color={ink} />
      </Press>
    </ScrollView>
  )
}

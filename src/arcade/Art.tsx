import { memo, useRef, useContext, useEffect, type ReactNode } from 'react'
import { Animated, Easing, Pressable, View, Text, StyleSheet, type ViewStyle } from 'react-native'
import Svg, { Circle, Ellipse, G, Path, Rect, Defs, LinearGradient, Stop } from 'react-native-svg'
import { Reduced, native, Paused } from '../Motion'
import { Face } from '../Pal'

import type { Course, Point } from './game'
export const ink = '#173756',
  plum = '#493370',
  peach = '#ff794b',
  butter = '#ffce48',
  cream = '#fff9df',
  mint = '#a6ef7b',
  blue = '#2e6fe4'
export const row: ViewStyle = { flexDirection: 'row', alignItems: 'center' }
export const center: ViewStyle = { alignItems: 'center', justifyContent: 'center' }
export const fill = StyleSheet.absoluteFill
export function T({
  children,
  size = 16,
  color = ink,
  soft = false,
  lines,
  align = 'center',
  space = 0,
}: {
  children: ReactNode
  size?: number
  color?: string
  soft?: boolean
  lines?: number
  align?: 'center' | 'left'
  space?: number
}) {
  return (
    <Text
      numberOfLines={lines}
      allowFontScaling={false}
      selectable={false}
      style={{
        fontFamily: soft ? 'Round' : 'heavy',
        letterSpacing: space,
        fontSize: size,
        textAlign: align,
        color,
        lineHeight: Math.ceil(size * 1.23),
      }}
    >
      {children}
    </Text>
  )
}
export function Tap({
  label,
  on,
  children,
  bg = cream,
  style,
  down = '#153551',
  disabled = false,
}: {
  label: string
  on: () => void
  children: ReactNode
  bg?: string
  down?: string
  style?: ViewStyle
  disabled?: boolean
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      disabled={disabled}
      onPress={on}
      style={({ pressed }) => [
        {
          backgroundColor: down,
          borderRadius: 24,
          paddingBottom: pressed ? 0 : 4,
          marginTop: pressed ? 4 : 0,
          opacity: disabled ? 0.56 : 1,
        },
        style?.flex ? { flex: style.flex } : {},
      ]}
    >
      <View
        style={{
          ...row,
          ...center,
          borderRadius: 23,
          minHeight: 46,
          borderWidth: 2.4,
          borderColor: ink,
          paddingHorizontal: 14,
          gap: 7,
          backgroundColor: bg,
          ...style,
          flex: undefined,
        }}
      >
        {children}
      </View>
    </Pressable>
  )
}
export function Mail({ s = 48 }: { s?: number }) {
  return (
    <Svg width={s} height={s} viewBox="0 0 60 60">
      <G transform="rotate(-10 30 30)" strokeLinejoin="round">
        <Rect x="5" y="14" rx="7" width="50" height="38" fill="#16649a" opacity=".3" />
        <Rect
          x="4"
          y="10"
          rx="6"
          width="52"
          height="38"
          fill={cream}
          stroke={ink}
          strokeWidth="3.5"
        />
        <Path d="M7 44L26 27H34L53 44Z" fill="#ffd8a7" stroke="#e0a268" strokeWidth="2" />
        <Path d="M6 14L26 30Q30 33 34 30L54 14" fill="white" stroke={ink} strokeWidth="3" />
        <Circle cx="30" cy="30" r="8" fill="#ff674d" stroke="#ac3730" strokeWidth="2" />
        <Path
          d="M26 29Q27 25 31 26"
          stroke="white"
          strokeWidth="2"
          fill="none"
          strokeLinecap="round"
        />
      </G>
    </Svg>
  )
}
export function Star({ s = 40, dim = false }: { s?: number; dim?: boolean }) {
  return (
    <Svg width={s} height={s} viewBox="0 0 60 60">
      <Path
        d="M25 9Q30 -1 35 9L41 20L53 22Q61 23 55 31L46 40L48 51Q49 59 40 55L30 49L19 55Q10 59 12 50L14 39L5 30Q-1 23 8 21L20 19Z"
        stroke={dim ? '#9ea7ab' : '#ad5922'}
        strokeWidth="3"
        fill={dim ? '#d1d6ce' : butter}
      />
      <Path
        d="M11 27L22 25L29 12"
        stroke="white"
        strokeWidth="4"
        strokeLinecap="round"
        fill="none"
      />
      <Path d="M25 31v4m10 -4v4" stroke={ink} strokeWidth="4" strokeLinecap="round" />
    </Svg>
  )
}
export const Courier = memo(function Courier({
  s,
  face,
  gear = -1,
  wear = -1,
}: {
  s: number
  face: number
  gear?: number
  wear?: number
}) {
  return (
    <View style={{ width: s, height: s }}>
      <Svg width={s} height={s} viewBox="0 0 120 120" style={fill}>
        <Ellipse cx="60" cy="94" rx="55" ry="21" fill="#0c4263" opacity=".34" />
        <Ellipse cx="60" cy="84" rx="53" ry="23" stroke={ink} strokeWidth="4" fill="#e94b36" />
      </Svg>
      <View style={{ position: 'absolute', top: -s * 0.085, left: s * 0.045 }}>
        <Face p={{ face, wear }} gear={gear} size={s * 0.91} />
      </View>
      <Svg width={s} height={s} viewBox="0 0 120 120" style={fill}>
        <Path
          d="M8 77C28 92 94 94 112 77Q118 89 106 100C88 116 31 114 13 99Q3 90 8 77Z"
          fill="#ff5c44"
          stroke={ink}
          strokeWidth="4"
        />
        <Path d="M11 89Q57 111 110 89C108 113 19 117 11 89" fill="#d93748" />
        <Path d="M26 87L42 90L40 108L20 102ZM78 90L94 87L99 102L80 108" fill={cream} />
        <Path d="M49 94L72 94" stroke="#ffbd92" strokeWidth="4" strokeLinecap="round" />
        {[26, 94].map((x) => (
          <G key={x} x={x} y={78}>
            <Ellipse rx={10} ry={9} fill="#ffbe7a" stroke={ink} strokeWidth={3} />
            <Path d="M-4 3v4M2 3v4" stroke="#b7694a" strokeWidth="2" />
          </G>
        ))}
      </Svg>
    </View>
  )
})
const water = [
  ['#40c5c3', '#1d9dc7', '#187fa7'],
  ['#55cfca', '#188dab', '#056c92'],
  ['#82cbe9', '#4d90ce', '#2a68aa'],
  ['#53459e', '#29336b', '#221f58'],
]
export function Pin({
  p,
  s,
  k,
  children,
}: {
  p: Point
  s: number
  k: number
  children: ReactNode
}) {
  return (
    <View
      style={{
        position: 'absolute',
        left: (p.x - s / 2) * k,
        top: (p.y - s / 2) * k,
        width: s * k,
        height: s * k,
        ...center,
      }}
    >
      {children}
    </View>
  )
}
export const Pond = memo(function Pond({ l, k }: { l: Course; k: number }) {
  const [a, b, c] = water[l.island]!,
    dark = l.island === 3
  return (
    <Svg width={340 * k} height={480 * k} viewBox="0 0 340 480" style={fill}>
      <Defs>
        <LinearGradient id="sea" x1="0%" y1="0%" x2="35%" y2="100%">
          <Stop offset="0" stopColor={a} />
          <Stop offset=".66" stopColor={b} />
          <Stop offset="1" stopColor={c} />
        </LinearGradient>
      </Defs>
      <Rect width={340} height={480} fill="url(#sea)" />
      {[0, 1, 2, 3].map((i) => (
        <Path
          key={i}
          d={`M-5 ${i * 134 + 15}q73 -46 173 11t184 4v52q-65 30 -182 -16t-180 0Z`}
          fill="#fff"
          opacity=".055"
        />
      ))}
      {Array.from({ length: 67 }, (_, i) => (
        <G key={i} x={(i * 71 + 17) % 326} y={(i * 139 + 31) % 473} opacity={0.1 + (i % 4) * 0.055}>
          {i % 3 ? (
            <Path
              d="M-6 0q4 4 9 0t10 0"
              stroke="white"
              strokeWidth="2.3"
              fill="none"
              strokeLinecap="round"
            />
          ) : (
            <Circle r={(i % 4) + 1.5} fill="none" stroke="white" strokeWidth="1.5" />
          )}
        </G>
      ))}
      {l.pads.map((p, i) => (
        <G key={i} x={p.x} y={p.y}>
          <Circle cy={4} r={33} fill="#124574" opacity=".4" />
          <Circle r={32} fill="none" stroke="#fff" opacity=".6" strokeWidth={2} />
          <Path
            d="M0 0L21 -20A29 29 0 1 0 28 -6Z"
            fill="#7ce175"
            stroke="#116052"
            strokeWidth="3"
          />
          <Path
            d="M-23 -4Q-18 -23 3 -23"
            stroke="#d5ff80"
            fill="none"
            strokeWidth="4"
            strokeLinecap="round"
          />
          {[0, 60, 120, 180, 240, 300].map((n) => (
            <Ellipse
              key={n}
              transform={`rotate(${n})`}
              cy={-9}
              rx={6}
              ry={10}
              fill="#ffc5da"
              stroke="#df679c"
              strokeWidth={1.4}
            />
          ))}
          <Circle r={7} fill={butter} stroke="#973850" strokeWidth="2" />
        </G>
      ))}
      <Rect
        x="4"
        y="4"
        width="332"
        height="472"
        rx="22"
        stroke="#0b3656"
        opacity=".3"
        strokeWidth="8"
        fill="none"
      />
      <Rect
        x="6"
        y="6"
        width="328"
        height="468"
        rx="20"
        stroke={dark ? '#ffafdf' : '#e9ffea'}
        strokeWidth="3"
        strokeDasharray="9 8"
        opacity=".8"
        fill="none"
      />
    </Svg>
  )
})

// One clock drives all four fish. They travel below the playable surface.
export const Shoal = memo(function Shoal({ k, night }: { k: number; night: boolean }) {
  const reduced = useContext(Reduced),
    paused = useContext(Paused),
    v = useRef(new Animated.Value(0)).current
  useEffect(() => {
    if (reduced || paused) return
    const swim = Animated.loop(
      Animated.timing(v, {
        toValue: 1,
        duration: 17600,
        easing: Easing.linear,
        isInteraction: false,
        useNativeDriver: native,
      }),
    )
    swim.start()
    return () => swim.stop()
  }, [reduced, paused, v])
  return (
    <View pointerEvents="none" style={fill}>
      {[0, 1, 2, 3].map((i) => {
        const color = night ? '#afaaff' : '#005479',
          dir = i % 2 ? 1 : -1
        const offset = Animated.modulo(Animated.add(v, [0.24, 0.69, 0.76, 0.19][i]!), 1)
        return (
          <Animated.View
            key={i}
            style={{
              position: 'absolute',
              left: 140 * k,
              top: [67, 156, 265, 355][i]! * k,
              opacity: 0.23,
              transform: [
                {
                  translateX: offset.interpolate({
                    inputRange: [0, 1],
                    outputRange: [-218 * dir * k, 218 * dir * k],
                  }),
                },
                {
                  translateY: offset.interpolate({
                    inputRange: [0, 0.22, 0.5, 0.72, 1],
                    outputRange: [0, 21, -14, 16, 0],
                  }),
                },
                {
                  rotate: offset.interpolate({
                    inputRange: [0, 0.22, 0.5, 0.72, 1],
                    outputRange: ['15deg', '0deg', '-13deg', '12deg', '0deg'],
                  }),
                },
                { scaleX: dir },
              ],
            }}
          >
            <Svg width={63 * k} height={44 * k} viewBox="0 0 63 44">
              <Path
                fill={color}
                d="M13 14Q23 6 47 12Q59 19 47 25Q23 31 13 21L2 30Q-1 20 2 7ZM24 12L20 4Q31 4 36 11M24 25L20 34Q30 34 34 25"
              />
              <Path fill={color} d="M33 36Q49 26 61 35Q49 45 33 39L27 43V31Z" />
            </Svg>
          </Animated.View>
        )
      })}
    </View>
  )
})

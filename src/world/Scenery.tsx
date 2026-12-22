import { Landmark, special } from './Landmarks'
import { memo, useContext, useEffect, useRef } from 'react'
import { Animated, View, Easing } from 'react-native'
import Svg, { Path, G, Ellipse, Rect, Circle, Defs, Use } from 'react-native-svg'
import { Paused, Reduced, native } from '../Motion'
import { guide } from './guide'
type Theme = ReturnType<typeof guide>
const shadow = '#16475a',
  cream = '#fff2cd',
  wood = '#874a39'
export function House({ theme: t, stop, night }: { theme: Theme; stop: number; night: boolean }) {
  const name = t.stops[stop]![0]
  if (special.test(name)) return <Landmark name={name} night={night} />
  const cafe = /Bar|Café|Tea|Alley|Bakery|Hut|Market|Cart|Kitchen|Matcha|Shack/.test(name)
  const tower = /Clock|Station|Tower|Observatory|Light/.test(name)
  const shrine = /Temple|Pagoda|Shrine|Lantern/.test(name)
  const high = t.biome === 9
  const floors = high && !cafe ? 1 + (stop % 2) : 1
  const roof = cafe ? '#e5503e' : t.roof
  const glass = night ? '#ffdc76' : '#699aad'
  return (
    <G>
      <Path d="M-103 -4L-16 -42 126 -7 33 41Z" fill={shadow} opacity={0.22} />
      <Path d="M-99 -22L0 -55 98 -22V-7L0 34 -99 -6Z" fill="#ae906a" />
      <Path d="M-99 -22L0 -57 98 -22 0 19Z" fill={cream} />
      {Array.from({ length: floors }, (_, i) => (
        <G key={i} y={-i * 46}>
          <Path d="M-78 -80L3 -52V6L-78 -23Z" fill={t.wall} />
          <Path d="M3 -52L77 -80V-23L3 6Z" fill={high ? '#313661' : '#b97554'} />
          <Path d="M-78 -78L3 -50 77 -78V-66L3 -38 -78 -66Z" fill={shadow} opacity={0.24} />
          {[-66, -40, -14, 15, 37, 59].map((x, k) => (
            <G
              key={k}
              transform={`translate(${x} ${-34 - Math.abs(x) * 0.36}) skewY(${x < 0 ? 19 : -19})`}
            >
              <Rect
                x={-6}
                width={14}
                height={k === 1 && !i ? 26 : 18}
                rx={2}
                fill={k === 1 && !i ? wood : glass}
                stroke={cream}
                strokeWidth={2.5}
              />
              <Path d="M-4 7H6M1 1V17" stroke={cream} strokeWidth={1.5} />
            </G>
          ))}
          <Path d="M-89 -87L0 -56 89 -87V-78L0 -44 -89 -78Z" fill={high ? '#45ffee' : wood} />
          <Path d="M-89 -87L0 -120 89 -87 0 -55Z" fill={roof} />
        </G>
      ))}
      <G y={-(floors - 1) * 46}>
        <Path d="M-89 -87L-6 -137 45 -116 0 -55Z" fill={roof} />
        <Path d="M0 -55L45 -116 89 -87Z" fill="#201648" opacity={0.22} />
        <Path
          d="M-85 -88L-6 -137 45 -116M-87 -85L0 -54 88 -86"
          stroke={high ? '#ff81bd' : '#fff0bc'}
          strokeWidth={5}
          fill="none"
          strokeLinejoin="round"
        />
        {high && (
          <G>
            <Rect
              x={-39}
              y={-138}
              width={82}
              height={42}
              rx={6}
              fill="#293055"
              stroke="#ff619a"
              strokeWidth={4}
            />
            <Path
              d="M-27 -108L-16 -128 -6 -108 5 -128 16 -108 27 -128"
              stroke="#98fff1"
              strokeWidth={5}
              fill="none"
            />
            <Path d="M38 -130V-186" stroke="#45496d" strokeWidth={5} />
            <Circle cx={38} cy={-185} r={6} fill="#ff5485" />
          </G>
        )}
        {tower && (
          <G x={6} y={-99}>
            <Path d="M-28 -65H29V7L-3 20 -28 9Z" fill={cream} />
            <Path d="M6 -60H29V7L6 16Z" fill="#ce865c" />
            <Path d="M-39 -60L0 -99 39 -60 0 -52Z" fill={roof} />
            <Path d="M0 -99L39 -60 0 -52Z" fill={shadow} opacity={0.27} />
            <Path d="M0 -99V-127" stroke={wood} strokeWidth={3} />
            <Path d="M1 -127Q15 -133 34 -121L1 -112Z" fill="#f24d40" />
            <Circle cx={-9} cy={-30} r={15} fill="white" stroke={wood} strokeWidth={3} />
            <Path d="M-9 -41V-30L-1 -26" fill="none" stroke={wood} strokeWidth={3} />
          </G>
        )}
        {shrine &&
          [0, 1, 2].map((i) => (
            <G key={i} transform={`translate(0 ${-90 - 40 * i}) scale(${1 - 0.15 * i})`}>
              <Rect x={-38} y={-40} width={76} height={42} fill="#d74737" />
              <Path
                d="M-28 -11V-33M-9 -11V-33M9 -11V-33M28 -11V-33"
                stroke={cream}
                strokeWidth={10}
              />
              <Path
                d="M-69 -53Q-34 -42 0 -81Q33 -41 69 -53Q57 -24 0 -27Q-51 -24 -69 -53Z"
                fill="#304053"
                stroke="#ffbc66"
                strokeWidth={3}
              />
            </G>
          ))}
        {cafe && (
          <G transform="translate(-77 -67) skewY(19)">
            {Array.from({ length: 8 }, (_, j) => (
              <Path key={j} d={`M${10 * j} 0h10l-5 20q-5 10 -10 0Z`} fill={j % 2 ? cream : roof} />
            ))}
          </G>
        )}
      </G>
    </G>
  )
}

export const Block = memo(function Block({
  island,
  id,
  night,
}: {
  island: number
  id: number
  night: boolean
}) {
  const t = guide(island)
  const city = t.biome === 9
  const key = 'e' + island + '-' + id + '-' + Number(night)
  const lawn = night ? (city ? '#242446' : '#335765') : t.lawn
  const water = id >= 6 && id <= 8
  const rail = city && water
  const shift = (id * 13 + island * 23) % 32
  const tree = key + 'tree'
  return (
    <Svg width={360} height={400} viewBox="0 0 360 400">
      <Defs>
        <G id={tree}>
          <Ellipse cy={-3} cx={8} rx={34} ry={13} fill={shadow} opacity={0.24} />
          <Path d="M-4 0L-6 -44H6L4 0Z" fill={wood} />
          <Path d="M-1 -13L-15 -31M2 -18L13 -38" stroke={wood} strokeWidth={4} />
          {t.biome === 5 ? (
            <Path
              d="M-33 -22L-16 -50H-26L0 -108 26 -50H16L33 -22Z"
              fill={t.shade}
              stroke="white"
              strokeWidth={7}
            />
          ) : (
            <>
              <Path
                d="M-22 -25C-57 -38 -31 -73 -22 -75C-20 -111 25 -111 29 -70C60 -42 30 -11 8 -26Q-9 -14 -22 -25Z"
                fill={t.shade}
              />
              <Circle cx={-11} cy={-58} r={29} fill={t.leaf} />
              <Circle cy={-79} r={24} fill={t.leaf} />
              <Circle cy={-62} cx={17} r={21} fill={t.leaf} />
              <Path
                d="M-23 -65Q-23 -81 -11 -84M-8 -58l5 -3"
                stroke="#fff9c5"
                strokeWidth={8}
                strokeLinecap="round"
                opacity={0.46}
                fill="none"
              />
            </>
          )}
        </G>
      </Defs>
      <Rect width={360} height={400} fill={lawn} />
      <Path
        d="M12 35Q65 1 127 20T191 106Q172 204 65 194T12 35M281 285Q343 249 350 335T248 393Q222 319 281 285Z"
        fill={t.shade}
        opacity={0.2}
      />
      {Array.from({ length: 14 }, (_, i) => (
        <G key={i} x={14 + ((i * 89 + shift) % 320)} y={30 + ((i * 47 + shift) % 320)}>
          <Path d="M-9 -5L0 1 3 -8 6 0 13 -3 7 6 -5 4Z" fill={t.shade} opacity={0.55} />
          {i % 2 === 0 && <Circle r={4} fill={i % 4 ? cream : '#ff9147'} />}
        </G>
      ))}
      {water && (
        <>
          <Path
            d="M-50 350H0C90 350 90 314 180 346S280 350 360 350H410"
            fill="none"
            stroke={rail ? '#403550' : cream}
            strokeWidth={93}
          />
          <Path
            d="M-50 350H0C90 350 90 314 180 346S280 350 360 350H410"
            fill="none"
            stroke={rail ? '#655a80' : night ? '#296097' : '#55c8dc'}
            strokeWidth={80}
          />
          <Path
            d="M-50 350H0C90 350 90 314 180 346S280 350 360 350H410"
            fill="none"
            stroke={rail ? '#adaac3' : '#acf4fa'}
            strokeDasharray={rail ? '6 9' : '34 61'}
            strokeWidth={rail ? 46 : 4}
          />
        </>
      )}
      {['M0 250H360', 'M220 0V400'].map((d) => (
        <G key={d}>
          <Path d={d} stroke={night ? '#636281' : city ? '#c3c9de' : '#f9e1b7'} strokeWidth={54} />
          <Path d={d} stroke={night ? '#79789a' : city ? '#eeeaff' : '#fff1ce'} strokeWidth={42} />
          <Path
            d={d}
            stroke={night ? '#9798c4' : '#ebc79a'}
            strokeWidth={3}
            strokeDasharray="6 16"
          />
        </G>
      ))}
      <Circle
        cx={220}
        cy={250}
        r={42}
        fill={night ? '#8786ac' : '#fff6d6'}
        stroke={night ? '#606480' : '#efc389'}
        strokeWidth={5}
      />
      {water && (
        <G>
          <Path d="M220 302V397" stroke={wood} strokeWidth={72} />
          <Path d="M220 304V397" stroke="#e89d55" strokeWidth={64} strokeDasharray="8 2" />
          <Path d="M185 301V394M255 301V394" stroke="#c74638" strokeWidth={7} />
          <Path
            d="M185 301V394M255 301V394"
            stroke={cream}
            strokeWidth={10}
            strokeDasharray="5 24"
          />
        </G>
      )}
      <Use href={'#' + tree} transform="translate(48 108) scale(.8)" />
      <G
        transform={`translate(112 200) scale(${city || t.biome === 8 || id === 7 ? 0.85 : 0.74 + (id % 3) * 0.07})`}
      >
        <House theme={t} stop={id} night={night} />
      </G>
      {!water && <Use href={'#' + tree} transform="translate(104 383) scale(1.06)" />}
      <Use href={'#' + tree} transform={`translate(299 ${112 + shift}) scale(1.1)`} />
      <Use href={'#' + tree} transform="translate(328 190) scale(.76)" />
      <Use href={'#' + tree} transform="translate(34 216) scale(.63)" />
      {t.biome === 8 && (
        <G>
          {[10, 43, 83, 119, 150].map((x, i) => (
            <G key={x} x={x} y={306 + (i % 2) * 13}>
              <Path d="M0 0V-32" stroke="#304053" strokeWidth={4} />
              <Path d="M-11 -24H11L4 -34H-4Z" fill="#374758" />
              <Rect
                x={-7}
                y={-24}
                width={14}
                height={14}
                rx={2}
                fill="#ffbc58"
                stroke="#8a4c46"
                strokeWidth={2}
              />
            </G>
          ))}
        </G>
      )}
      {t.biome === 9 && (
        <G>
          <Rect
            x={264}
            y={286}
            width={70}
            height={29}
            rx={5}
            fill="#293351"
            stroke="#63fce4"
            strokeWidth={4}
          />
          <Path
            d="M276 300H314M306 294L318 300 306 306"
            stroke="#fff2a3"
            strokeWidth={4}
            fill="none"
          />
        </G>
      )}
      <G transform={`translate(${id % 2 ? 145 : 83} 93) rotate(-15)`}>
        {[0, 1, 2].map((i) => (
          <G key={i} x={i * 13}>
            <Circle r={6} fill={i % 2 ? '#fff7e1' : '#ff9265'} />
            <Circle r={2} fill="#f6b354" />
          </G>
        ))}
      </G>
      <G x={300} y={212}>
        <Ellipse rx={17} ry={6} opacity={0.23} fill={shadow} />
        <Path d="M0 0V-48H-20" stroke="#3a4652" strokeWidth={5} fill="none" />
        <Rect
          x={-32}
          y={-46}
          width={20}
          height={27}
          rx={9}
          fill={t.biome === 8 ? '#ff6251' : '#ffb458'}
          stroke="#663f48"
          strokeWidth={3}
        />
        <Path d="M-22 -42V-27" stroke={cream} strokeWidth={7} />
        {night && <Circle cx={-22} cy={-34} r={31} fill="#ffdb70" opacity={0.26} />}
      </G>
      {night && <Rect width={360} height={400} fill="#171c59" opacity={0.22} />}
    </Svg>
  )
})

// A single clock drives the visible effects. Static blocks never re-render per frame.
export function useWeather() {
  const reduced = useContext(Reduced),
    paused = useContext(Paused)
  const clock = useRef(new Animated.Value(0)).current
  useEffect(() => {
    if (reduced || paused) return
    const loop = Animated.loop(
      Animated.timing(clock, {
        toValue: 1,
        duration: 11700,
        easing: Easing.linear,
        useNativeDriver: native,
        isInteraction: false,
      }),
    )
    loop.start()
    return () => loop.stop()
  }, [clock, paused, reduced])
  return clock
}
export function Current({ island, clock }: { island: number; clock: Animated.Value }) {
  const { biome } = guide(island)
  const train = biome === 9
  const still = useContext(Reduced)
  const x = clock.interpolate({
    inputRange: [0, 0.37, 0.55, 1],
    outputRange: train ? [-860, -114, -114, 760] : [-460, -65, 80, 495],
  })
  const y = clock.interpolate({
    inputRange: [0, 0.2, 0.4, 0.6, 0.8, 1],
    outputRange: [0, -13, 11, -13, 13, 0],
  })
  return (
    <Animated.View
      pointerEvents="none"
      style={{
        position: 'absolute',
        top: train ? 64 : 73,
        left: 0,
        transform: [{ translateX: still ? (train ? -146 : 36) : x }, { translateY: y }],
      }}
    >
      {train ? (
        <Svg width={254} height={54}>
          {[0, 1, 2].map((i) => (
            <G x={85 * i} key={i}>
              <Rect y={3} width={83} height={46} rx={11} fill="#152345" />
              <Rect width={83} height={42} rx={10} fill="#fff2d3" />
              <Path d="M5 18H78" stroke="#4d5180" strokeWidth={13} strokeDasharray="11 4" />
              <Path d="M0 32H83" stroke="#f55d71" strokeWidth={6} />
            </G>
          ))}
        </Svg>
      ) : biome === 8 ? (
        <Svg width={96} height={46}>
          {[0, 1].map((i) => (
            <G key={i} x={i * 27} y={6 + 20 * i}>
              <Path
                d="M3 0Q22 -9 42 2Q64 15 41 17Q26 18 17 7L0 14Z"
                fill={i ? '#ff783b' : '#fff4d9'}
              />
              <Circle cx={34} cy={8} r={6} fill={i ? '#fff4d9' : '#f8583a'} />
              <Circle cx={45} cy={10} r={2} />
            </G>
          ))}
        </Svg>
      ) : (
        <Svg width={112} height={67}>
          <Path d="M0 55H70M13 63H91" stroke="#cff8ff" strokeWidth={3} />
          <Path d="M28 44H102L90 58H41Z" fill="#a44a34" />
          <Path d="M65 45V1" stroke="#503b33" strokeWidth={4} />
          <Path d="M69 4L96 39H69Z" fill="#ff8050" />
          <Path d="M60 10L36 39H60Z" fill="#fff6d2" />
        </Svg>
      )}
    </Animated.View>
  )
}
export function Weather({
  island,
  clock,
  night,
}: {
  island: number
  clock: Animated.Value
  night: boolean
}) {
  const { biome } = guide(island)
  return (
    <View pointerEvents="none" style={{ position: 'absolute', inset: 0, overflow: 'hidden' }}>
      {[0, 1, 2].map((i) => {
        const phase = Animated.modulo(Animated.add(clock, i / 3), 1)
        return (
          <Animated.View
            key={i}
            style={{
              position: 'absolute',
              top: -180,
              left: i * 90,
              opacity: phase.interpolate({
                inputRange: [0, 0.15, 0.8, 1],
                outputRange: [0, 1, 1, 0],
              }),
              transform: [
                { translateY: Animated.multiply(phase, 1150) },
                {
                  translateX: phase.interpolate({
                    inputRange: [0, 0.3, 0.7, 1],
                    outputRange: [-25, 38, -8, 82],
                  }),
                },
              ],
            }}
          >
            <Svg width={190} height={190}>
              {[0, 1, 2, 3, 4].map((k) => (
                <G key={k} x={14 + ((k * 67) % 147)} y={15 + ((k * 43) % 148)}>
                  {biome === 9 ? (
                    <Path d="M5 -11L0 9" stroke="#daeafe" opacity={0.72} strokeWidth={2} />
                  ) : biome === 8 || biome === 4 ? (
                    <Path
                      d="M-7 -4Q5 -9 6 5Q-5 8 -7 -4"
                      fill={biome === 4 ? '#d9772d' : '#ffe1ed'}
                    />
                  ) : (
                    <Circle r={night ? 3 : 2} fill={night ? '#fff5a4' : 'white'} opacity={0.88} />
                  )}
                </G>
              ))}
            </Svg>
          </Animated.View>
        )
      })}
    </View>
  )
}

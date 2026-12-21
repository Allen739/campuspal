import { District } from './Districts'
import { memo, useContext, useEffect, useRef } from 'react'
import { Animated, Easing, View } from 'react-native'
import Svg, {
  Circle,
  Defs,
  Ellipse,
  G,
  LinearGradient,
  Path,
  Rect,
  Stop,
  Use,
} from 'react-native-svg'
import { destination, roofs } from './journey'
import { Paused, Reduced, native } from './Motion'

// World coordinates match the campus camera. The two interactive buildings stay
// anchored while the shoreline, vegetation and paths vary around them.
const palettes = [
  ['#6edce6', '#93edf0', '#a9df76', '#54b764', '#218564', '#f57050'],
  ['#59b9b8', '#a1dfc9', '#a7d885', '#61c68d', '#20786a', '#ed9951'],
  ['#54cdeb', '#7cf4ee', '#ffddb0', '#fc928a', '#db5a79', '#a25dec'],
  ['#83bdcd', '#aadfcf', '#ffce75', '#ff9246', '#bd5642', '#c85442'],
  ['#83b1ed', '#99dcfa', '#f4fbff', '#81becd', '#438099', '#7581e6'],
  ['#97b9fc', '#dbd3ff', '#fffaff', '#ffbeda', '#c582cc', '#fe748c'],
  ['#6861ab', '#9891e2', '#ccacef', '#9675da', '#624ba5', '#f76caa'],
] as const

function Cottage({ roof, light }: { roof: number; light: string }) {
  const paint = roofs[roof]
  return (
    <G strokeLinejoin="round">
      <Ellipse cy={2} rx={49} ry={13} fill="#194741" opacity={0.18} />
      <Path d="M-39 -46H36V-2Q6 7 -39 -3Z" fill="#df9866" />
      <Rect x={-38} y={-46} width={73} height={39} rx={4} fill="#ffedcb" />
      <Path d="M-39 -45H36V-30L-39 -36Z" fill="#f4cea0" />
      <Path d="M-30 -50V-78H-19V-50" fill="#a65343" />
      <Rect x={-33} y={-80} width={17} height={6} rx={2} fill="#ffd1ad" />
      <Path
        d="M-46 -41L-29 -70Q-25 -76 -17 -76H20Q26 -76 29 -70L46 -41Z"
        fill={paint}
        stroke={paint}
        strokeWidth={5}
      />
      <Path
        d="M-42 -47H41M-38 -55H37M-33 -63H32M-46 -40H46"
        stroke="#531c32"
        strokeWidth={4}
        opacity={0.18}
        strokeLinecap="round"
      />
      <Path d="M-24 -73H20" stroke="white" strokeWidth={4} strokeLinecap="round" opacity={0.45} />
      <Path d="M-20 -6V-43L0 -64L19 -43V-6Z" fill="#fff6dc" />
      <Path
        d="M-23 -41L0 -65L23 -41"
        fill="none"
        stroke="#884653"
        strokeWidth={6}
        strokeLinecap="round"
      />
      <Path d="M-10 -4V-23A10 10 0 0 1 10 -23V-4" fill="#965848" />
      <Circle cy={-44} r={6} fill={light} stroke="#a4554a" strokeWidth={3} />
      <Circle cx={5} cy={-14} r={2} fill="#ffe071" />
      <Path d="M-14 -3H14M-17 2H17" stroke="#ffe8b7" strokeWidth={4} strokeLinecap="round" />
      {[-28, 28].map((x) => (
        <G key={x}>
          <Rect
            x={x - 5}
            y={-27}
            width={10}
            height={14}
            rx={4}
            stroke="#bd7956"
            strokeWidth={2}
            fill={light}
          />
          <Path d={'M' + x + ' -26v12m-5 -7h10'} stroke="#fff6db" strokeWidth={1.5} />
        </G>
      ))}
    </G>
  )
}
function Beacon({ biome, lit, accent }: { biome: number; lit: boolean; accent: string }) {
  const mill = biome === 2 || biome === 4
  return (
    <G strokeLinejoin="round">
      <Ellipse rx={43} ry={12} fill="#173437" opacity={0.16} />
      {biome === 6 ? (
        <G>
          <Path d="M-30 -48L-10 -17H10L30 -48" stroke="#966557" strokeWidth={3} fill="none" />
          <Rect x={-16} y={-21} width={32} height={21} rx={5} fill="#ce8253" />
          <Path d="M-16 -16H16" stroke="#ffd68a" strokeWidth={6} />
          <Circle cy={-80} r={49} fill={accent} />
          <Ellipse cy={-80} rx={32} ry={49} fill="#fff5cd" />
          <Ellipse cy={-80} rx={14} ry={49} fill="#ffac47" />
        </G>
      ) : biome === 7 || biome === 3 ? (
        <G>
          <Path d="M-6 0Q-55 -4 -58 -49Q-18 -48 -6 0M6 0Q55 -4 58 -49Q18 -48 6 0" fill="#389988" />
          {Array.from({ length: 8 }, (_, i) => (
            <Ellipse
              key={i}
              cy={-95}
              rx={17}
              ry={30}
              rotation={i * 45}
              origin="0,-69"
              fill={i % 2 ? accent : '#fff1fa'}
            />
          ))}
          <Circle cy={-69} r={23} fill={lit ? '#ffea6e' : '#ffb169'} />
          <Path
            d="M-10 -73v5M10 -73v5M-3 -64q3 4 6 0"
            stroke="#833e47"
            strokeLinecap="round"
            strokeWidth={3}
            fill="none"
          />
        </G>
      ) : (
        <G>
          <Path d="M-30 -2L-17 -85H17L30 -2Q0 11 -30 -2" fill="#fff7de" />
          <Path
            d="M-25 -29Q0 -20 25 -29L23 -47Q0 -39 -23 -47ZM-20 -63Q0 -57 20 -63L18 -81H-18Z"
            fill={accent}
          />
          <Path d="M-7 3V-11A7 7 0 0 1 7 -11V3" fill="#975348" />
          <Path d="M5 -84H17L30 -2L14 2Z" fill="#7a3948" opacity={0.14} />
          <Rect
            x={-17}
            y={-110}
            width={34}
            height={27}
            rx={3}
            fill={lit ? '#ffed78' : '#78d5eb'}
            stroke="#544256"
            strokeWidth={4}
          />
          <Path
            d="M-6 -109V-84M6 -109V-84M-25 -82H25M0 -119V-139"
            stroke="#544256"
            strokeWidth={4}
            strokeLinecap="round"
          />
          <Path d="M0 -139L26 -132L0 -126Z" fill={accent} />
          <Path d="M-24 -111Q0 -145 24 -111Z" fill={accent} stroke={accent} strokeWidth={4} />
          {mill && (
            <G y={-70} rotation={23}>
              {[0, 90, 180, 270].map((r) => (
                <Path
                  key={r}
                  rotation={r}
                  d="M0 0V-58H16L7 -17H0"
                  fill="#fff5ce"
                  stroke="#a86b49"
                  strokeWidth={3}
                />
              ))}
              <Circle r={9} fill="#ed9f60" />
            </G>
          )}
        </G>
      )}
      {lit && <Circle cy={-94} r={38} fill="#fff788" opacity={0.22} />}
    </G>
  )
}
function Grove({ biome, leaf, shade }: { biome: number; leaf: string; shade: string }) {
  const pine = biome === 5,
    baobab = biome === 1
  return (
    <G>
      <Ellipse rx={28} ry={8} fill="#214730" opacity={0.15} />
      <Path
        d={
          baobab
            ? 'M-19 0Q-10 -5 -10 -25L-24 -47L-7 -36L0 -56L6 -36L22 -48L11 -26Q11 -3 19 0Q0 6 -19 0'
            : 'M-6 0L-3 -53H3L6 0Z'
        }
        fill="#a86540"
      />
      {baobab && (
        <Path
          d="M-9 -1Q-6 -11 -7 -26M-2 -6V-19"
          stroke="#d9965d"
          strokeWidth={3}
          strokeLinecap="round"
        />
      )}
      {pine ? (
        <G>
          {[0, -21, -39].map((y, i) => (
            <G key={y} y={y} scale={1 - i * 0.16}>
              <Path d="M0 -66L32 -17Q8 -5 -32 -17Z" fill={shade} />
              <Path d="M0 -66L27 -26Q8 -18 -27 -26Z" fill={leaf} />
              <Path d="M0 -67L22 -33Q10 -38 4 -30Q0 -38 -8 -33L-22 -33Z" fill="white" />
            </G>
          ))}
        </G>
      ) : (
        <G y={baobab ? -22 : 0}>
          {[-19, 18, 0].map((x, i) => (
            <G key={x} x={x} y={i === 2 ? -56 : -39}>
              <Ellipse rx={23} ry={baobab ? 13 : 23} fill={shade} />
              <Ellipse cx={-3} cy={-6} rx={22} ry={baobab ? 11 : 21} fill={leaf} />
              <Path
                d="M-16 -10Q-10 -16 -3 -15"
                fill="none"
                stroke="#ffffbb"
                opacity={0.52}
                strokeWidth={4}
                strokeLinecap="round"
              />
              {biome === 4 && <Circle cx={4} r={5} fill="#e84f33" />}
            </G>
          ))}
        </G>
      )}
    </G>
  )
}
type SceneProps = { island: number; night: boolean; roof: number; stage: number }
const Scene = memo(function Scene({ island, night, roof, stage }: SceneProps) {
  const { biome } = destination(island)
  const [sea, foam, grass, leaf, shade, accent] = palettes[biome - 1]!
  let seed = (island * 134775813 + 1) >>> 0
  const rand = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296
  const shift = Math.floor(rand() * 85)
  const land = `M 74 341 C ${-94 + shift} 236 ${86 + shift} 151 169 214 S 284 ${100 + shift} 375 240 S ${322 - shift} 376 370 429 C 477 546 371 ${556 + shift} 311 584 S 288 704 142 672 S ${-50 + shift} 559 49 495 S -33 441 74 341Z`
  const trail = `M 205 690 Q ${245 + shift} 593 178 552 C ${85 + shift} 513 62 469 105 405 S ${236 - shift} 410 265 311 M 178 552 C 277 548 361 504 320 451 S 210 416 229 357`
  const trees = [
    [120, 258, 1],
    [62, 302, 0.77],
    [169, 316, 0.62],
    [335, 327, 0.96],
    [370, 283, 0.62],
    [47, 421, 0.72],
    [316, 432, 0.72],
    [348, 448, 0.46],
    [359, 533, 0.72],
    [281, 584, 0.95],
    [86, 580, 0.88],
    [39, 611, 0.68],
    [121, 643, 0.57],
    [257, 657, 0.46],
    [389, 137, 0.7],
    [-36, 212, 0.84],
    [465, 689, 0.9],
  ]
  const blossoms = Array.from({ length: 45 }, () => [
    Math.round(rand() * 246 + 67),
    Math.round(rand() * 311 + 310),
  ])
  const id = 'w' + island
  return (
    <Svg width="100%" height="100%" viewBox="-129 -100 660 1074" preserveAspectRatio="none">
      <Defs>
        <LinearGradient id={id + 'sea'} x1="0%" y1="0%" x2="40%" y2="100%">
          <Stop offset="0" stopColor={sea} />
          <Stop offset=".54" stopColor={foam} />
          <Stop offset="1" stopColor={sea} />
        </LinearGradient>
        <G id={id + 'tree'}>
          <Grove biome={biome} leaf={leaf} shade={shade} />
        </G>
        <G id={id + 'bloom'}>
          <Path d="M-6 0Q0 0 1 7Q4 0 8 2Q4 11 0 9Z" fill={shade} />
          <Circle cy={-4} r={5} fill="#fffefa" />
          <Circle cx={4} r={4} fill="#fffefa" />
          <Circle cx={-4} r={4} fill="#fffefa" />
          <Circle r={3} fill="#ffb029" />
        </G>
      </Defs>
      <Rect x={-130} y={-101} width={662} height={1076} fill={'url(#' + id + 'sea)'} />
      <Path
        d={Array.from(
          { length: 120 },
          () =>
            `M${Math.floor(rand() * 650) - 129} ${Math.floor(rand() * 1070) - 100}q6 4 12 0t12 0`,
        ).join('')}
        stroke="#fff"
        strokeWidth={3}
        opacity={0.46}
        strokeLinecap="round"
        fill="none"
      />
      {[
        [395, 112],
        [-58, 199],
        [464, 679],
        [-100, 732],
      ].map(([x, y], i) => (
        <G key={i} x={x} y={y}>
          <Ellipse rx={115} ry={82} fill="#ffffff" opacity={0.3} />
          <Ellipse rx={86} ry={61} fill="#ffebc1" stroke="white" strokeWidth={4} />
          <Ellipse rx={69} ry={48} fill={grass} />
        </G>
      ))}
      <G strokeLinejoin="round">
        <Path d={land} fill="none" stroke="#fff" opacity={0.27} strokeWidth={105} />
        <Path d={land} fill="#ffeaba" stroke="white" strokeWidth={52} />
        <Path d={land} fill="#ecbe87" stroke="#ecbe87" strokeWidth={42} />
        <Path d={land} y={-6} fill="#ffedbe" stroke="#ffedbe" strokeWidth={40} />
        <Path d={land} fill={grass} stroke={shade} strokeWidth={4} strokeOpacity={0.27} />
        <Path d={land} y={-6} fill={grass} />
      </G>
      <Path
        d={blossoms.map(([x, y]) => 'M' + x + ' ' + y + 'l-3 -4m7 3l3 -5').join('')}
        stroke={shade}
        strokeWidth={2.5}
        opacity={0.26}
        strokeLinecap="round"
        fill="none"
      />
      <Path d={trail} stroke="#9a6845" strokeOpacity={0.15} strokeWidth={33} fill="none" />
      <Path d={trail} stroke="#fff0cb" strokeWidth={29} fill="none" />
      <Path
        d={trail}
        stroke="#eccda6"
        strokeDasharray="2 14"
        strokeLinecap="round"
        strokeWidth={3}
        fill="none"
      />
      <G x={205} y={670} rotation={8}>
        <Rect x={-20} y={0} width={40} height={91} rx={5} fill="#874942" />
        {Array.from({ length: 8 }, (_, i) => (
          <Rect
            key={i}
            x={-24}
            y={i * 11}
            width={48}
            height={9}
            rx={2}
            fill={i % 2 ? '#e89c5d' : '#f3b672'}
          />
        ))}
        {[-22, 22].map((x) => (
          <Path
            key={x}
            d={'M' + x + ' 4v.1m0 42v.1m0 36v.1'}
            stroke="#99563c"
            strokeWidth={10}
            strokeLinecap="round"
          />
        ))}
      </G>
      {trees.map(([x, y, s], i) => (
        <Use
          href={'#' + id + 'tree'}
          key={i}
          transform={`translate(${x! + rand() * 18 - 9},${y! + rand() * 26 - 13}) scale(${s! * (0.85 + rand() * 0.35)})`}
        />
      ))}
      {blossoms.slice(0, 4 + stage * 7).map(([x, y], i) => (
        <Use key={i} href={'#' + id + 'bloom'} x={x} y={y} />
      ))}
      <G x={265} y={313}>
        <Beacon biome={biome} lit={stage > 1} accent={accent} />
      </G>
      <G x={105} y={411}>
        <Cottage roof={roof} light={night ? '#ffe757' : '#74c4d1'} />
      </G>
      {stage >= 1 && (
        <G>
          <Path d="M130 355Q191 400 243 313" fill="none" stroke="#865345" strokeWidth={2} />
          {['#ff765d', '#fff7d5', '#ffab47', '#67b9ed', '#f77982', '#fff68a'].map((fill, i) => (
            <Path
              key={i}
              d={`M${138 + i * 16} ${360 + i * 8 - i * i * 2.35}l7 15 6 -15Z`}
              fill={fill}
            />
          ))}
        </G>
      )}
      {night && (
        <G>
          <Rect x={-130} y={-101} width={662} height={1076} fill="#15164f" opacity={0.64} />
          {[
            [77, 390],
            [133, 390],
            [105, 367],
            [265, 217],
            ...(stage > 1
              ? [
                  [163, 479],
                  [268, 530],
                  [152, 607],
                  [219, 681],
                  [328, 400],
                ]
              : []),
          ].map(([x, y], i) => (
            <G key={i} x={x} y={y}>
              <Circle r={22} fill="#fff38f" opacity={0.16} />
              <Circle r={10} fill="#ffdb75" opacity={0.35} />
              <Circle r={4} fill="#fff6ab" />
            </G>
          ))}
        </G>
      )}
    </Svg>
  )
})

// One transform clock for the boat, the drifting birds and fireflies.
// No animation frame updates React state or re-renders the terrain.
export const Island = memo(function Island(props: SceneProps) {
  const v = useRef(new Animated.Value(0)).current
  const paused = useContext(Paused)
  const reduce = useContext(Reduced) || paused
  useEffect(() => {
    if (reduce) {
      v.setValue(0)
      return
    }
    const motion = Animated.loop(
      Animated.timing(v, {
        toValue: 1,
        duration: 9400,
        easing: Easing.linear,
        useNativeDriver: native,
        isInteraction: false,
      }),
    )
    motion.start()
    return () => motion.stop()
  }, [v, reduce])
  const { biome } = destination(props.island)
  if (biome >= 8)
    return (
      <View pointerEvents="none" style={{ flex: 1 }}>
        <District {...props} city={biome === 9} clock={v} />
      </View>
    )
  const sway = v.interpolate({ inputRange: [0, 0.25, 0.5, 0.75, 1], outputRange: [0, -5, 0, 5, 0] })
  const light = v.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0.9, 0.26, 0.9] })
  return (
    <View pointerEvents="none" style={{ flex: 1 }}>
      <Scene {...props} />
      <Animated.View
        style={{
          position: 'absolute',
          left: '52%',
          top: '69%',
          transform: [
            { translateY: sway },
            {
              rotate: v.interpolate({
                inputRange: [0, 0.5, 1],
                outputRange: ['-5deg', '6deg', '-5deg'],
              }),
            },
          ],
        }}
      >
        <Svg width={68} height={70} viewBox="0 0 68 70">
          <Ellipse cx={34} cy={60} rx={31} ry={6} fill="#247279" opacity={0.32} />
          <Path d="M6 51H64L53 61H17Z" fill="#b56541" stroke="#874037" strokeWidth={2} />
          <Path d="M33 52V5" stroke="#813b39" strokeWidth={3} />
          <Path d="M30 10L7 46H30Z" fill="#fff" />
          <Path d="M36 17L58 46H36Z" fill="#ff785d" />
          <Path d="M33 5L49 9L33 14" fill="#ffd242" />
        </Svg>
      </Animated.View>
      <Animated.View
        style={{
          position: 'absolute',
          top: '30%',
          left: '35%',
          opacity: light,
          transform: [{ translateX: Animated.multiply(sway, 3) }, { translateY: sway }],
        }}
      >
        <Svg width={154} height={94} viewBox="0 0 154 94">
          {props.night ? (
            <Path
              d="M9 8h.1M28 30h.1M112 15h.1M137 65h.1M33 73h.1"
              stroke="#ffef82"
              strokeWidth={6}
              strokeLinecap="round"
            />
          ) : (
            <Path
              d="M5 30q10 -5 15 4q4 -9 14 -6M37 12q7 -4 11 3q5 -7 12 -4M81 36q8 -6 15 3q4 -8 11 -5"
              fill="none"
              stroke="white"
              strokeWidth={4}
              strokeLinecap="round"
            />
          )}
        </Svg>
      </Animated.View>
    </View>
  )
})

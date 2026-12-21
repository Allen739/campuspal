import { memo, useContext } from 'react'
import { Reduced } from './Motion'
import { Animated, useWindowDimensions } from 'react-native'
import Svg, {
  Circle,
  Defs,
  Ellipse,
  G,
  LinearGradient,
  RadialGradient,
  Path,
  Rect,
  Stop,
  Use,
} from 'react-native-svg'
import { roofs } from './journey'

type DistrictProps = { night: boolean; stage: number; island: number; roof: number; city: boolean }
function Sakura() {
  return (
    <G>
      <Ellipse rx={40} ry={11} fill="#345843" opacity={0.18} />
      <Path
        d="M-16 0Q0 -25 -14 -60L-44 -87L-8 -72L2 -105L8 -65L36 -84L9 -48Q6 -14 14 0"
        fill="#764341"
      />
      {[
        [0, -69, 45],
        [-37, -78, 30],
        [42, -78, 28],
        [26, -106, 33],
        [-15, -111, 40],
      ].map(([x, y, r], i) => (
        <G key={i} x={x} y={y}>
          <Circle r={r} fill="#ed85ab" />
          <Circle cx={-3} cy={-8} r={r! - 2} fill={i % 2 ? '#ffb5c7' : '#ffc6d7'} />
          <Path d="M-18 -16q-1 -10 7 -5q7 -10 12 0q12 3 2 9l-10 -3Z" fill="#ffe4ee" />
          <Path
            d="M4 7h.1M11 1h.1M17 9h.1"
            stroke="#ff92b7"
            strokeWidth={5}
            strokeLinecap="round"
          />
        </G>
      ))}
    </G>
  )
}
function Pavilion({ paint, night }: { paint: string; night: boolean }) {
  return (
    <G strokeLinecap="round" strokeLinejoin="round">
      <Ellipse rx={62} ry={12} fill="#253740" opacity={0.19} />
      <Path d="M-51 0H51M-45 -6H45" stroke="#616371" strokeWidth={6} />
      <Path d="M-38 -12H38V-54H-38Z" fill={night ? '#ffce79' : '#ffedcc'} />
      <Path
        d="M-36 -12V-55M36 -12V-55M-16 -12V-55M16 -12V-55M-36 -29H36"
        stroke={paint}
        strokeWidth={6}
      />
      <Rect x={-11} y={-36} width={22} height={25} rx={2} fill="#804344" />
      <Path
        d="M-65 -52Q-28 -52 -11 -81H11Q28 -52 65 -52Q51 -41 0 -42Q-50 -41 -65 -52Z"
        fill="#354356"
        stroke="#263648"
        strokeWidth={3}
      />
      <Path
        d="M-11 -80Q-21 -57 -49 -51M-2 -76L-8 -51M11 -80Q21 -57 49 -51M2 -76L8 -51"
        stroke="#637885"
        strokeWidth={3}
        fill="none"
      />
      <Path d="M-62 -48Q0 -36 62 -48" fill="none" stroke="#ffd27b" strokeWidth={3} />
      {[-44, 44].map((x) => (
        <G key={x} x={x} y={-31}>
          <Path d="M0 -12V14" stroke="#482e38" strokeWidth={6} />
          <Rect x={-8} y={-10} width={16} height={21} rx={7} fill="#ff533f" />
          <Path d="M-5 -4H5M-5 4H5" stroke="#ffb06c" strokeWidth={2} />
        </G>
      ))}
    </G>
  )
}
function Garden({ night, island, roof, stage }: DistrictProps) {
  const offset = (island * 29) % 43
  return (
    <G>
      <Rect x={-130} y={-101} width={662} height={1076} fill="#b9dfaa" />
      <Path
        d="M-130 50Q90 223 470 24L545 248Q94 101 -130 375ZM-135 898Q26 546 561 769V988H-135"
        fill="#93c68d"
      />
      <Path
        d="M185 920Q-86 558 115 437T233 283T250 0M66 486L-96 462M105 807Q256 623 536 661"
        stroke="#ffebcf"
        strokeWidth={40}
        fill="none"
      />
      <Path
        d="M550 255Q420 257 326 355C260 411 230 332 130 440S40 672 210 640S355 529 456 673L550 727Z"
        fill="#60c9c8"
        stroke="#f7e8c1"
        strokeWidth={12}
      />
      <Path d="M528 319C349 289 425 485 306 454S90 533 131 587S322 491 512 639" fill="#44b5c0" />
      <Path
        d="M132 489q25 5 43 0m-58 66q25 5 43 0m38 24q34 4 64 -4m94 -113h57m-100 71h28"
        stroke="#ccf3dc"
        strokeWidth={4}
        strokeLinecap="round"
        fill="none"
      />
      {[
        [99, 525],
        [117, 545],
        [258, 412],
        [231, 430],
        [318, 524],
        [355, 531],
        [253, 603],
        [396, 348],
      ].map(([x, y], i) => (
        <G key={i} x={x} y={y}>
          <Path d="M0 0L14 -6A16 11 0 1 1 10 -9Z" fill="#339579" />
          {i % 2 === 0 && (
            <Path d="M0 0q-14 -6 -12 -15l9 3 3 -9 6 10 9 -4q-3 14 -15 15" fill="#ffd7e6" />
          )}
        </G>
      ))}
      <G x={303} y={402} rotation={-23}>
        <Path d="M-82 0Q0 -56 82 0" stroke="#a43639" strokeWidth={37} fill="none" />
        <Path d="M-82 -5Q0 -61 82 -5" stroke="#fcb477" strokeWidth={29} fill="none" />
        <Path
          d="M-82 -5Q0 -61 82 -5"
          stroke="#d27450"
          strokeWidth={29}
          strokeDasharray="2 7"
          fill="none"
        />
        {[-30, 6].map((y) => (
          <G key={y} y={y}>
            <Path
              d="M-82 0Q0 -56 82 0M-82 -14Q0 -70 82 -14M-82 0v-21M-42 -21v-21M0 -28v-21M42 -21v-21M82 0v-21"
              stroke="#e84231"
              strokeWidth={5}
              fill="none"
              strokeLinecap="round"
            />
          </G>
        ))}
      </G>
      <G x={265} y={307}>
        <Path d="M0 -102V-177" stroke="#624144" strokeWidth={5} />
        {[0, 1, 2].map((i) => (
          <G key={i} y={-42 * i} scale={1 - i * 0.14}>
            <Pavilion paint="#d84835" night={night} />
          </G>
        ))}
      </G>
      <G x={105} y={409} scale={0.8}>
        <Pavilion paint={roofs[roof]!} night={night} />
      </G>
      <G x={79} y={681} stroke="#e04930" strokeWidth={11}>
        <Path d="M-29 0L-26 -89M29 0L26 -89M-45 -69H45M-53 -88Q0 -81 53 -88" fill="none" />
        <Path d="M-56 -95Q0 -87 56 -95M-29 0V-15M29 0V-15" stroke="#362f39" fill="none" />
      </G>
      {[
        [65, 245, 1],
        [182, 272, 0.55],
        [32, 344, 0.76],
        [375, 265, 1.05],
        [423, 334, 0.72],
        [-10, 549, 0.79],
        [348, 679, 0.87],
        [402, 738, 1.1],
        [140, 775, 0.69],
        [15, 756, 0.84],
        [463, 829, 0.75],
        [-60, 320, 1],
      ].map(([x, y, k], i) => (
        <Use
          href="#cherry"
          key={i}
          transform={`translate(${x! + ((i % 2 ? 1 : -1) * offset) / 2},${y}) scale(${k})`}
        />
      ))}
      {Array.from({ length: stage * 2 + 2 }, (_, i) => (
        <G key={i} x={145 + 25 * i} y={650 - i * 4}>
          <Ellipse rx={6} ry={5} fill="#ffc675" />
          <Circle cy={-4} r={5} fill="#fff6a1" />
        </G>
      ))}
    </G>
  )
}
function Crossing({ night, island, roof, stage }: DistrictProps) {
  const road = night ? '#383854' : '#9caabd'
  const neon = night ? '#69f5ff' : '#ffe07d'
  return (
    <G>
      <Rect x={-130} y={-101} width={662} height={1076} fill={road} />
      <Path
        d="M182 -120V978M-130 466H541"
        stroke="#ffd485"
        strokeDasharray="16 15"
        strokeWidth={3}
      />
      <Path
        d="M132 399H232M132 534H232M108 416V511M254 416V511"
        stroke="#f9f8fc"
        strokeWidth={32}
        strokeDasharray="7 6"
        opacity={0.86}
      />
      {Array.from({ length: 24 }, (_, i) => {
        const x = [-95, 1, 90, 287, 377, 471][i % 6]!
        const y = [174, 347, 674, 884][Math.floor(i / 6)]!
        const h = 68 + ((i * 23 + island * 13) % 71)
        const paint = (
          i === 8
            ? roofs[roof]
            : (night ? ['#62538a', '#386582', '#a55277'] : ['#a38cdf', '#68c8dc', '#ff9b82'])[i % 3]
        )!
        return (
          <G x={x} y={y} key={i}>
            <Rect x={-43} y={-h} width={85} height={h} rx={6} fill={paint} />
            <Path d={`M14 0v-${h}h29V0Z`} fill="#232041" opacity={0.33} />
            <Rect
              x={-43}
              y={-h - 15}
              width={86}
              height={25}
              rx={6}
              fill={night ? '#837abc' : '#fae9ee'}
            />
            <Rect
              x={-25}
              y={-h - 25}
              width={35}
              height={18}
              rx={3}
              fill={night ? '#566099' : '#b2aec9'}
            />
            <Path
              d={`M-32 -${h - 21}V-12M-13 -${h - 21}V-12M6 -${h - 21}V-12`}
              stroke={i % 3 === 1 ? neon : '#ffe795'}
              strokeWidth={10}
              strokeDasharray="10 8"
            />
            <Rect x={-43} y={-20} width={85} height={23} fill="#313255" />
            <Path
              d="M-39 -2V-14H39V-2"
              stroke={i % 2 ? neon : '#ffa0cb'}
              strokeWidth={5}
              fill="none"
            />
            {i % 2 === 0 && (
              <G x={22} y={-92}>
                <Rect
                  width={29}
                  height={72}
                  rx={7}
                  fill="#ee5184"
                  stroke="#ffe3be"
                  strokeWidth={3}
                />
                <Path
                  d="M7 21L15 11L22 21M7 41L15 31L22 41M7 61L15 51L22 61"
                  stroke="#fff7ac"
                  strokeWidth={4}
                  fill="none"
                />
              </G>
            )}
          </G>
        )
      })}
      {night && (
        <G>
          <Circle cx={257} cy={206} r={115} fill="url(#pinkGlow)" />
          <Ellipse cx={339} cy={348} rx={113} ry={95} fill="url(#skyGlow)" />
          <Ellipse cx={95} cy={333} rx={82} ry={136} fill="url(#pinkGlow)" />
          <Circle cx={99} cy={631} r={106} fill="url(#skyGlow)" />
          <Circle cx={350} cy={625} r={118} fill="url(#pinkGlow)" />
        </G>
      )}
      <G x={258} y={317} fill="none" strokeLinecap="round">
        <Path
          d="M-38 0Q-3 -70 0 -183Q3 -70 38 0L-18 -59L15 -66L-12 -93H12L-15 -66L18 -59Z"
          stroke="#f64e63"
          strokeWidth={8}
        />
        <Path d="M-32 -63H32M-26 -99H26" stroke="#493055" strokeWidth={19} />
        <Path d="M-32 -64H32M-26 -100H26" stroke="#ffe881" strokeWidth={8} />
        <Circle cy={-182} r={7} fill="#ffec95" />
      </G>
      <Path d="M-130 370H540" stroke="#3f4358" strokeWidth={19} />
      <Path d="M-130 365H540" stroke={neon} strokeWidth={4} />
      {Array.from({ length: stage + 3 }, (_, i) => (
        <G key={i} x={38 + i * 58} y={573}>
          <Circle r={13} fill="#ffe993" opacity={0.32} />
          <Rect x={-7} y={-11} width={14} height={22} rx={6} fill="#ff6343" />
          <Path d="M-5 -4H5M-5 4H5" stroke="#fff4ad" strokeWidth={2} />
        </G>
      ))}
    </G>
  )
}
const Still = memo(function Still(props: DistrictProps) {
  return (
    <Svg width="100%" height="100%" viewBox="-129 -100 660 1074" preserveAspectRatio="none">
      <Defs>
        <RadialGradient id="pinkGlow">
          <Stop offset="0" stopColor="#ff437a" stopOpacity={0.55} />
          <Stop offset="1" stopColor="#ff437a" stopOpacity={0} />
        </RadialGradient>
        <RadialGradient id="skyGlow">
          <Stop offset="0" stopColor="#34d6fa" stopOpacity={0.46} />
          <Stop offset="1" stopColor="#34d6fa" stopOpacity={0} />
        </RadialGradient>
        <G id="cherry">
          <Sakura />
        </G>
        <LinearGradient id="dusk" x1="0%" y1="0%" x2="0%" y2="100%">
          <Stop offset="0" stopColor="#281665" stopOpacity={0.75} />
          <Stop offset=".6" stopColor="#352473" stopOpacity={0.36} />
          <Stop offset="1" stopColor="#0c2753" stopOpacity={0.77} />
        </LinearGradient>
      </Defs>
      {props.city ? <Crossing {...props} /> : <Garden {...props} />}
      {props.night && !props.city && (
        <G>
          <Rect x={-130} y={-101} width={662} height={1076} fill="url(#dusk)" />
          {[
            [72, 384],
            [143, 384],
            [222, 275],
            [309, 275],
            [227, 240],
            [302, 240],
            [233, 204],
            [297, 204],
            [88, 604],
          ].map(([x, y], i) => (
            <G key={i} x={x} y={y}>
              <Circle r={18} fill="#ffbd6f" opacity={0.24} />
              <Circle r={8} fill="#ffac53" />
              <Circle r={5} fill="#fff298" />
            </G>
          ))}
        </G>
      )}
    </Svg>
  )
})
export function District({ clock, ...props }: DistrictProps & { clock: Animated.Value }) {
  const w = Math.min(540, useWindowDimensions().width)
  const reduce = useContext(Reduced)
  const drift = clock.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0, 42, 0] })
  return (
    <>
      <Still {...props} />
      {props.city ? (
        <Animated.View
          style={{
            position: 'absolute',
            width: 236,
            height: '4%',
            top: '39.5%',
            left: '22%',
            transform: [
              {
                translateX: reduce
                  ? w * 0.08
                  : clock.interpolate({
                      inputRange: [0, 0.65, 1],
                      outputRange: [-w * 1.4, w * 2.4, w * 2.4],
                    }),
              },
            ],
          }}
        >
          <Svg width="100%" height="100%" viewBox="0 0 236 43" preserveAspectRatio="none">
            {[0, 1, 2].map((i) => (
              <G x={i * 78} key={i}>
                <Rect
                  y={6}
                  width={76}
                  height={35}
                  rx={10}
                  fill="#f5f2ed"
                  stroke="#373857"
                  strokeWidth={3}
                />
                <Path d="M0 32H76" stroke="#ff6373" strokeWidth={5} />
                <Path d="M7 18H72" stroke="#43466c" strokeDasharray="13 4" strokeWidth={12} />
              </G>
            ))}
          </Svg>
        </Animated.View>
      ) : (
        <>
          <Animated.View
            style={{
              position: 'absolute',
              top: '50.2%',
              left: '58%',
              transform: [
                { translateX: drift },
                {
                  rotate: clock.interpolate({
                    inputRange: [0, 0.5, 1],
                    outputRange: ['-20deg', '150deg', '340deg'],
                  }),
                },
              ],
            }}
          >
            <Svg width={67} height={75} viewBox="0 0 67 75">
              {[0, 180].map((r, i) => (
                <G key={i} rotation={r} origin="33,37">
                  <Path
                    d="M11 61Q-5 20 26 13C43 7 36 30 26 29Q8 31 11 61L2 55L12 70L19 54Z"
                    fill={i ? '#ff8040' : 'white'}
                  />
                  <Circle cx={24} cy={21} r={6} fill={i ? '#fff' : '#f65a3e'} />
                  <Circle cx={32} cy={20} r={2} fill="#482a34" />
                </G>
              ))}
            </Svg>
          </Animated.View>
          <Animated.View
            style={{
              position: 'absolute',
              top: '26%',
              left: '19%',
              width: '59%',
              height: '33%',
              opacity: clock.interpolate({
                inputRange: [0, 0.12, 0.83, 1],
                outputRange: [0, 1, 1, 0],
              }),
              transform: [{ translateX: drift }, { translateY: Animated.multiply(clock, 160) }],
            }}
          >
            <Svg width="100%" height="100%" viewBox="0 0 400 340">
              {Array.from({ length: 23 }, (_, i) => (
                <Ellipse
                  key={i}
                  cx={(i * 71) % 391}
                  cy={(i * 117) % 331}
                  rx={4}
                  ry={7}
                  fill={i % 2 ? '#ff93b7' : '#fff0f5'}
                  rotation={i % 2 ? 33 : -42}
                  origin={((i * 71) % 391) + ',' + ((i * 117) % 331)}
                />
              ))}
            </Svg>
          </Animated.View>
        </>
      )}
    </>
  )
}

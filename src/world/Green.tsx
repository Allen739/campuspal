import { memo } from 'react'
import { Animated, View } from 'react-native'
import Svg, {
  G,
  Defs,
  Path,
  Rect,
  Circle,
  Ellipse,
  Use,
  LinearGradient,
  Stop,
} from 'react-native-svg'
import { guide } from './guide'
import { House, useWeather, Weather } from './Scenery'

const avenue =
  'M-200 190L270 360Q388 405 440 610L540 938M210 -130L170 224Q140 383 59 510L-145 721M550 47L200 202L-150 300M-130 463L211 589 567 773M-170 909L290 623Q175 559 134 348M310 390Q194 527 123 620L40 1040M-134 685L463 943'
const Grounds = memo(function Grounds({ night }: { night: boolean }) {
  const theme = guide(0)
  const light = night ? '#8296c4' : '#fff0d0'
  return (
    <Svg width="100%" height="100%" viewBox="-129 -100 660 1074" preserveAspectRatio="none">
      <Defs>
        <LinearGradient id="park" x2="0%" y2="100%">
          <Stop stopColor={night ? '#202e59' : '#b1d890'} />
          <Stop offset={1} stopColor={night ? '#315f70' : '#cdf297'} />
        </LinearGradient>
        <LinearGradient id="lake" x2="80%" y2="95%">
          <Stop stopColor={night ? '#427094' : '#6ed5ca'} />
          <Stop offset={1} stopColor={night ? '#242f72' : '#43b2dd'} />
        </LinearGradient>
        <G id="canopy">
          <Ellipse cx={8} cy={1} rx={23} ry={10} fill="#08374c" opacity={0.23} />
          <Path d="M0 0V-32" stroke="#915440" strokeWidth={7} />
          <Path
            d="M0 -13C-42 -10 -21 -67 -3 -68Q12 -71 23 -36Q33 -9 0 -13"
            fill={night ? '#165064' : '#37955d'}
          />
          <Ellipse cy={-44} cx={-4} rx={18} ry={23} fill={night ? '#29757b' : '#62ba59'} />
          <Path
            d="M-15 -44Q-14 -54 -8 -56"
            stroke={night ? '#54949a' : '#b5e867'}
            strokeWidth={6}
            strokeLinecap="round"
            fill="none"
          />
        </G>
        <G id="flowerbed">
          <Path d="M-8 -4L0 1 8 -7 3 4H-4Z" fill="#77b155" />
          <Circle cy={-4} r={4} fill="#fff" />
          <Circle cy={-4} r={2} fill="#ff9f44" />
        </G>
      </Defs>
      <Rect x={-130} y={-102} width={664} height={1080} fill="url(#park)" />
      {Array.from({ length: 68 }, (_, i) => (
        <Use href="#flowerbed" key={i} x={-96 + ((i * 97) % 575)} y={-14 + ((i * 61) % 967)} />
      ))}
      <Path
        d="M-140 425Q118 632 121 530T288 644Q352 763 555 706V990H-135Z"
        fill="#569855"
        opacity={0.14}
      />
      {[55, 49, 35].map((d, i) => (
        <Path
          key={d}
          d={avenue}
          fill="none"
          stroke={[night ? '#303757' : '#a2bf74', light, night ? '#5e729c' : '#f9dbab'][i]}
          strokeWidth={d}
        />
      ))}
      <Ellipse cx={184} cy={507} rx={72} ry={58} fill={light} />
      <Ellipse cx={184} cy={507} rx={57} ry={44} fill={night ? '#697baa' : '#f5c898'} />
      <Path
        d="M555 129C423 42 344 179 313 236S264 413 443 493Q493 513 555 481Z"
        fill="url(#lake)"
        stroke={light}
        strokeWidth={14}
      />
      {Array.from({ length: 11 }, (_, i) => (
        <Path
          key={i}
          d={`M${338 + ((i * 47) % 133)} ${194 + i * 22} q10 6 29 0`}
          stroke="#ceeefa"
          strokeWidth={3}
          fill="none"
          opacity={0.6}
        />
      ))}
      <Path d="M266 347L324 322" stroke="#924936" strokeWidth={29} />
      <Path d="M266 347L324 322" stroke="#f1a154" strokeWidth={24} strokeDasharray="6 1" />
      <G transform="translate(119 285) scale(.79)">
        <House theme={theme} stop={7} night={night} />
      </G>
      <G transform="translate(54 510) scale(.56)">
        <House theme={theme} stop={4} night={night} />
      </G>
      <G transform="translate(187 748) scale(.72)">
        <House theme={theme} stop={1} night={night} />
      </G>
      <G transform="translate(350 93) scale(.7)">
        <House theme={theme} stop={0} night={night} />
      </G>
      <G transform="translate(295 700) rotate(17)">
        <Rect width={124} height={84} rx={15} fill="#65b780" stroke="white" strokeWidth={5} />
        <Path
          d="M62 0V84M0 22H18V60H0M124 22H106V60H124"
          fill="none"
          stroke="white"
          strokeWidth={3}
        />
        <Circle cx={62} cy={42} r={15} fill="none" stroke="white" strokeWidth={3} />
      </G>
      {[
        [14, 170],
        [55, 130],
        [208, 152],
        [44, 327],
        [18, 348],
        [233, 293],
        [275, 272],
        [200, 363],
        [226, 399],
        [242, 430],
        [307, 451],
        [336, 471],
        [284, 515],
        [95, 411],
        [104, 556],
        [76, 588],
        [1, 600],
        [369, 621],
        [323, 637],
        [350, 670],
        [15, 708],
        [67, 789],
        [248, 778],
        [265, 800],
        [293, 781],
        [395, 844],
        [187, 893],
        [-32, 820],
        [-54, 856],
        [-15, 208],
        [448, 634],
        [468, 592],
        [505, 755],
      ].map(([x, y], i) => (
        <Use
          key={i}
          href="#canopy"
          transform={`translate(${x} ${y}) scale(${0.65 + (i % 5) * 0.12})`}
        />
      ))}
      {night && <Rect x={-130} y={-101} width={662} height={1076} fill="#201845" opacity={0.28} />}
      {[
        [146, 319],
        [289, 365],
        [124, 470],
        [246, 546],
        [83, 647],
        [214, 789],
        [295, 687],
        [120, 72],
        [241, 107],
      ].map(([x, y], i) => (
        <G x={x} y={y} key={i}>
          <Path d="M0 0V-31" stroke="#3e4149" strokeWidth={4} />
          <Path d="M-6 -36L0 -46 6 -36 4 -25H-4Z" fill="#ffe366" stroke="#484354" strokeWidth={2} />
          {night && (
            <>
              <Circle cy={-32} r={24} fill="#ffd575" opacity={0.2} />
              <Circle cy={-32} r={13} fill="#ffde8b" opacity={0.4} />
            </>
          )}
        </G>
      ))}
    </Svg>
  )
})
export function Green({ night }: { night: boolean }) {
  const v = useWeather()
  return (
    <View pointerEvents="none" style={{ flex: 1 }}>
      <Grounds night={night} />
      <Animated.View
        style={{
          position: 'absolute',
          top: '36%',
          left: '69%',
          transform: [
            { translateX: v.interpolate({ inputRange: [0, 0.5, 1], outputRange: [-10, 8, -10] }) },
            {
              translateY: v.interpolate({
                inputRange: [0, 0.25, 0.5, 0.75, 1],
                outputRange: [0, 6, 0, -6, 0],
              }),
            },
          ],
        }}
      >
        <Svg width={50} height={47}>
          <Path d="M3 34H48L40 43H13Z" fill="#a64c38" />
          <Path d="M25 35V1" stroke="#704536" strokeWidth={3} />
          <Path d="M28 4L47 30H28Z" fill="#ff784f" />
          <Path d="M22 10L6 30H22Z" fill="white" />
        </Svg>
      </Animated.View>
      <Weather clock={v} island={0} night={night} />
    </View>
  )
}
